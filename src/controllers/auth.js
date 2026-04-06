const User = require("../models/User");
const bcrypt = require("bcryptjs");
const catchAsync = require("../utils/catchAsync");
const appError = require("../utils/appError");
const  generateToken  = require("../utils/generateToken");

// ================= SIGNUP =================
exports.signup = catchAsync(async (req, res, next) => {
  const { name, email, password, role } = req.body;


  if (!name || !email || !password) {
    return next(new appError("All fields are required", 400));
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new appError("User already exists", 400));
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role || "student", // default role
  });

  const token = generateToken(user);

  res.cookie("jwt", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 14 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.status(201).json({
    status: "success",
    token,
    user,
  });
});

// ================= LOGIN =================
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new appError("Please provide email and password", 400));
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return next(new appError("Invalid email or password", 401));
  }

  
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return next(new appError("Invalid email or password", 401));
  }

  const token = generateToken(user);

  res.cookie("jwt", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 14 * 24 * 60 * 60 * 1000,
  });

  res.status(200).json({
    status: "success",
    token,
    user,
  });
});

// ================= LOGOUT =================
exports.logout = (req, res) => {
  res.clearCookie("jwt", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });

  res.status(200).json({
    status: "success",
    message: "Logged out successfully",
  });
};