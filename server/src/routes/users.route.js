import express from "express";
import {
  regiterUserController,
  loginUserController,
  logoutUserController,
} from "../controllers/users.controller.js";

const router = express.Router();

//Register a new user
router.post("/register", regiterUserController);
//Login a user
router.post("/login", loginUserController);
//Logout a user
router.post("/logout", logoutUserController);

export default router;
