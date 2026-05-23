import express from "express";
import cors from "cors";
import { errorHandler } from "./middleware/error.middleware.js";
import usersRoute from "./routes/users.route.js";
import applicationsRoute from "./routes/applications.route.js";
import logsRoute from "./routes/logs.route.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/users", usersRoute);
app.use("/api/applications", applicationsRoute);
app.use("/api/applications/:name/logs", logsRoute);
app.use(errorHandler);

export default app;
