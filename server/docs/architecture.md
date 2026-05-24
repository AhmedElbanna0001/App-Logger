# Backend Architecture

## Project Overview

App Logger is a full-stack MERN application designed for developers to register applications, manage logs, and analyze logging data in real-time.

---

## Architecture Pattern: MVC (Model-View-Controller)

The backend follows the **Model-View-Controller** pattern with clear separation of concerns:

### Components:

```
server/
├── src/
│   ├── app.js                 # Express app setup & middleware
│   ├── server.js              # Server entry point
│   ├── config/                # Configuration files
│   │   ├── db.js              # MongoDB connection
│   │   └── env.js             # Environment variables
│   ├── models/                # Data models (Mongoose schemas)
│   │   ├── developer.model.js
│   │   ├── application.model.js
│   │   └── log.model.js
│   ├── controllers/           # Business logic & request handlers
│   │   ├── users.controller.js
│   │   ├── applications.controller.js
│   │   └── logs.controller.js
│   ├── routes/                # API route definitions
│   │   ├── users.route.js
│   │   ├── applications.route.js
│   │   └── logs.route.js
│   └── middlewares/           # Express middleware
│       ├── auth.middleware.js
│       ├── errorHandler.middleware.js
│       ├── errorLogger.middleware.js
│       └── mongooseErrorHandler.middleware.js
└── logs/                      # Application logs directory
```

---

## Core Layers

### 1. **Entry Point** (`server.js`)

- Connects to MongoDB via `connectDB()`
- Initializes Express app
- Starts the HTTP server on configured port

### 2. **Express App Setup** (`app.js`)

- **Middleware Stack:**
  - `cors()` - Cross-Origin Resource Sharing
  - `express.json()` - JSON body parser
  - `express.urlencoded()` - URL-encoded body parser
  - `cookieParser()` - Cookie parsing
- **Route Mounting:**
  - `/api/users` - User authentication routes
  - `/api/applications` - Application management routes
  - `/api/applications/:name/logs` - Log management routes
- **Error Handling Stack:** (3-stage pipeline)
  1. `errorLogger` - Logs errors for debugging
  2. `mongooseErrorHandler` - Handles MongoDB-specific errors
  3. `errorHandler` - Final error response formatting

### 3. **Routes Layer** (`routes/*`)

- Maps HTTP methods and paths to controller functions
- Applies middleware (e.g., `authenticate` middleware)
- Does not contain business logic

**Example:**

```javascript
router.post("/register", registerUserController);
router.use(authenticate); // Protect routes below
router.get("/me", getCurrentUserController);
```

### 4. **Controllers Layer** (`controllers/*`)

- Handles request/response logic
- Validates input data
- Calls models for database operations
- Passes errors to `next(err)` for error handling middleware

**Responsibilities:**

- Extract parameters from `req` (body, params, query, headers, cookies)
- Perform business logic or delegate to utilities
- Interact with Mongoose models
- Format and send responses
- Error handling with proper HTTP status codes

### 5. **Models Layer** (`models/*`)

- Define Mongoose schemas with validation rules
- Apply pre/post hooks (e.g., password hashing)
- Query methods are called from controllers
- Database operations are asynchronous

**Models:**

- **Developer** - User accounts (username, email, password, apiKey)
- **Application** - App instances (name, developer reference)
- **Log** - Log entries (message, level, count, timestamps)

### 6. **Middleware Layer** (`middlewares/*`)

#### **Auth Middleware** (`auth.middleware.js`)

- Verifies JWT token from httpOnly cookie
- Attaches `userId` to `req` object for protected routes
- Returns 401 if token missing or invalid

#### **Error Middlewares**

- **errorLogger** - Logs error details for debugging
- **mongooseErrorHandler** - Converts MongoDB errors (validation, duplicate keys) to HTTP responses
- **errorHandler** - Final catch-all that formats all errors consistently

### 7. **Configuration Layer** (`config/*`)

#### **Database Config** (`db.js`)

- Connects to MongoDB using Mongoose
- Handles connection errors

#### **Environment Config** (`env.js`)

- Loads environment variables from `.env`
- Exports config object with `port`, `mongoUri`, `jwtSecret`

---

## Data Flow

### Authentication Flow (Register/Login)

```
POST /api/users/register
  ↓
Route (users.route.js)
  ↓
registerUserController
  ↓
Create Developer document with hashed password
  ↓
Sign JWT token
  ↓
Set httpOnly cookie
  ↓
Send 201 response
```

### Protected Request Flow

```
GET /api/applications
  ↓
authenticate middleware
  ↓
Verify JWT from cookie
  ↓
Attach userId to req
  ↓
getAllApplicationsController
  ↓
Query Application.find({ developer: userId })
  ↓
Return applications array
  ↓
Send 200 response
```

### Log Submission Flow

```
POST /api/applications/myapp/logs/myapp
  ↓
postLogController
  ↓
Extract x-api-key header
  ↓
Find Application by name
  ↓
Verify API key matches developer
  ↓
Check if log with same message+level exists
  ↓
If exists: increment count ✓
If not exists: create new log ✓
  ↓
Send 201 response
```

---

## Key Design Decisions

### 1. **JWT Authentication + httpOnly Cookies**

- JWT tokens stored in httpOnly cookies (secure against XSS)
- 24-hour expiry for session management
- Verified on every protected request

### 2. **Separate API Key Authentication for Logs**

- Logs use `x-api-key` header instead of JWT
- Allows external applications to send logs without managing cookies
- API key is a UUID generated at user registration

### 3. **Log Deduplication**

- Logs with identical message + level are treated as duplicates
- Count field tracks how many times same log appeared
- Reduces database size and improves query performance

### 4. **Three-Stage Error Handling**

- Specialized handlers for different error types
- Consistent error response format
- Debugging visibility via error logging

### 5. **Thin Controllers**

- Controllers focus on HTTP request/response logic
- Business logic kept minimal
- Enables easier testing and reuse

### 6. **MongoDB Schema Validation**

- Validation rules defined in Mongoose schemas
- Server-side validation prevents invalid data
- Client receives clear validation error messages

---

## Security Measures

1. **Password Hashing** - bcrypt with salt rounds (default: 10)
2. **JWT Signing** - Uses `jwtSecret` from environment
3. **httpOnly Cookies** - Prevents JavaScript access to tokens
4. **API Key Validation** - Verifies key matches application developer
5. **Resource Ownership Check** - Applications only accessible to owner
6. **Input Validation** - Email format, password strength, whitespace in names

---

## Database Schema Relationships

```
Developer (1) ──── (N) Application
   |
   └── (1) ──── (N) Log
```

- One Developer can own multiple Applications
- One Application can have multiple Logs
- Logs are associated with Applications, not directly with Developers
- Resource ownership is enforced in controllers

---

## Environment Configuration

Required `.env` variables:

```
PORT=5000
MONGODB_URI=mongodb://...
JWT_SECRET=your-secret-key
```

---

## API Response Pattern

### Success Response:

```json
{
  "success": true,
  "message": "Operation description",
  "data": {
    /* response payload */
  }
}
```

### Error Response:

```json
{
  "name": "ErrorType",
  "message": "Error description",
  "statusCode": 400
}
```

---

## Middleware Execution Order

```
Request
  ↓
1. cors()
2. express.json()
3. express.urlencoded()
4. cookieParser()
5. Route handlers & route-specific middleware (authenticate)
6. errorLogger
7. mongooseErrorHandler
8. errorHandler
  ↓
Response
```

---

## Performance Considerations

1. **Pagination** - Log queries support pagination (limit, page)
2. **Lean Queries** - Log retrieval uses `.lean()` for read-only queries
3. **Indexing** - Unique indexes on: username, email, apiKey, application name
4. **Sorting** - Supports sorting by recent or count for flexibility
5. **Filtering** - Supports filtering by level and message search

---

## Future Extensibility

- Rate limiting middleware
- Caching layer (Redis) for frequently accessed logs
- Scheduled cleanup of old logs
- Log aggregation and analytics
- Webhook notifications for errors
- Team/organization support
