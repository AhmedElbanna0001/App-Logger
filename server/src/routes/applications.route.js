import express from "express";
import {
  getAllApplicationsController,
  getApplicationByNameController,
  createApplicationController,
  deleteApplicationController,
} from "../controllers/applications.controller.js";

import {
  getAllLogsController,
  postLogController,
} from "../controllers/logs.controller.js";
import { get } from "mongoose";

const router = express.Router();

//Get all applications
router.get("/", getAllApplicationsController);
//Get an application by name
router.get("/:name", getApplicationByNameController);
//Create an application
router.post("/", createApplicationController);
//Delete an application
router.delete("/:name", deleteApplicationController);

//Get all logs of an application
router.get("/:name/logs", getAllLogsController);
//Post a log to an application
router.post("/:name/logs", postLogController);

export default router;
