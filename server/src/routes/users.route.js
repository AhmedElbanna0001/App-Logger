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

//Logout a user
router.post("/logout", authenticate, logoutUserController);
//Get current user
router.get("/me", authenticate, getCurrentUserController);

export default router;
