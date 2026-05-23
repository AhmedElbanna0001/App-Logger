export const mongooseErrorHandler = (err, req, res, next) => {
  // Handle Mongoose Validation Error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      type: "ValidationError",
      message: messages.join(", "),
    });
  }

  // Handle Mongoose Cast Error (invalid ObjectId)
  if (err.name === "CastError") {
    return res.status(400).json({
      type: "CastError",
      message: `Invalid ${err.kind}: ${err.value}`,
    });
  }

  // Handle Mongoose Duplicate Key Error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(409).json({
      type: "DuplicateError",
      message: `${field} already exists`,
    });
  }

  // Handle Mongoose Not Found (if using findByIdAndUpdate with runValidators)
  if (err.name === "NotFoundError" || err.statusCode === 404) {
    return res.status(404).json({
      type: "NotFoundError",
      message: "Resource not found",
    });
  }

  // Pass to next middleware if not a Mongoose error
  next(err);
};
