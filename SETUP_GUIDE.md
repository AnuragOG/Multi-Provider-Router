# Setup Guide - Multi-Provider Request Router

This guide will help you set up and run the Multi-Provider Request Router on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** (optional, for cloning)
- **MongoDB** (optional, for persistent storage) - [Download](https://www.mongodb.com/try/download/community)
- **curl** (for testing)
- **jq** (optional, for pretty JSON output) - [Download](https://stedolan.github.io/jq/)

## Quick Start (5 Minutes)

### Option 1: Standard Setup

1. **Extract the project**
   ```bash
   cd multi-provider-router
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Test the API**
   ```bash
   curl -X POST http://localhost:3000/api/request \
     -H "Content-Type: application/json" \
     -d '{
       "userId": "u1",
       "sessionId": "s1",
       "data": "test message"
     }'
   ```

That's it! The application is now running at `http://localhost:3000`

### Option 2: Docker Setup

1. **Build and run with Docker Compose**
   ```bash
   docker-compose up --build
   ```

2. **Test the API**
   ```bash
   curl -X POST http://localhost:3000/api/request \
     -H "Content-Type: application/json" \
     -d '{"userId": "u1", "sessionId": "s1", "data": "test"}'
   ```

## Detailed Setup

### Step 1: Install Dependencies

```bash
npm install
```

This will install all required packages:
- Next.js (web framework)
- React (UI library)
- Axios (HTTP client)
- MongoDB driver (database)
- TypeScript (type safety)

### Step 2: Configuration

The application works out-of-the-box with in-memory storage. For production use with MongoDB:

1. **Copy environment template**
   ```bash
   cp .env.example .env.local
   ```

2. **Edit `.env.local`**
   ```env
   # Optional: MongoDB connection string
   MONGODB_URI=mongodb://localhost:27017/provider-router

   # Provider API keys (default values work for testing)
   PROVIDER_A_KEY=test-key-provider-a
   PROVIDER_B_KEY=test-key-provider-b
   PROVIDER_C_KEY=test-key-provider-c
   ```

### Step 3: Start MongoDB (Optional)

If you want to use persistent storage:

**On macOS:**
```bash
brew services start mongodb-community
```

**On Linux:**
```bash
sudo systemctl start mongod
```

**On Windows:**
```bash
net start MongoDB
```

**Using Docker:**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:7
```

### Step 4: Run the Application

**Development mode (with hot reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm run build
npm start
```

The application will be available at:
- Web Interface: http://localhost:3000
- API Endpoint: http://localhost:3000/api/request

## Verification

### 1. Check if server is running

```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2026-01-27T12:00:00.000Z",
  "providers": [...],
  "storage": "In-Memory",
  "version": "1.0.0"
}
```

### 2. Test basic request

```bash
curl -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user",
    "sessionId": "test-session",
    "data": "Hello World"
  }'
```

Expected response:
```json
{
  "success": true,
  "provider": "Provider A",
  "data": {
    "provider": "A",
    "result": "Mock response from Provider A for: Hello World",
    "timestamp": "..."
  },
  "failover": {
    "occurred": false
  }
}
```

### 3. Run automated test suite

```bash
chmod +x test.sh
./test.sh
```

This will run 10 different test scenarios and show you the results.

## Common Issues & Solutions

### Issue 1: Port 3000 already in use

**Solution:** Change the port in package.json or kill the process:
```bash
# Find process using port 3000
lsof -ti:3000

# Kill the process
kill -9 $(lsof -ti:3000)
```

Or use a different port:
```bash
PORT=3001 npm run dev
```

### Issue 2: Module not found errors

**Solution:** Clean install dependencies:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Issue 3: MongoDB connection failed

**Solution:** The app will automatically fall back to in-memory storage. If you want to use MongoDB:
1. Ensure MongoDB is running
2. Check the connection string in `.env.local`
3. Test connection: `mongosh mongodb://localhost:27017`

### Issue 4: ECONNREFUSED errors

**Solution:** 
1. Check if the server is running: `curl http://localhost:3000/api/health`
2. Restart the server: `npm run dev`
3. Check for errors in the console

## Development Workflow

### Making Changes

1. **Edit source files** in `src/` directory
2. **Changes auto-reload** in development mode
3. **Check console** for errors
4. **Test your changes** with curl or the test script

### Adding a New Provider

1. Create new mock endpoint in `src/pages/api/mock/`
2. Add provider config to `src/config/providers.ts`
3. Update environment variables
4. Restart the server

### Viewing Logs

Logs appear in your terminal where you ran `npm run dev`:
```
[2026-01-27T12:00:00.000Z] [INFO] Incoming request | {"userId":"u1","sessionId":"s1"}
[2026-01-27T12:00:00.001Z] [INFO] Provider selected | {"provider":"Provider A",...}
```

## Testing Guide

### Manual Testing

See `CURL_EXAMPLES.md` for comprehensive test commands.

Quick tests:
```bash
# Health check
curl http://localhost:3000/api/health

# Basic request
curl -X POST http://localhost:3000/api/request \
  -H "Content-Type: application/json" \
  -d '{"userId":"u1","sessionId":"s1","data":"test"}'

# View sessions
curl http://localhost:3000/api/sessions
```

### Automated Testing

Run the test suite:
```bash
./test.sh
```

### Testing Failover

Provider A has a ~10% random failure rate. Send multiple requests to observe failover:
```bash
for i in {1..20}; do
  echo "Request $i:"
  curl -X POST http://localhost:3000/api/request \
    -H "Content-Type: application/json" \
    -d "{\"userId\":\"test\",\"sessionId\":\"failover-test\",\"data\":\"msg $i\"}"
  echo ""
done
```

## Production Deployment

### Build for Production

```bash
npm run build
npm start
```

### Environment Variables

Set these in your production environment:
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/provider-router
PROVIDER_A_KEY=secure-production-key-a
PROVIDER_B_KEY=secure-production-key-b
PROVIDER_C_KEY=secure-production-key-c
```

### Using PM2 (Process Manager)

```bash
npm install -g pm2
pm2 start npm --name "provider-router" -- start
pm2 save
pm2 startup
```

### Using Docker

```bash
docker build -t multi-provider-router .
docker run -p 3000:3000 --env-file .env.local multi-provider-router
```

## Next Steps

1. **Explore the Web Interface**: Visit http://localhost:3000
2. **Read the API Documentation**: See README.md
3. **Try the CURL Examples**: See CURL_EXAMPLES.md
4. **Check the Code**: Explore `src/` directory
5. **Customize**: Modify providers, add features, etc.

## Getting Help

- **Check Logs**: Look at console output for errors
- **Review Code**: All code is well-commented
- **Test Endpoints**: Use curl to isolate issues
- **Read Documentation**: README.md has comprehensive info

## Useful Commands Reference

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm start               # Start production server

# Testing
./test.sh               # Run test suite
curl http://localhost:3000/api/health  # Health check

# Docker
docker-compose up       # Start with MongoDB
docker-compose down     # Stop containers

# MongoDB
mongosh                 # Open MongoDB shell
use provider-router     # Select database
db.sessions.find()      # View sessions
```

## Project Structure Quick Reference

```
src/
├── config/         # Provider configurations
├── lib/           # Core business logic
├── pages/api/     # API endpoints
├── types/         # TypeScript types
└── pages/         # Web interface

Key files:
- src/lib/routerService.ts    # Main routing logic
- src/config/providers.ts     # Provider registry
- src/pages/api/request.ts    # Main API endpoint
```

---

**Ready to go!** If everything is working, you should see successful responses from the API. Happy coding! 🚀
