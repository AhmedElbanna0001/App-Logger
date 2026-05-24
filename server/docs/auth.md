# Authentication & Authorization Documentation

## Overview

App Logger uses a **dual authentication system**:

1. **JWT-based authentication** for user account management and API interactions
2. **API Key authentication** for external application log submission

---

## Part 1: JWT Authentication (User Sessions)

### Purpose

Authenticates developers when accessing their accounts, managing applications, and viewing logs through the dashboard/API.

### JWT Token Generation

#### When Created

- **Register endpoint** (`POST /users/register`) - Creates and sets token after successful registration
- **Login endpoint** (`POST /users/login`) - Creates and sets token after credential validation

#### Token Details

- **Algorithm:** HS256 (HMAC with SHA-256)
- **Payload:** `{ userId: developer._id }`
- **Secret:** `JWT_SECRET` from environment variables
- **Expiry:** 24 hours
- **Storage:** httpOnly cookie named `token`

#### Token Signing

```javascript
const token = jwt.sign({ userId: developer._id }, config.jwtSecret, {
  expiresIn: "1d",
});
```

### Cookie Configuration

#### Why httpOnly?

- Prevents XSS attacks - JavaScript cannot access the token
- Browser automatically includes cookie in requests to the same domain
- Secure against client-side script theft

#### Cookie Details

```javascript
res.cookie("token", token, {
  httpOnly: true, // JS cannot access
  maxAge: 24 * 60 * 60 * 1000, // 24 hour expiry in milliseconds
});
```

### JWT Verification Flow

#### Middleware: `authenticate` (`src/middlewares/auth.middleware.js`)

```javascript
export const authenticate = (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      // No token → unauthorized
      throw new Error("Unauthorized");
    }

    const decoded = jwt.verify(token, config.jwtSecret);
    req.userId = decoded.userId; // Attach userId to request
    next();
  } catch (err) {
    next(err); // Pass to error handler
  }
};
```

#### Verification Steps

1. **Extract token** from `req.cookies.token`
2. **Check existence** - Return 401 if missing
3. **Verify signature** - Validate using `JWT_SECRET`
4. **Check expiry** - Reject if expired
5. **Decode payload** - Extract `userId`
6. **Attach to request** - Set `req.userId` for use in controllers

#### Protected Routes

Routes that use `router.use(authenticate)` require valid JWT:

```javascript
// Protected routes in users.route.js
router.use(authenticate);
router.post("/logout", logoutUserController);
router.get("/me", getCurrentUserController);

// Protected routes in applications.route.js
router.use(authenticate);
router.get("/", getAllApplicationsController);
router.post("/", createApplicationController);

// Protected routes in logs.route.js
router.use(authenticate);
router.get("/:appName", getAllLogsController);
router.post("/:appName", postLogController); // Note: Also requires API key
```

### JWT Error Scenarios

| Scenario          | Error              | Status | Response              |
| ----------------- | ------------------ | ------ | --------------------- |
| Token missing     | No token in cookie | 401    | `"Unauthorized"`      |
| Token expired     | Token expired      | 401    | `"jwt expired"`       |
| Token malformed   | Invalid format     | 401    | `"jwt malformed"`     |
| Wrong secret used | Signature invalid  | 401    | `"invalid signature"` |
| Token tampered    | Verification fails | 401    | `"invalid token"`     |

---

## Part 2: API Key Authentication (Log Submission)

### Purpose

Allows external applications (not browsers) to submit logs without user interaction or session management. Used when client apps send logs to the backend.

### API Key Generation

#### When Created

- Automatically generated as UUID v4 during user registration
- Each developer has exactly one API key
- Unique across the system

#### Generation Code

```javascript
import { randomUUID } from "crypto";

const apiKey = randomUUID(); // e.g., "550e8400-e29b-41d4-a716-446655440000"
```

#### Retrieval

Developers retrieve their API key via:

```bash
GET /api/users/me
# Response includes: "apiKey": "uuid-string"
```

### API Key Submission

#### How It Works

External applications send logs by including API key in request header:

```bash
curl -X POST http://localhost:5000/api/applications/myapp/logs/myapp \
  -H "x-api-key: 550e8400-e29b-41d4-a716-446655440000" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Database connection failed",
    "level": "ERROR"
  }'
```

#### Header Details

- **Header Name:** `x-api-key`
- **Value:** Developer's UUID API key
- **Required:** Yes (for all log submissions)
- **Case-sensitive:** Yes (lowercase `x-api-key`)

### API Key Verification Flow

#### Post Log Controller (`src/controllers/logs.controller.js`)

```javascript
const postLogController = async (req, res, next) => {
  try {
    const { appName } = req.params;
    const apiKeyFromHeader = req.headers["x-api-key"];
    const { message, level } = req.body;

    // Step 1: Check API key is provided
    if (!apiKeyFromHeader) {
      throw Error("API key not provided in x-api-key header");
    }

    // Step 2: Validate message and level
    if (!message || !level) {
      throw Error("Message and level are required");
    }

    // Step 3: Find application
    const application = await Application.findOne({ name: appName }).populate(
      "developer",
    );

    // Step 4: Compare API keys
    const developerApiKey = application.developer.apiKey;
    if (apiKeyFromHeader !== developerApiKey) {
      throw Error("Invalid API key");
    }

    // Step 5: Create/update log
    // ...
  } catch (err) {
    next(err);
  }
};
```

#### Verification Steps

1. **Extract API key** from `req.headers["x-api-key"]`
2. **Check existence** - Return 401 if missing
3. **Find application** by name in URL
4. **Get developer** associated with application
5. **Compare keys** - API key from header vs developer's stored key
6. **Proceed or reject** - Create log if valid, return 403 if invalid

### API Key Error Scenarios

| Scenario                              | Status | Response                                                                      |
| ------------------------------------- | ------ | ----------------------------------------------------------------------------- |
| API key missing in header             | 401    | `"API key not provided in x-api-key header"`                                  |
| API key doesn't match developer's key | 403    | `"Invalid API key. The provided API key does not belong to this application"` |
| Application not found                 | 404    | `"Application not found"`                                                     |

---

## Authentication Methods Comparison

| Aspect            | JWT Token                   | API Key                        |
| ----------------- | --------------------------- | ------------------------------ |
| **Use Case**      | User dashboard, web browser | External app log submission    |
| **Storage**       | httpOnly cookie             | Client application config      |
| **Expiry**        | 24 hours                    | Never (until revoked)          |
| **Scope**         | All user operations         | Log submission only            |
| **User Session**  | Yes                         | No                             |
| **Sent By**       | Browser automatically       | Application manually in header |
| **Bearer Format** | No (cookie)                 | Header: `x-api-key: <key>`     |

---

## Password Security

### Password Requirements

Defined in Developer model validation:

```
Minimum 8 characters
At least 1 uppercase letter (A-Z)
At least 1 lowercase letter (a-z)
At least 1 digit (0-9)
At least 1 special character (#?!@$%^&*-)
```

### Password Hashing

#### When Hashed

- Before saving to database in `Developer.pre("save")` hook
- Never stored in plain text

#### Hashing Algorithm

- **Library:** bcrypt
- **Salt Rounds:** 10
- **Cost Factor:** 2^10 = 1024 iterations

#### Hashing Code

```javascript
developerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return;

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (err) {
    throw new Error("Failed to hash password");
  }
});
```

### Login Password Verification

```javascript
const isPasswordValid = await bcrypt.compare(
  req.body.password, // Plain text from request
  developer.password, // Hashed from database
);

if (!isPasswordValid) {
  throw Error("Invalid email or password");
}
```

---

## Session Management

### Logout

```bash
POST /api/users/logout
```

**Action:** Clears the `token` cookie

```javascript
res.clearCookie("token");
```

**Result:** Client no longer has valid JWT, subsequent authenticated requests return 401

### Session Expiry

- Automatic expiry after 24 hours
- No refresh token mechanism (must re-login)
- Cookie automatically removed by browser after 24 hours

---

## Security Best Practices Implemented

1. ✅ **Passwords hashed with bcrypt** - Not stored in plain text
2. ✅ **JWT in httpOnly cookie** - Protected from XSS
3. ✅ **API keys in separate header** - Not in URL or cookies
4. ✅ **Resource ownership verification** - Users access only their resources
5. ✅ **Input validation** - Email format, password strength
6. ✅ **Error messages generic** - "Invalid email or password" (doesn't reveal if email exists)
7. ✅ **24-hour session expiry** - Limits JWT lifetime exposure

---

## Security Recommendations for Production

1. **HTTPS Only** - Enforce HTTPS in production (cookies sent over encrypted connection)
2. **Secure Cookie Flag** - Add `secure: true` to cookie in production
3. **CORS Configuration** - Restrict CORS to trusted domains
4. **Rate Limiting** - Add rate limiting on login/register endpoints
5. **API Key Rotation** - Implement mechanism to regenerate API keys
6. **Audit Logging** - Log failed authentication attempts
7. **JWT Secret Strength** - Use cryptographically strong secret (min 32 chars)
8. **Refresh Tokens** - Consider adding refresh token mechanism for better UX
9. **2FA/MFA** - Consider adding two-factor authentication
10. **API Key Versioning** - Support multiple API keys per developer for key rotation

---

## Endpoint Authentication Requirements

### No Authentication Required

- `POST /api/users/register` - Public registration
- `POST /api/users/login` - Public login

### JWT Required (User Session)

- `POST /api/users/logout` - Clear session
- `GET /api/users/me` - Get profile
- `GET /api/applications` - List user's apps
- `GET /api/applications/:name` - Get app details
- `POST /api/applications` - Create app
- `DELETE /api/applications/:name` - Delete app
- `GET /api/applications/:appName/logs/:appName` - View logs

### API Key Required (Header) + JWT (Route Protection)

- `POST /api/applications/:appName/logs/:appName` - Submit log

**Note:** The log submission endpoint is protected by the authenticate middleware (JWT), but also validates the API key in headers. This allows:

1. Route protection ensures request is from authenticated session
2. Additional API key check ensures permission to submit logs for that specific application

---

## Token Flow Diagrams

### Authentication Flow (Register/Login)

```
User → POST /register or /login
       ↓
   Validate credentials
       ↓
   Hash password (for new users)
       ↓
   Sign JWT token
       ↓
   Set httpOnly cookie
       ↓
   Return 200/201 response
       ↓
User (cookie stored by browser)
```

### Protected Request Flow

```
User → GET /protected?
   (Browser automatically includes cookie)
       ↓
   Extract JWT from cookie
       ↓
   Verify signature
       ↓
   Check expiry
       ↓
   Extract userId
       ↓
   Process request with req.userId
       ↓
   Return 200 response
```

### API Key Log Submission Flow

```
App → POST /logs (header: x-api-key)
   ↓
   Extract API key from header
   ↓
   Find application by name
   ↓
   Get developer from application
   ↓
   Compare: header key === developer.apiKey
   ↓
   ✓ Match → Create/update log
   ✗ Mismatch → Return 403
   ↓
   Return 201 response
```

---

## Troubleshooting Authentication Issues

| Problem                               | Cause                       | Solution                         |
| ------------------------------------- | --------------------------- | -------------------------------- |
| 401 "Unauthorized" on protected route | Missing JWT token           | User must login first            |
| JWT expired error                     | Token older than 24 hours   | User must login again            |
| "Invalid API key" error               | Wrong API key used          | Verify API key via `GET /me`     |
| API key mismatch error                | Key doesn't match developer | Ensure correct key for developer |
| 403 error on log submission           | API key exists but wrong    | Regenerate/verify API key        |
