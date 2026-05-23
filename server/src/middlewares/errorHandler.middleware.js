export const errorHandler = (err, req, res, next) => {
  // Default error response
  let statusCode = 500;
  let errorType = "InternalServerError";
  let message = "Something went wrong";

  // Handle custom errors with statusCode (user/application errors)
  if (err.statusCode) {
    statusCode = err.statusCode;
    message = err.message;
    errorType = err.name || "Error";
    return res.status(statusCode).json({ type: errorType, message });
  }

  // Handle JWT errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    errorType = "AuthenticationError";
    message = "Invalid or malformed token";
    return res.status(statusCode).json({ type: errorType, message });
  }

  // Handle JWT expiration errors
  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    errorType = "TokenExpiredError";
    message = "Token has expired";
    return res.status(statusCode).json({ type: errorType, message });
  }

  // Generic error response for unknown errors
  return res.status(statusCode).json({
    type: errorType,
    message,
  });
};
