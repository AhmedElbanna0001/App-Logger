import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logsDir = path.join(__dirname, "../../logs");
const errorLogPath = path.join(logsDir, "errors.log");

// Ensure logs directory exists
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

export const errorLogger = (err, req, res, next) => {
  // Clear and log the error to file
  const timestamp = new Date().toISOString();
  const errorMessage = `[${timestamp}] ${err.stack || err.message || JSON.stringify(err)}\n`;

  fs.writeFileSync(errorLogPath, errorMessage, { flag: "w" });

  // Pass error to next middleware
  next(err);
};
