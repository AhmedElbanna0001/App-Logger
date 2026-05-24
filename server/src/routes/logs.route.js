import express from "express";
import {
  getAllLogsController,
  postLogController,
} from "../controllers/logs.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

//Protected routes
router.use(authenticate);

//Get all logs of an application
router.get("/:appName", getAllLogsController);
//Post a log to an application
router.post("/:appName", postLogController);

export default router;
