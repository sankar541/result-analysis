const Subject=require("../models/Subject");
const catchAsync = require("../utils/catchAsync");
const appError =require("../utils/appError");

exports.createSubject = catchAsync(async (req, res, next) => {
  const { name, code, branch, semester, teacher } = req.body;

  if (!name || !code || !branch || !semester || !teacher) {
    return next(new appError("All fields including teacher are required", 400));
  }

  const existing = await Subject.findOne({ code });
  if (existing) {
    return next(new appError("Subject already exists", 400));
  }

  const subject = await Subject.create({
    name,
    code,
    branch,
    semester,
    teacher
  });

  res.status(201).json({
    status: "success",
    data: subject
  });
});

// Get all subjects
exports.getAllSubjects = catchAsync(async (req, res, next) => {
  const subjects = await Subject.find().populate("teacher", "name email");

  res.status(200).json({
    status: "success",
    results: subjects.length,
    data: subjects
  });
});