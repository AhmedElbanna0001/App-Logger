import mongoose from "mongoose";

const loggerSchema = new mongoose.Schema({
  application: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Application",
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  level: {
    type: String,
    enum: ["INFO", "WARN", "ERROR"],
    required: true,
  },
  count: {
    type: Number,
    default: 1,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Logger", loggerSchema);
