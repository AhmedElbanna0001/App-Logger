export const errorHandler = (err, req, res, next) => {
  return res.status(500).json({
    type: "InternalServerError",
    message: "Something went wrong",
  });
};
