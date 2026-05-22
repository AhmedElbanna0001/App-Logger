import mongoose from "mongoose";
import { config } from "./env.js";

export const connectDB = async () => {
  try {
    await mongoose.connect(config.dbUrl);
    console.log("Database connected successfully");
  } catch (error) {
    console.log("Database connection failed");
    console.error(error);
    process.exit();
  }
};
