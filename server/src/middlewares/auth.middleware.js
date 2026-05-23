import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Check if authorization header exists
    if (!authHeader) {
      const error = new Error("Authorization header is missing");
      error.statusCode = 401;
      error.name = "AuthenticationError";
      throw error;
    }

    // Check if header follows "Bearer token" format
    if (!authHeader.startsWith("Bearer ")) {
      const error = new Error(
        "Invalid authorization header format. Expected 'Bearer <token>'",
      );
      error.statusCode = 401;
      error.name = "AuthenticationError";
      throw error;
    }

    // Extract token from header
    const token = authHeader.slice(7); // Remove "Bearer " prefix

    // Verify token
    const decoded = jwt.verify(token, config.jwtSecret);

    // Attach userId to request object
    req.userId = decoded.userId;

    next();
  } catch (err) {
    // If error already has statusCode, it's a custom error, pass it to error handler
    if (err.statusCode) {
      return next(err);
    }

    // JWT errors will be handled by error handler
    next(err);
  }
};
