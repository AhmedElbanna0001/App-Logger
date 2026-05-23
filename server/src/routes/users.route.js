import express from "express";
import {
  registerUserController,
  loginUserController,
  logoutUserController,
} from "../controllers/users.controller.js";

const router = express.Router();

//Register a new user
router.post("/register", registerUserController);
//Login a user
router.post("/login", loginUserController);
//Logout a user
router.post("/logout", logoutUserController);

export default router;
