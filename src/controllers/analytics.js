const mongoose = require("mongoose");
const Marks = require("../models/Marks");
const Subject = require("../models/Subject");
const catchAsync = require("../utils/catchAsync");
const appError = require("../utils/appError");

exports.getBranchAnalytics = catchAsync(async (req, res, next) => {

  const { branch, semester } = req.params;

  // get subjects for branch + semester
  const subjects = await Subject.find({ branch, semester });

  if (!subjects.length) {
    return next(new appError("No subjects found for this branch & semester", 404));
  }

  const analytics = [];

  for (const subject of subjects) {

    const grades = await Marks.aggregate([
      {
        $match: { subject: subject._id }
      },
      {
        $group: {
          _id: "$grade",
          count: { $sum: 1 }
        }
      }
    ]);

    const gradeMap = {
      O: 0,
      E: 0,
      A: 0,
      B: 0,
      C: 0,
      D: 0,
      F: 0
    };

    grades.forEach(g => {
      gradeMap[g._id] = g.count;
    });

    analytics.push({
      subject: subject.name,
      semester,
      ...gradeMap
    });
  }

  res.status(200).json({
    status: "success",
    results: analytics.length,
    data: analytics
  });

});