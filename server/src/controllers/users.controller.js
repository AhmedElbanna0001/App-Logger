import { randomUUID } from "crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import Developer from "../models/developer.model.js";
import { config } from "../config/env.js";

// Register a new user
const registerUserController = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    // Generate UUID for apiKey
    const apiKey = randomUUID();

    // Create new developer
    const newDeveloper = new Developer({
      username,
      email,
      password,
      apiKey,
    });

    await newDeveloper.save();

    // Generate JWT token with 1 day expiry
    const token = jwt.sign({ userId: newDeveloper._id }, config.jwtSecret, {
      expiresIn: "1d",
    });

    // Set token to httpOnly cookie with 1 day expiry
    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
      sameSite: "none",
      secure: true,
    });

    res.status(201).json({
      message: "User registered successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Login user
const loginUserController = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check if email exists
    const developer = await Developer.findOne({ email });
    if (!developer) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      error.name = "Login Error";

      throw error;
    }

    // Compare password with bcrypt
    const isPasswordValid = await bcrypt.compare(password, developer.password);
    if (!isPasswordValid) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      error.name = "Login Error";
      throw error;
    }

    // Generate JWT token
    const token = jwt.sign({ userId: developer._id }, config.jwtSecret, {
      expiresIn: "1d",
    });
    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
      sameSite: "none",
      secure: true,
    });
    res.status(200).json({
      message: "Login successful",
    });
  } catch (error) {
    next(error);
  }
};

// Logout user
const logoutUserController = async (req, res, next) => {
  try {
    res.clearCookie("token");
    res.status(200).json({
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
};

// Get current user
const getCurrentUserController = async (req, res, next) => {
  try {
    const { userId } = req;

    const developer = await Developer.findById(userId);

    if (!developer) {
      const error = new Error("User not found");
      error.statusCode = 404;
      error.name = "Not Found Error";
      throw error;
    }

    res.status(200).json({
      message: "User retrieved successfully",
      user: {
        username: developer.username,
        email: developer.email,
        apiKey: developer.apiKey,
      },
    });
  } catch (error) {
    next(error);
  }
};

export {
  registerUserController,
  getCurrentUserController,
  loginUserController,
  logoutUserController,
};
