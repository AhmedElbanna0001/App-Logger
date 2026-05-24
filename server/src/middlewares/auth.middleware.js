import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

export const authenticate = (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      const error = new Error("Unauthorized");
      error.statusCode = 401;
      error.name = "Authentication Error";
      throw error;
    }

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
