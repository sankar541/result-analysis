const Marks = require("../models/Marks");
const Subject = require("../models/Subject");
const Feedback = require("../models/Feedback");
const catchAsync = require("../utils/catchAsync");
const appError = require("../utils/appError");

exports.getResultTable = catchAsync(async (req, res, next) => {
  const { branch, semester } = req.params;

  // 1️⃣ get subjects with teacher
  const subjects = await Subject.find({ branch, semester })
    .populate("teacher");

  if (!subjects.length) {
    return next(new appError("No subjects found", 404));
  }

  const tableData = [];

  for (const subject of subjects) {

    // 2️⃣ total students
    const totalStudents = await Marks.countDocuments({
      subject: subject._id
    });

    // 3️⃣ grade distribution
    const grades = await Marks.aggregate([
      { $match: { subject: subject._id } },
      {
        $group: {
          _id: "$grade",
          count: { $sum: 1 }
        }
      }
    ]);

    const gradeMap = {
      O: 0, E: 0, A: 0, B: 0, C: 0, D: 0, F: 0
    };

    grades.forEach(g => {
      gradeMap[g._id] = g.count;
    });

    // 4️⃣ feedback (using subject id)
    const feedback = await Feedback.findOne({
      subject: subject._id,
      branch
    });

    tableData.push({
      subject: subject.name,
      subjectCode: subject.code,
      faculty: subject.teacher.name,
      totalStudents,
      feedback: feedback ? feedback.feedbackPercentage : 0,
      ...gradeMap
    });
  }

  res.status(200).json({
    status: "success",
    results: tableData.length,
    data: tableData
  });
});