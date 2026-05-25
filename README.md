# AppLogger

A full-stack logging platform for application developers. Collect, manage, and analyze logs from any Node.js application through a clean dashboard and a lightweight SDK.

**Live Demo:** [LiveDemo] (https://app-logger.vercel.app/)
**SDK Package:** [npm — astro-logger-sdk](https://www.npmjs.com/package/astro-logger-sdk)  
**SDK Repository:** [GitHub — astro-logger-sdk](https://github.com/AhmedElbanna0001/astro-logger-sdk)

---

## Overview

AppLogger gives developers a centralized place to monitor what's happening inside their applications at runtime. Instead of scattered `console.log` statements or expensive third-party services, you get a self-hosted platform you fully control.

Once integrated, your application sends logs through the SDK. The dashboard lets you search, filter, sort, and paginate through everything that gets collected.

---

## Features

- **Developer accounts** — register, login, and manage your own isolated workspace
- **API key authentication** — each developer gets a unique key used to authenticate SDK requests
- **Application management** — create and delete applications, each with its own log stream
- **Log ingestion** — submit logs via the SDK; duplicate messages are deduplicated and their count incremented automatically
- **Log explorer** — paginated table with search, level filtering, and sorting by most recent or most occurred
- **Protected API** — all endpoints are secured; logs can only be posted by the application's owner

---

## Tech Stack

**Backend**

- Node.js + Express
- MongoDB + Mongoose
- JWT authentication

**Frontend**

- React 18 + Vite
- Tailwind CSS

**SDK**

- Vanilla Node.js (zero dependencies)
- Dual package — supports both `require()` and `import`

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB instance (local or Atlas)

### 1. Clone the repository

```bash
git clone https://github.com/AhmedElbanna0001/App-Logger
cd App Logger
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create a `.env` file:

```env
PORT=
MONGO_CONNECTION_STRING=
JWT_SECRET=
```

Start the server:

```bash
npm run start
```

### 3. Set up the frontend

```bash
cd client
npm install
npm run dev
```

The dashboard will be available at `http://localhost:5173`.

---

## SDK Usage

Install the SDK in your application:

```bash
npm install astro-logger-sdk
```

```js
const logger = require("astro-logger-sdk");

logger.init({
  apiKey: "your_api_key", // found in your dashboard under Account
  appName: "your-app-name",
  baseUrl: "https://app-logger-60sd.onrender.com/",
});

const result = await logger.log({ message: "Server started", level: "INFO" });

if (!result.success) {
  console.error(result.error);
}
```

Supported log levels: `INFO` · `WARN` · `ERROR`

Full SDK documentation is available in the [GitHub — astro-logger-sdk](https://github.com/AhmedElbanna0001/astro-logger-sdk).

---

## API Reference

| Method | Endpoint                       | Auth    | Description                        |
| ------ | ------------------------------ | ------- | ---------------------------------- |
| POST   | `/api/users/register`          | —       | Register a new developer           |
| POST   | `/api/users/login`             | —       | Login and receive a JWT            |
| GET    | `/api/users/me`                | JWT     | Get account info and API key       |
| GET    | `/api/applications`            | JWT     | List all your applications         |
| POST   | `/api/applications`            | JWT     | Create an application              |
| DELETE | `/api/applications/:name`      | JWT     | Delete an application and its logs |
| GET    | `/api/applications/:name/logs` | JWT     | Get logs (filter, sort, paginate)  |
| POST   | `/api/applications/:name/logs` | API Key | Submit a log entry                 |

---

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │
│   └── server.js
|   |__ app.js
│
└── frontend/
    └── src/
        ├── api/
        ├── components/
        ├── context/
        ├── hooks/
        └── pages/
        ├── routes/
        └── lib/
```

---

## Environment Variables

| Variable     | Description                     |
| ------------ | ------------------------------- |
| `PORT`       | Port the Express server runs on |
| `MONGO_URI`  | MongoDB connection string       |
| `JWT_SECRET` | Secret used to sign JWTs        |

---

## License

MIT
