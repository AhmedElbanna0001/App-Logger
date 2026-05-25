import express from "express";
import {
  getAllApplicationsController,
  getApplicationByNameController,
  createApplicationController,
  deleteApplicationController,
} from "../controllers/applications.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();
//Get all applications
router.get("/", authenticate, getAllApplicationsController);
//Get an application by name
router.get("/:name", authenticate, getApplicationByNameController);
//Create an application
router.post("/", authenticate, createApplicationController);
//Delete an application
router.delete("/:name", authenticate, deleteApplicationController);

export default router;
