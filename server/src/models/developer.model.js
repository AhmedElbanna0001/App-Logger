import mongoose from "mongoose";
import bcrypt from "bcrypt";

const developerSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    minlength: 5,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: function (value) {
        return /^\S+@\S+\.\S+$/.test(value);
      },
      message: "Please provide a valid email address",
    },
  },
  password: {
    type: String,
    required: true,
    validate: {
      validator: function (value) {
        return /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/.test(
          value,
        );
      },
      message:
        "Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, one digit, and one special character",
    },
  },
  apiKey: {
    type: String,
    required: true,
    unique: true,
  },
});

// Hash password before saving
developerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return;

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (err) {
    throw new Error("Failed to hash password", err.message);
  }
});

export default mongoose.model("Developer", developerSchema);
