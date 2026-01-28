#!/bin/bash

# Multi-Provider Router Test Script
# Usage: ./test.sh

BASE_URL="http://localhost:3000"

echo "================================="
echo "Multi-Provider Router Test Suite"
echo "================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Test 1: Health Check
echo -e "${YELLOW}Test 1: Health Check${NC}"
curl -s "$BASE_URL/api/health" | jq '.'
echo -e "\n"

# Test 2: Normal Request
echo -e "${YELLOW}Test 2: Normal Request${NC}"
curl -s -X POST "$BASE_URL/api/request" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-1",
    "sessionId": "test-session-1",
    "data": "Hello from test script"
  }' | jq '.'
echo -e "\n"

# Test 3: Same Session (should use same provider)
echo -e "${YELLOW}Test 3: Same Session Request${NC}"
curl -s -X POST "$BASE_URL/api/request" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-1",
    "sessionId": "test-session-1",
    "data": "Second message in same session"
  }' | jq '.'
echo -e "\n"

# Test 4: New Session (should potentially use different provider)
echo -e "${YELLOW}Test 4: New Session Request${NC}"
curl -s -X POST "$BASE_URL/api/request" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-2",
    "sessionId": "test-session-2",
    "data": "Message in new session"
  }' | jq '.'
echo -e "\n"

# Test 5: Invalid Request (missing fields)
echo -e "${YELLOW}Test 5: Invalid Request (Missing Fields)${NC}"
curl -s -X POST "$BASE_URL/api/request" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-3"
  }' | jq '.'
echo -e "\n"

# Test 6: Direct Provider Tests
echo -e "${YELLOW}Test 6: Direct Provider A Test${NC}"
curl -s -X POST "$BASE_URL/api/mock/a" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer test-key-provider-a" \
  -d '{"data": "Direct test to Provider A"}' | jq '.'
echo -e "\n"

echo -e "${YELLOW}Test 7: Direct Provider B Test${NC}"
curl -s -X POST "$BASE_URL/api/mock/b" \
  -H "Content-Type: application/json" \
  -H "x-api-key: test-key-provider-b" \
  -d '{"data": "Direct test to Provider B"}' | jq '.'
echo -e "\n"

echo -e "${YELLOW}Test 8: Direct Provider C Test${NC}"
curl -s -X POST "$BASE_URL/api/mock/c?key=test-key-provider-c" \
  -H "Content-Type: application/json" \
  -d '{"data": "Direct test to Provider C"}' | jq '.'
echo -e "\n"

# Test 9: View Sessions
echo -e "${YELLOW}Test 9: View Active Sessions${NC}"
curl -s "$BASE_URL/api/sessions" | jq '.'
echo -e "\n"

# Test 10: Failover Test (multiple requests to increase chance of seeing failover)
echo -e "${YELLOW}Test 10: Failover Test (20 requests)${NC}"
echo "Sending 20 requests with same session to potentially trigger failover..."
FAILOVER_COUNT=0
for i in {1..20}; do
  RESPONSE=$(curl -s -X POST "$BASE_URL/api/request" \
    -H "Content-Type: application/json" \
    -d "{
      \"userId\": \"failover-test-user\",
      \"sessionId\": \"failover-test-session\",
      \"data\": \"Failover test message $i\"
    }")
  
  FAILOVER=$(echo "$RESPONSE" | jq -r '.failover.occurred')
  if [ "$FAILOVER" = "true" ]; then
    ((FAILOVER_COUNT++))
    echo -e "${GREEN}✓ Request $i: Failover occurred!${NC}"
    echo "$RESPONSE" | jq '.'
  else
    echo -e "  Request $i: Normal (no failover)"
  fi
done

echo -e "\n${GREEN}Failover occurred $FAILOVER_COUNT times out of 20 requests${NC}"
echo -e "\n"

echo -e "${GREEN}================================="
echo "Test Suite Complete!"
echo "=================================${NC}"
