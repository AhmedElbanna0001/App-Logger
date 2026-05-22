import express from "express";

const router = express.Router();

//Get all applications
router.get("/", () => {});
//Get an application by name
router.get("/:name", () => {});
//Create an application
router.post("/", () => {});
//Delete an application
router.delete("/:name", () => {});

//Get all logs of an application
router.get("/:name/logs", () => {});
//Post a log to an application
router.post("/:name/logs", () => {});

export default router;
