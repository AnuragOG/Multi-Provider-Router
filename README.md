# Multi-Provider Request Router

A production-ready API Gateway built with Next.js and Node.js that routes requests to multiple providers with automatic failover, session-based routing, and comprehensive logging.

## 🚀 Features

- ✅ **Provider Registry**: Configurable providers with different authentication methods
- ✅ **Session Management**: Maintains provider consistency per user session
- ✅ **Automatic Failover**: Seamlessly switches to backup providers on failure
- ✅ **Multiple Auth Types**: Support for Bearer tokens, API keys, and query parameters
- ✅ **Comprehensive Logging**: Detailed logs for debugging and monitoring
- ✅ **Flexible Storage**: MongoDB or in-memory session storage
- ✅ **Mock Providers**: Three simulated providers with configurable failure rates
- ✅ **Production Ready**: TypeScript, error handling, and clean architecture

## 📋 Table of Contents

- [Architecture](#architecture)
- [Installation](#installation)
- [Configuration](#configuration)
- [API Documentation](#api-documentation)
- [Usage Examples](#usage-examples)
- [Project Structure](#project-structure)
- [Testing](#testing)
- [Deployment](#deployment)

## 🏗 Architecture

### Request Flow

```
Client Request
    ↓
POST /api/request
    ↓
Router Service
    ↓
Session Check ─→ New Session? → Random Provider Selection
    ↓                               ↓
Existing Session               Save Session
    ↓                               ↓
Retrieve Provider ←────────────────┘
    ↓
Make Request to Provider
    ↓
Success? ─→ Yes → Return Response
    ↓
   No
    ↓
Failover Logic
    ↓
Select Next Provider
    ↓
Update Session
    ↓
Retry Request
    ↓
Return Response
```

### Components

1. **Router Service** (`src/lib/routerService.ts`): Core routing logic with failover
2. **Provider Client** (`src/lib/providerClient.ts`): Handles provider communication
3. **Session Storage** (`src/lib/sessionStorage.ts`): Manages session persistence
4. **Provider Registry** (`src/config/providers.ts`): Provider configuration
5. **Logger** (`src/lib/logger.ts`): Structured logging utility

## 🛠 Installation

### Prerequisites

- Node.js 18+ 
- npm or yarn
- MongoDB (optional - will use in-memory storage if not configured)

### Steps

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd multi-provider-router
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```env
# MongoDB (optional)
MONGODB_URI=mongodb://localhost:27017/provider-router

# Provider API Keys
PROVIDER_A_KEY=test-key-provider-a
PROVIDER_B_KEY=test-key-provider-b
PROVIDER_C_KEY=test-key-provider-c
```

4. **Run the development server**
```bash
npm run dev
```

The server will start at `http://localhost:3000`

## ⚙️ Configuration

### Provider Registry

Providers are configured in `src/config/providers.ts`:

```typescript
{
  name: 'Provider A',
  url: '/api/mock/a',
  authType: 'bearer',
  apiKey: process.env.PROVIDER_A_KEY,
  priority: 1,
  isStable: false
}
```

### Storage Configuration

The system automatically selects storage based on environment:
- **MongoDB**: If `MONGODB_URI` is set
- **In-Memory**: Default fallback (suitable for development)

## 📚 API Documentation

### POST /api/request

Main endpoint for routing requests to providers.

**Request:**
```json
{
  "userId": "u1",
  "sessionId": "s1",
  "data": "test message"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "provider": "Provider A",
  "data": {
    "provider": "A",
    "result": "Mock response from Provider A for: test message",
    "timestamp": "2026-01-27T12:00:00.000Z"
  },
  "failover": {
    "occurred": false
  }
}
```

**Failover Response (200):**
```json
{
  "success": true,
  "provider": "Provider B",
  "data": {
    "provider": "B",
    "result": "Mock response from Provider B for: test message"
  },
  "failover": {
    "occurred": true,
    "originalProvider": "Provider A"
  }
}
```

**Error Response (503):**
```json
{
  "success": false,
  "error": "All providers failed - no fallback available",
  "provider": "Provider C",
  "failover": {
    "occurred": true,
    "originalProvider": "Provider A"
  }
}
```

### GET /api/health

Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-01-27T12:00:00.000Z",
  "providers": [
    {
      "name": "Provider A",
      "priority": 1,
      "isStable": false,
      "authType": "bearer"
    }
  ],
  "storage": "In-Memory",
  "version": "1.0.0"
}
```

### GET /api/sessions

Debug endpoint to view active sessions (in-memory storage only).

**Response:**
```json
{
  "count": 2,
  "sessions": [
    {
      "sessionId": "s1",
      "userId": "u1",
      "provider": "Provider A",
      "createdAt": "2026-01-27T12:00:00.000Z",
      "updatedAt": "2026-01-27T12:00:00.000Z"
    }
  ]
}
```

## 💡 Usage Examples

### Basic Request

```bash
curl -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "u1",
    "sessionId": "s1",
    "data": "test message"
  }'
```

### Test Provider Directly (Provider A)

```bash
curl -X POST http://localhost:3000/api/mock/a \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer test-key-provider-a" \
  -d '{"data": "test"}'
```

### Test Provider B

```bash
curl -X POST http://localhost:3000/api/mock/b \
  -H "Content-Type: application/json" \
  -H "x-api-key: test-key-provider-b" \
  -d '{"data": "test"}'
```

### Test Provider C

```bash
curl -X POST "http://localhost:3000/api/mock/c?key=test-key-provider-c" \
  -H "Content-Type: application/json" \
  -d '{"data": "test"}'
```

### Force Provider Failure (Testing Failover)

```bash
# This will cause Provider A to fail, triggering failover
curl -X POST "http://localhost:3000/api/mock/a?fail=true" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer test-key-provider-a" \
  -d '{"data": "test"}'
```

### Multiple Requests (Same Session)

```bash
# First request - will select a random provider
curl -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{"userId": "u1", "sessionId": "session-123", "data": "message 1"}'

# Second request - will use the same provider
curl -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{"userId": "u1", "sessionId": "session-123", "data": "message 2"}'
```

### Check System Health

```bash
curl http://localhost:3000/api/health
```

### View Active Sessions

```bash
curl http://localhost:3000/api/sessions
```

## 📁 Project Structure

```
multi-provider-router/
├── src/
│   ├── config/
│   │   └── providers.ts          # Provider registry configuration
│   ├── lib/
│   │   ├── logger.ts             # Logging utility
│   │   ├── providerClient.ts     # Provider HTTP client
│   │   ├── routerService.ts      # Core routing logic
│   │   └── sessionStorage.ts     # Session management
│   ├── pages/
│   │   ├── api/
│   │   │   ├── mock/
│   │   │   │   ├── a.ts          # Mock Provider A
│   │   │   │   ├── b.ts          # Mock Provider B
│   │   │   │   └── c.ts          # Mock Provider C
│   │   │   ├── health.ts         # Health check endpoint
│   │   │   ├── request.ts        # Main request handler
│   │   │   └── sessions.ts       # Session debug endpoint
│   │   └── index.tsx             # Home page with docs
│   └── types/
│       └── index.ts              # TypeScript type definitions
├── .env.example                  # Environment template
├── .env.local                    # Local configuration
├── .gitignore
├── next.config.js
├── package.json
├── tsconfig.json
└── README.md
```

## 🧪 Testing

### Manual Testing Scenarios

1. **Normal Flow**
```bash
# Send a request - should succeed with any provider
curl -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{"userId": "u1", "sessionId": "test-1", "data": "test"}'
```

2. **Session Consistency**
```bash
# Send multiple requests with same sessionId
# All should use the same provider
for i in {1..5}; do
  curl -X POST http://localhost:3000/api/request \
    -H "Content-Type: application/json" \
    -d "{\"userId\": \"u1\", \"sessionId\": \"session-1\", \"data\": \"message $i\"}"
  echo ""
done
```

3. **Failover Testing**
```bash
# Provider A has ~10% random failure rate
# Keep sending requests until you see a failover
for i in {1..20}; do
  echo "Request $i:"
  curl -X POST http://localhost:3000/api/request \
    -H "Content-Type: application/json" \
    -d "{\"userId\": \"u1\", \"sessionId\": \"failover-test\", \"data\": \"test $i\"}"
  echo -e "\n"
done
```

4. **Invalid Requests**
```bash
# Missing fields
curl -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{"userId": "u1"}'

# Invalid method
curl -X GET http://localhost:3000/api/request
```

## 🚀 Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Variables for Production

```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/provider-router
PROVIDER_A_KEY=secure-production-key-a
PROVIDER_B_KEY=secure-production-key-b
PROVIDER_C_KEY=secure-production-key-c
NODE_ENV=production
```

### Docker Deployment (Optional)

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t multi-provider-router .
docker run -p 3000:3000 --env-file .env.local multi-provider-router
```

## 📊 Logging

The application provides comprehensive logging:

```
[2026-01-27T12:00:00.000Z] [INFO] Incoming request | {"userId":"u1","sessionId":"s1"}
[2026-01-27T12:00:00.001Z] [INFO] Provider selected | {"provider":"Provider A","sessionId":"s1","newSession":true}
[2026-01-27T12:00:00.050Z] [INFO] Request successful | {"provider":"Provider A","sessionId":"s1","duration":"49ms"}
```

Failover events:
```
[2026-01-27T12:00:00.100Z] [WARN] Failover occurred | {"sessionId":"s1","fromProvider":"Provider A","toProvider":"Provider B","reason":"Provider request failed"}
```

## 🔒 Security Considerations

1. **API Keys**: Store in environment variables, never commit to repository
2. **Rate Limiting**: Consider adding rate limiting for production
3. **Input Validation**: All inputs are validated before processing
4. **Error Messages**: Generic error messages to avoid information leakage
5. **HTTPS**: Use HTTPS in production environments

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📝 License

MIT License - feel free to use this project for any purpose.

## 👨‍💻 Author

Built as a demonstration of API gateway patterns with automatic failover.

## 📞 Support

For issues or questions, please create an issue in the repository.

---

**Version**: 1.0.0  
**Last Updated**: January 27, 2026
