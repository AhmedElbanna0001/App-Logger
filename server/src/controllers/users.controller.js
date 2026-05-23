import { randomUUID } from "crypto";
import Developer from "../models/developer.model.js";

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

    res.status(201).json({
      message: "User registered successfully",
    });
  } catch (error) {
    next(error);
  }
};

const loginUserController = (req, res, next) => {};

const logoutUserController = (req, res, next) => {};

export { registerUserController, loginUserController, logoutUserController };
