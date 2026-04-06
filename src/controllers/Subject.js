const Subject=require("../models/Subject");
const catchAsync = require("../utils/catchAsync");
const appError =require("../utils/appError");

exports.createSubject = catchAsync(async (req, res, next) => {
  const { name, code, branch, semester } = req.body;

  if (!name || !code || !branch || !semester) {
    return next(new appError("All fields are required", 400));
  }

  const existing = await Subject.findOne({ code });
  if (existing) {
    return next(new appError("Subject already exists", 400));
  }

  const subject = await Subject.create({
    name,
    code,
    branch,
    semester
  });

  res.status(201).json({
    status: "success",
    data: subject
  });
});


// Get all subjects
exports.getAllSubjects = catchAsync(async (req, res) => {
  const subjects = await Subject.find();

  res.status(200).json({
    status: "success",
    results: subjects.length,
    data: subjects
  });
});