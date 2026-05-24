# API Endpoints Documentation

## Overview

This document details all available endpoints in the App Logger backend, including request/response formats, authentication requirements, and possible scenarios for each endpoint.

**Base URL:** `http://localhost:<PORT>/api`

---

## Authentication Endpoints

### 1. Register User

**Endpoint:** `POST /users/register`

**Authentication:** Not required

**Description:** Register a new developer account in the system.

**Request Body:**

```json
{
  "username": "string (min 5 chars, unique)",
  "email": "string (valid email format, unique)",
  "password": "string (min 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char)"
}
```

**Success Response (201):**

```json
{
  "message": "User registered successfully"
}
```

- Sets httpOnly cookie `token` with JWT (24 hour expiry)
- Developer is assigned an auto-generated API key

**Error Scenarios:**

| Scenario                | Status | Response                                                        |
| ----------------------- | ------ | --------------------------------------------------------------- |
| Missing fields          | 400    | MongoDB validation error                                        |
| Username already exists | 400    | E11000 duplicate key error                                      |
| Email already exists    | 400    | E11000 duplicate key error                                      |
| Invalid email format    | 400    | Validation message: "Please provide a valid email address"      |
| Weak password           | 400    | Validation message: "Password must be at least 8 characters..." |

---

### 2. Login User

**Endpoint:** `POST /users/login`

**Authentication:** Not required

**Description:** Authenticate a developer and receive a JWT token via httpOnly cookie.

**Request Body:**

```json
{
  "email": "string",
  "password": "string"
}
```

**Success Response (200):**

```json
{
  "message": "Login successful"
}
```

- Sets httpOnly cookie `token` with JWT (24 hour expiry)

**Error Scenarios:**

| Scenario                  | Status | Response                                                            |
| ------------------------- | ------ | ------------------------------------------------------------------- |
| Missing email or password | 400    | MongoDB validation error                                            |
| Email not found           | 401    | `{ "name": "Login Error", "message": "Invalid email or password" }` |
| Incorrect password        | 401    | `{ "name": "Login Error", "message": "Invalid email or password" }` |

---

### 3. Logout User

**Endpoint:** `POST /users/logout`

**Authentication:** Required (JWT token in httpOnly cookie)

**Description:** Clear the JWT token cookie and logout the user.

**Request Body:** None

**Success Response (200):**

```json
{
  "message": "Logout successful"
}
```

- Clears the `token` cookie

**Error Scenarios:**

| Scenario              | Status | Response                                                        |
| --------------------- | ------ | --------------------------------------------------------------- |
| No token provided     | 401    | `{ "name": "Authentication Error", "message": "Unauthorized" }` |
| Invalid/expired token | 401    | JWT error (e.g., "jwt malformed", "jwt expired")                |

---

### 4. Get Current User

**Endpoint:** `GET /users/me`

**Authentication:** Required (JWT token in httpOnly cookie)

**Description:** Retrieve the current authenticated user's profile information.

**Request Body:** None

**Success Response (200):**

```json
{
  "message": "User retrieved successfully",
  "user": {
    "username": "string",
    "email": "string",
    "apiKey": "string (UUID)"
  }
}
```

**Error Scenarios:**

| Scenario              | Status | Response                                                        |
| --------------------- | ------ | --------------------------------------------------------------- |
| No token provided     | 401    | `{ "name": "Authentication Error", "message": "Unauthorized" }` |
| Invalid/expired token | 401    | JWT error                                                       |
| User not found        | 404    | `{ "name": "Not Found Error", "message": "User not found" }`    |

---

## Application Management Endpoints

### 5. Get All Applications

**Endpoint:** `GET /applications`

**Authentication:** Required (JWT token in httpOnly cookie)

**Description:** Retrieve all applications belonging to the authenticated developer.

**Request Body:** None

**Query Parameters:** None

**Success Response (200):**

```json
{
  "success": true,
  "message": "Applications retrieved successfully",
  "data": [
    {
      "name": "string",
      "developer": "ObjectId",
      "createdAt": "ISO timestamp"
    }
  ]
}
```

**Error Scenarios:**

| Scenario                        | Status | Response                                                        |
| ------------------------------- | ------ | --------------------------------------------------------------- |
| No token provided               | 401    | `{ "name": "Authentication Error", "message": "Unauthorized" }` |
| Invalid/expired token           | 401    | JWT error                                                       |
| User not found (orphaned token) | Custom | Error propagates from auth middleware                           |

---

### 6. Get Application by Name

**Endpoint:** `GET /applications/:name`

**Authentication:** Required (JWT token in httpOnly cookie)

**Description:** Retrieve a specific application by its name.

**Request Parameters:**

- `name` (string, required): Application name

**Success Response (200):**

```json
{
  "success": true,
  "message": "Application retrieved successfully",
  "data": {
    "name": "string",
    "developer": "ObjectId",
    "createdAt": "ISO timestamp"
  }
}
```

**Error Scenarios:**

| Scenario              | Status | Response                                                          |
| --------------------- | ------ | ----------------------------------------------------------------- |
| No token provided     | 401    | `{ "name": "Authentication Error", "message": "Unauthorized" }`   |
| Invalid/expired token | 401    | JWT error                                                         |
| Application not found | 404    | `{ "name": "NotFoundError", "message": "Application not found" }` |

---

### 7. Create Application

**Endpoint:** `POST /applications`

**Authentication:** Required (JWT token in httpOnly cookie)

**Description:** Create a new application for the authenticated developer.

**Request Body:**

```json
{
  "name": "string (no whitespace, unique)"
}
```

**Success Response (201):**

```json
{
  "success": true,
  "message": "Application created successfully",
  "data": {
    "_id": "ObjectId",
    "name": "string",
    "developer": "ObjectId",
    "createdAt": "ISO timestamp"
  }
}
```

**Error Scenarios:**

| Scenario                        | Status | Response                                                         |
| ------------------------------- | ------ | ---------------------------------------------------------------- |
| No token provided               | 401    | `{ "name": "Authentication Error", "message": "Unauthorized" }`  |
| Invalid/expired token           | 401    | JWT error                                                        |
| Missing name field              | 400    | MongoDB validation error                                         |
| Application name already exists | 400    | E11000 duplicate key error                                       |
| Name contains whitespace        | 400    | Validation message: "Application name cannot contain whitespace" |

---

### 8. Delete Application

**Endpoint:** `DELETE /applications/:name`

**Authentication:** Required (JWT token in httpOnly cookie)

**Description:** Delete an application by name (associated logs are cascade deleted if implemented).

**Request Parameters:**

- `name` (string, required): Application name

**Success Response (200):**

```json
{
  "success": true,
  "message": "Application deleted successfully"
}
```

**Error Scenarios:**

| Scenario              | Status | Response                                                          |
| --------------------- | ------ | ----------------------------------------------------------------- |
| No token provided     | 401    | `{ "name": "Authentication Error", "message": "Unauthorized" }`   |
| Invalid/expired token | 401    | JWT error                                                         |
| Application not found | 404    | `{ "name": "NotFoundError", "message": "Application not found" }` |

---

## Logging Endpoints

### 9. Get Application Logs

**Endpoint:** `GET /applications/:name/logs/`

**Authentication:** Required (JWT token in httpOnly cookie)

**Description:** Retrieve paginated logs for a specific application with filtering and sorting options.

**Request Parameters:**

- `name` (string, required): Application name

**Query Parameters:**

- `page` (number, optional, default: 1): Page number (must be >= 1)
- `limit` (number, optional, default: 10, max: 100): Logs per page
- `sort` (string, optional, default: "recent"): Sort by "recent" or "count"
- `level` (string, optional): Filter by log level ("INFO", "WARN", "ERROR")
- `search` (string, optional): Search logs by message (case-insensitive regex)

**Success Response (200):**

```json
{
  "success": true,
  "message": "Logs retrieved successfully",
  "data": [
    {
      "_id": "ObjectId",
      "application": "ObjectId",
      "message": "string",
      "level": "INFO|WARN|ERROR",
      "count": "number",
      "createdAt": "ISO timestamp",
      "updatedAt": "ISO timestamp"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "totalItems": 50,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

**Error Scenarios:**

| Scenario                 | Status | Response                                                                                      |
| ------------------------ | ------ | --------------------------------------------------------------------------------------------- |
| No token provided        | 401    | `{ "name": "Authentication Error", "message": "Unauthorized" }`                               |
| Invalid/expired token    | 401    | JWT error                                                                                     |
| Application not found    | 404    | `{ "name": "NotFoundError", "message": "Application not found" }`                             |
| Invalid sort parameter   | 400    | `{ "name": "ValidationError", "message": "Invalid sort parameter. Use 'recent' or 'count'" }` |
| Invalid level parameter  | 400    | `{ "name": "ValidationError", "message": "Invalid level. Use 'INFO', 'WARN', or 'ERROR'" }`   |
| Page exceeds total pages | 400    | `{ "name": "ValidationError", "message": "Page number exceeds total pages" }`                 |

**Example Requests:**

```
GET /applications/myapp/logs?page=2&limit=20
GET /applications/myapp/logs?sort=count&level=ERROR
GET /applications/myapp/logs?search=database&limit=5
```

---

### 10. Post Log

**Endpoint:** `POST /applications/:name/logs/`

**Authentication:** Required (x-api-key header)

**Description:** Submit a new log entry or increment count if log message already exists. Used by client applications to send logs.

**Request Parameters:**

- `name` (string, required): Application name

**Request Headers:**

- `x-api-key` (string, required): Developer's unique API key

**Request Body:**

```json
{
  "message": "string",
  "level": "INFO|WARN|ERROR"
}
```

**Success Response (201):**

```json
{
  "success": true,
  "message": "Log created successfully",
  "data": {
    "_id": "ObjectId",
    "application": "ObjectId",
    "message": "string",
    "level": "INFO|WARN|ERROR",
    "count": 1,
    "createdAt": "ISO timestamp",
    "updatedAt": "ISO timestamp"
  }
}
```

**Duplicate Log Behavior:** If a log with the same message and level already exists:

- The `count` field is incremented by 1
- The `updatedAt` timestamp is updated
- Status 201 is still returned with the updated log

**Error Scenarios:**

| Scenario                 | Status | Response                                                                                                               |
| ------------------------ | ------ | ---------------------------------------------------------------------------------------------------------------------- |
| Missing x-api-key header | 401    | `{ "name": "UnauthorizedError", "message": "API key not provided in x-api-key header" }`                               |
| Missing message or level | 400    | `{ "name": "ValidationError", "message": "Message and level are required" }`                                           |
| Invalid level value      | 400    | `{ "name": "ValidationError", "message": "Invalid level. Use 'INFO', 'WARN', or 'ERROR'" }`                            |
| Application not found    | 404    | `{ "name": "NotFoundError", "message": "Application not found" }`                                                      |
| Invalid API key          | 403    | `{ "name": "ForbiddenError", "message": "Invalid API key. The provided API key does not belong to this application" }` |

---

## Error Handling

All errors follow a consistent format with three-stage error handling middleware:

### Standard Error Response Format:

```json
{
  "name": "string (Error type)",
  "message": "string (Error description)",
  "statusCode": "number"
}
```

### Common HTTP Status Codes:

- `200 OK` - Successful GET request
- `201 Created` - Successful POST request
- `400 Bad Request` - Validation or input error
- `401 Unauthorized` - Missing or invalid authentication
- `403 Forbidden` - Valid authentication but insufficient permissions
- `404 Not Found` - Resource does not exist
- `500 Internal Server Error` - Server error (should be rare)

---

## Authentication Methods

### JWT Token (httpOnly Cookie)

Used for user-facing endpoints (users, applications).

- Token is automatically set in httpOnly cookie after register/login
- Token expires in 24 hours
- Automatically validated by `authenticate` middleware on protected routes

### API Key Header

Used for log submission from client applications.

- Header: `x-api-key`
- Value: Developer's unique UUID-based API key
- Retrieved via `GET /users/me` after authentication
- Not stored in cookies; must be configured in client application

---

## Rate Limiting

Currently not implemented. May be added in future versions.

---

## Pagination Guidelines

- Default page size: 10 logs
- Maximum page size: 100 logs
- Pages are 1-indexed (first page is `page=1`)
- Response includes metadata: `totalPages`, `hasNextPage`, `hasPrevPage`

---

## Sorting Options

For logs, two sorting strategies are available:

1. **recent** (default): Sort by `updatedAt` field descending (newest first)
2. **count**: Sort by log `count` field descending (most frequent first)
