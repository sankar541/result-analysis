const Student = require("../models/Student");
const Subject = require("../models/Subject");
const catchAsync = require("../utils/catchAsync");
const appError = require("../utils/appError");



exports.createStudents = catchAsync(async (req, res, next) => {

  const { branch, semester, students } = req.body;

  if (!branch || !semester || !students || !students.length) {
    return next(new appError("Branch, semester and students are required", 400));
  }

  // 🔥 find subjects for branch + semester
  const subjects = await Subject.find({ branch, semester });

  if (!subjects.length) {
    return next(new appError("No subjects found for this branch & semester", 404));
  }

  const subjectIds = subjects.map(sub => sub._id);

  const createdStudents = [];

  for (const student of students) {

    const { name, registrationNumber } = student;

    if (!name || !registrationNumber) continue;

   
    const existing = await Student.findOne({ registrationNumber });

    if (existing) continue;

    const newStudent = await Student.create({
      name,
      registrationNumber,
      branch,
      semester,
      subjects: subjectIds
    });

    createdStudents.push(newStudent);
  }

  res.status(201).json({
    status: "success",
    message: "Students added successfully",
    count: createdStudents.length,
    data: createdStudents
  });

});