import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorLogger } from "./middlewares/errorLogger.middleware.js";
import { mongooseErrorHandler } from "./middlewares/mongooseErrorHandler.middleware.js";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";
import usersRoute from "./routes/users.route.js";
import applicationsRoute from "./routes/applications.route.js";
import logsRoute from "./routes/logs.route.js";

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "https://app-logger.vercel.app"],
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/users", usersRoute);
app.use("/api/applications", applicationsRoute);
app.use("/api/applications/:name/logs", logsRoute);

// Three-stage error handling middleware
app.use(errorLogger);
app.use(mongooseErrorHandler);
app.use(errorHandler);

export default app;
