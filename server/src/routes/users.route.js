import express from "express";
import {
  registerUserController,
  loginUserController,
  logoutUserController,
  getCurrentUserController,
} from "../controllers/users.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

//Register a new user
router.post("/register", registerUserController);
//Login a user
router.post("/login", loginUserController);

//Protected routes
router.use(authenticate);
//Logout a user
router.post("/logout", logoutUserController);
//Get current user
router.get("/me", getCurrentUserController);

export default router;
