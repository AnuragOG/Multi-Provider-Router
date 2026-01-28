# CURL Examples for Multi-Provider Request Router

## Basic Requests

### 1. Normal Request
```bash
curl -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "u1",
    "sessionId": "s1",
    "data": "test message"
  }'
```

### 2. Multiple Requests (Same Session)
```bash
# First request
curl -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{"userId": "u1", "sessionId": "session-123", "data": "message 1"}'

# Second request (will use same provider)
curl -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{"userId": "u1", "sessionId": "session-123", "data": "message 2"}'
```

### 3. Different Sessions
```bash
# Session 1
curl -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{"userId": "u1", "sessionId": "session-1", "data": "test"}'

# Session 2 (might use different provider)
curl -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{"userId": "u2", "sessionId": "session-2", "data": "test"}'
```

## Direct Provider Tests

### Provider A (Bearer Token Auth)
```bash
curl -X POST http://localhost:3000/api/mock/a \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer test-key-provider-a" \
  -d '{"data": "test"}'
```

### Provider B (API Key Header Auth)
```bash
curl -X POST http://localhost:3000/api/mock/b \
  -H "Content-Type: application/json" \
  -H "x-api-key: test-key-provider-b" \
  -d '{"data": "test"}'
```

### Provider C (Query Parameter Auth)
```bash
curl -X POST "http://localhost:3000/api/mock/c?key=test-key-provider-c" \
  -H "Content-Type: application/json" \
  -d '{"data": "test"}'
```

## Failover Testing

### Force Provider A to Fail
```bash
curl -X POST "http://localhost:3000/api/mock/a?fail=true" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer test-key-provider-a" \
  -d '{"data": "test"}'
```

### Force Provider B to Fail
```bash
curl -X POST "http://localhost:3000/api/mock/b?fail=true" \
  -H "Content-Type: application/json" \
  -H "x-api-key: test-key-provider-b" \
  -d '{"data": "test"}'
```

### Stress Test (Multiple Requests to Trigger Random Failures)
```bash
for i in {1..20}; do
  echo "Request $i:"
  curl -X POST http://localhost:3000/api/request \
    -H "Content-Type: application/json" \
    -d "{\"userId\": \"stress-test\", \"sessionId\": \"stress-$i\", \"data\": \"test $i\"}"
  echo -e "\n"
done
```

## Monitoring & Debug

### Health Check
```bash
curl http://localhost:3000/api/health
```

### View Active Sessions
```bash
curl http://localhost:3000/api/sessions
```

### Pretty Print with jq
```bash
curl -s http://localhost:3000/api/health | jq '.'
```

## Error Cases

### Missing Required Fields
```bash
curl -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{"userId": "u1"}'
```

### Invalid Method
```bash
curl -X GET http://localhost:3000/api/request
```

### Invalid Authentication
```bash
curl -X POST http://localhost:3000/api/mock/a \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer wrong-key" \
  -d '{"data": "test"}'
```

## Bash Script Automation

### Loop Through Multiple Sessions
```bash
#!/bin/bash
for session in {1..5}; do
  for msg in {1..3}; do
    curl -X POST http://localhost:3000/api/request \
      -H "Content-Type: application/json" \
      -d "{\"userId\": \"user-$session\", \"sessionId\": \"session-$session\", \"data\": \"message $msg\"}"
    echo ""
  done
  echo "---"
done
```

### Continuous Monitoring
```bash
#!/bin/bash
while true; do
  echo "$(date): Checking health..."
  curl -s http://localhost:3000/api/health | jq '.status'
  sleep 5
done
```

## Production Examples

### With Custom Headers
```bash
curl -X POST https://your-domain.com/api/request \
  -H "Content-Type: application/json" \
  -H "X-Request-ID: $(uuidgen)" \
  -d '{
    "userId": "prod-user-123",
    "sessionId": "prod-session-456",
    "data": "production request"
  }'
```

### With Timeout
```bash
curl --max-time 10 \
  -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{"userId": "u1", "sessionId": "s1", "data": "test"}'
```

### Save Response to File
```bash
curl -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{"userId": "u1", "sessionId": "s1", "data": "test"}' \
  -o response.json
```

### Show Headers and Status
```bash
curl -i -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{"userId": "u1", "sessionId": "s1", "data": "test"}'
```

### Verbose Output (Debug)
```bash
curl -v -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{"userId": "u1", "sessionId": "s1", "data": "test"}'
```
