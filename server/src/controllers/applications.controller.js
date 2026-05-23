import Application from "../models/application.model.js";

const getAllApplicationsController = async (req, res, next) => {
  try {
    const { userId } = req;

    const applications = await Application.find({ developer: userId }).select(
      "-_id",
    );

    return res.status(200).json({
      success: true,
      message: "Applications retrieved successfully",
      data: applications,
    });
  } catch (err) {
    next(err);
  }
};

const getApplicationByNameController = async (req, res, next) => {
  try {
    const { name } = req.params;

    const application = await Application.findOne({ name }).select("-_id");

    if (!application) {
      const error = new Error("Application not found");
      error.statusCode = 404;
      error.name = "NotFoundError";
      throw error;
    }

    return res.status(200).json({
      success: true,
      message: "Application retrieved successfully",
      data: application,
    });
  } catch (err) {
    next(err);
  }
};

const createApplicationController = async (req, res, next) => {
  try {
    const { userId } = req;
    const { name } = req.body;

    const newApplication = new Application({
      name,
      developer: userId,
    });

    await newApplication.save();

    return res.status(201).json({
      success: true,
      message: "Application created successfully",
      data: newApplication,
    });
  } catch (err) {
    next(err);
  }
};

const deleteApplicationController = async (req, res, next) => {
  try {
    const { name } = req.params;

    const deletedApplication = await Application.findOneAndDelete({ name });

    if (!deletedApplication) {
      const error = new Error("Application not found");
      error.statusCode = 404;
      error.name = "NotFoundError";
      throw error;
    }

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};

export {
  getAllApplicationsController,
  getApplicationByNameController,
  createApplicationController,
  deleteApplicationController,
};
