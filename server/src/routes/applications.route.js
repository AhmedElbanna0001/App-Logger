import express from "express";
import {
  getAllApplicationsController,
  getApplicationByNameController,
  createApplicationController,
  deleteApplicationController,
} from "../controllers/applications.controller.js";

const router = express.Router();

//Get all applications
router.get("/", getAllApplicationsController);
//Get an application by name
router.get("/:name", getApplicationByNameController);
//Create an application
router.post("/", createApplicationController);
//Delete an application
router.delete("/:name", deleteApplicationController);

export default router;
