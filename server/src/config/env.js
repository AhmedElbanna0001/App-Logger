import "dotenv/config";

export const config = {
  port: Number(process.env.PORT) || 3000,
  dbUrl: process.env.MONGO_CONNECTION_STRING,
  jwtSecret: process.env.JWT_SECRET,
};
