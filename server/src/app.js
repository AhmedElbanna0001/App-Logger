import express from "express";
import cors from "cors";
import { errorHandler } from "./middleware/error.middleware.js";
import e from "express";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/users", (req, res) => {
  res.send("API Running");
});
app.use("/api/applications", (req, res) => {
  res.send("API Running");
});
app.use(errorHandler);

export default app;
