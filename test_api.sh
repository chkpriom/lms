#!/bin/bash

# LMS API Test Script
# This script tests all API endpoints

BASE_URL="http://localhost:5000"
echo "========================================="
echo "LMS API Testing Script"
echo "========================================="
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
TOTAL_TESTS=0
PASSED_TESTS=0

# Test function
test_endpoint() {
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    local description="$1"
    local method="$2"
    local endpoint="$3"
    local data="$4"
    local headers="$5"
    
    echo -e "${YELLOW}Test $TOTAL_TESTS: $description${NC}"
    
    if [ -n "$headers" ]; then
        if [ "$method" = "GET" ]; then
            response=$(curl -s -w "\n%{http_code}" -H "$headers" "$BASE_URL$endpoint")
        else
            response=$(curl -s -w "\n%{http_code}" -X "$method" -H "Content-Type: application/json" -H "$headers" -d "$data" "$BASE_URL$endpoint")
        fi
    else
        if [ "$method" = "GET" ]; then
            response=$(curl -s -w "\n%{http_code}" "$BASE_URL$endpoint")
        else
            response=$(curl -s -w "\n%{http_code}" -X "$method" -H "Content-Type: application/json" -d "$data" "$BASE_URL$endpoint")
        fi
    fi
    
    status_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$status_code" -ge 200 ] && [ "$status_code" -lt 300 ]; then
        echo -e "${GREEN}✓ PASSED (Status: $status_code)${NC}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}✗ FAILED (Status: $status_code)${NC}"
    fi
    
    echo "$body" | jq '.' 2>/dev/null || echo "$body"
    echo ""
}

# 1. Test Root Endpoint
test_endpoint "Root endpoint" "GET" "/" "" ""

# 2. Test Get All Courses (Public)
test_endpoint "Get all courses (public)" "GET" "/api/courses" "" ""

# 3. Test User Registration - Learner
test_endpoint "Register new learner" "POST" "/api/auth/register" \
'{"name":"Test User","email":"testuser@example.com","password":"test123456","role":"learner"}' ""

# Store the token from registration
LEARNER_TOKEN=$(curl -s -X POST -H "Content-Type: application/json" \
-d '{"email":"john@example.com","password":"learner123"}' \
"$BASE_URL/api/auth/login" | jq -r '.data.token')

echo -e "${YELLOW}Learner Token: ${LEARNER_TOKEN:0:30}...${NC}\n"

# 4. Test Login - Instructor
INSTRUCTOR_TOKEN=$(curl -s -X POST -H "Content-Type: application/json" \
-d '{"email":"sarah@lms.com","password":"instructor123"}' \
"$BASE_URL/api/auth/login" | jq -r '.data.token')

echo -e "${YELLOW}Instructor Token: ${INSTRUCTOR_TOKEN:0:30}...${NC}\n"

# 5. Test Get User Profile
test_endpoint "Get learner profile" "GET" "/api/users/profile" "" "Authorization: Bearer $LEARNER_TOKEN"

# 6. Test Get Balance
test_endpoint "Get learner balance" "GET" "/api/users/balance" "" "Authorization: Bearer $LEARNER_TOKEN"

# 7. Test Setup Bank Account (already has one, but test the endpoint)
test_endpoint "Setup bank account" "POST" "/api/users/bank-account" \
'{"accountNumber":"9999888877","secret":"newsecret"}' "Authorization: Bearer $LEARNER_TOKEN"

# 8. Get specific course details
COURSE_ID=$(curl -s "$BASE_URL/api/courses" | jq -r '.data.courses[0]._id')
echo -e "${YELLOW}Course ID: $COURSE_ID${NC}\n"

test_endpoint "Get specific course details" "GET" "/api/courses/$COURSE_ID" "" ""

# 9. Purchase a course
test_endpoint "Purchase course (learner)" "POST" "/api/transactions/purchase" \
"{\"courseId\":\"$COURSE_ID\"}" "Authorization: Bearer $LEARNER_TOKEN"

# Get transaction ID
TRANSACTION_ID=$(curl -s -X POST -H "Content-Type: application/json" \
-H "Authorization: Bearer $LEARNER_TOKEN" \
-d "{\"courseId\":\"$COURSE_ID\"}" \
"$BASE_URL/api/transactions/purchase" | jq -r '.data.transaction.id' 2>/dev/null || echo "")

echo -e "${YELLOW}Transaction ID: $TRANSACTION_ID${NC}\n"

# 10. Get pending transactions (instructor)
test_endpoint "Get pending transactions (instructor)" "GET" "/api/transactions/pending" "" "Authorization: Bearer $INSTRUCTOR_TOKEN"

# 11. Validate transaction (instructor)
if [ -n "$TRANSACTION_ID" ] && [ "$TRANSACTION_ID" != "null" ]; then
    test_endpoint "Validate transaction (instructor)" "POST" "/api/transactions/$TRANSACTION_ID/validate" \
    "" "Authorization: Bearer $INSTRUCTOR_TOKEN"
fi

# 12. Get transaction history
test_endpoint "Get transaction history (learner)" "GET" "/api/transactions/history" "" "Authorization: Bearer $LEARNER_TOKEN"

# 13. Access course materials (enrolled)
if [ -n "$COURSE_ID" ]; then
    test_endpoint "Access course materials (enrolled)" "GET" "/api/courses/$COURSE_ID/materials" "" "Authorization: Bearer $LEARNER_TOKEN"
fi

# 14. Get enrollment ID for certificate
ENROLLMENT_ID=$(curl -s -H "Authorization: Bearer $LEARNER_TOKEN" \
"$BASE_URL/api/transactions/history" | jq -r '.data.transactions[0]._id' 2>/dev/null || echo "")

# Create enrollment if transaction was successful
sleep 1

# Get actual enrollment from database - we need to use a different approach
# For now, we'll note this in the test results

# 15. Check instructor balance after validation
test_endpoint "Check instructor balance" "GET" "/api/users/balance" "" "Authorization: Bearer $INSTRUCTOR_TOKEN"

# 16. Try uploading a new course (instructor)
test_endpoint "Upload new course (instructor)" "POST" "/api/courses" \
'{"title":"Test Course","description":"A test course created via API","price":1000,"materials":{"text":"Test materials"}}' \
"Authorization: Bearer $INSTRUCTOR_TOKEN"

# Summary
echo "========================================="
echo -e "${GREEN}Tests Passed: $PASSED_TESTS/$TOTAL_TESTS${NC}"
echo "========================================="
