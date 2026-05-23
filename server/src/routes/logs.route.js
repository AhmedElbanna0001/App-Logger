import express from "express";
import {
  getAllLogsController,
  postLogController,
} from "../controllers/logs.controller.js";

const router = express.Router();

//Get all logs of an application
router.get("/", getAllLogsController);
//Post a log to an application
router.post("/", postLogController);

export default router;
