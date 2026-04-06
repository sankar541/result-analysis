const Marks = require("../models/Marks");
const Subject = require("../models/Subject");
const Student = require("../models/Student");
const catchAsync = require("../utils/catchAsync");
const appError = require("../utils/appError");
const gradeCalculator = require("../utils/gradeCalculator");


// ================= GET STUDENTS FOR SUBJECT =================
// Teacher selects subject → gets all students
exports.getStudentsBySubject = catchAsync(async (req, res, next) => {

  const { subjectCode } = req.params;

  const subject = await Subject.findOne({ code: subjectCode });

  if (!subject) {
    return next(new appError("Subject not found", 404));
  }

  // 🔥 check teacher is assigned
  if (subject.teacher.toString() !== req.user._id.toString()) {
    return next(new appError("Not allowed to access this subject", 403));
  }

  // 🔥 find students having this subject
  const students = await Student.find({
    subjects: subject._id
  });

  res.status(200).json({
    status: "success",
    results: students.length,
    data: students
  });

});


// ================= CREATE MARKS =================
exports.createMarks = catchAsync(async (req, res, next) => {

  const { registrationNumber, subjectCode, marks } = req.body;

  if (!registrationNumber || !subjectCode || marks === undefined) {
    return next(new appError("All fields are required", 400));
  }

  // 1️⃣ find subject
  const subject = await Subject.findOne({ code: subjectCode });

  if (!subject) {
    return next(new appError("Subject not found", 404));
  }

if (!subject.teacher || subject.teacher.toString() !== req.user._id.toString()) {
  return next(new appError("Not allowed", 403));
}

  // 3️⃣ find student
  const student = await Student.findOne({ registrationNumber });

  if (!student) {
    return next(new appError("Student not found", 404));
  }

  // 4️⃣ check student belongs to subject
  if (!student.subjects.includes(subject._id)) {
    return next(new appError("Student not enrolled in this subject", 400));
  }

  // 5️⃣ prevent duplicate marks
  const existing = await Marks.findOne({
    student: student._id,
    subject: subject._id
  });

  if (existing) {
    return next(new appError("Marks already exist", 400));
  }

  // 6️⃣ validate marks
  if (marks < 0 || marks > 100) {
    return next(new appError("Marks must be between 0 and 100", 400));
  }

  // 7️⃣ calculate grade
  const grade = gradeCalculator(marks);

  // 8️⃣ save marks
  const newMarks = await Marks.create({
    student: student._id,
    studentname: student.name,
    registrationNumber,
    subject: subject._id,
    marks,
    grade
  });

  res.status(201).json({
    status: "success",
    data: newMarks
  });

});


// ================= GET ALL MARKS =================
exports.getAllMarks = catchAsync(async (req, res) => {

  const marks = await Marks.find().populate("subject student");

  res.status(200).json({
    status: "success",
    results: marks.length,
    data: marks
  });

});


// ================= DELETE MARK =================
exports.deleteMarks = catchAsync(async (req, res, next) => {

  const marks = await Marks.findByIdAndDelete(req.params.id);

  if (!marks) {
    return next(new appError("Marks not found", 404));
  }

  res.status(200).json({
    status: "success",
    message: "Marks deleted"
  });

});