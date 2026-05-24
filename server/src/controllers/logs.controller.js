import Application from "../models/application.model.js";
import Log from "../models/log.model.js";

const getAllLogsController = async (req, res, next) => {
  try {
    const { appName } = req.params;
    const { page = 1, limit = 10, sort = "recent", level, search } = req.query;

    // Validate query parameters
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));

    if (sort && !["recent", "count"].includes(sort)) {
      const error = new Error(
        "Invalid sort parameter. Use 'recent' or 'count'",
      );
      error.statusCode = 400;
      error.name = "ValidationError";
      throw error;
    }

    if (level && !["INFO", "WARN", "ERROR"].includes(level)) {
      const error = new Error("Invalid level. Use 'INFO', 'WARN', or 'ERROR'");
      error.statusCode = 400;
      error.name = "ValidationError";
      throw error;
    }

    // Find application by name
    const application = await Application.findOne({ name: appName });

    if (!application) {
      const error = new Error("Application not found");
      error.statusCode = 404;
      error.name = "NotFoundError";
      throw error;
    }

    // Build filter
    const filter = { application: application._id };

    if (level) {
      filter.level = level;
    }

    if (search) {
      filter.message = { $regex: search, $options: "i" };
    }

    // Build sort object
    let sortObj = { updatedAt: -1 };
    if (sort === "count") {
      sortObj = { count: -1 };
    }

    // Get total count for pagination
    const totalItems = await Log.countDocuments(filter);
    const totalPages = Math.ceil(totalItems / limitNum);

    // Validate page number
    if (pageNum > totalPages && totalItems > 0) {
      const error = new Error("Page number exceeds total pages");
      error.statusCode = 400;
      error.name = "ValidationError";
      throw error;
    }

    // Calculate skip
    const skip = (pageNum - 1) * limitNum;

    // Fetch logs
    const logs = await Log.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .lean();

    return res.status(200).json({
      success: true,
      message: "Logs retrieved successfully",
      data: logs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalItems,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

const postLogController = (req, res, next) => {};

export { getAllLogsController, postLogController };
