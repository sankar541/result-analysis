require("dotenv").config();
const connectDB = require("./config/db");

const User = require("./models/User");
const Subject = require("./models/Subject");
const Student = require("./models/Student");
const Marks = require("./models/Marks");
const Feedback = require("./models/feedback");

async function seed() {
  await connectDB();

  try {
    // 🔥 CLEAN DB
    await User.deleteMany({ role: "teacher" });
    await Subject.deleteMany();
    await Student.deleteMany();
    await Marks.deleteMany();
    await Feedback.deleteMany();

    // ===============================
    // 1️⃣ TEACHERS
    // ===============================
    const teachers = await User.insertMany([
      { name: "Dr. Satyabrata Panda", email: "t1@college.com", password: "123456", role: "teacher" },
      { name: "Prof. Suchismita Rout", email: "t2@college.com", password: "123456", role: "teacher" },
      { name: "Dr. Biswaranjan Sahoo", email: "t3@college.com", password: "123456", role: "teacher" },
      { name: "Prof. Smruti Ranjan Das", email: "t4@college.com", password: "123456", role: "teacher" },
      { name: "Dr. Subhashree Mishra", email: "t5@college.com", password: "123456", role: "teacher" },
      { name: "Prof. Pradeep Kumar Nayak", email: "t6@college.com", password: "123456", role: "teacher" }
    ]);

    console.log("✅ Teachers Inserted");

    const [t1, t2, t3, t4, t5, t6] = teachers.map(t => t._id);

    // ===============================
    // 2️⃣ SUBJECTS
    // ===============================
    const subjects = [
      // CSE
      { name: "Data and Visual Analytics", code: "DVA501-CSE", branch: "CSE", semester: 5, teacher: t1 },
      { name: "Software Engineering", code: "SE502-CSE", branch: "CSE", semester: 5, teacher: t2 },
      { name: "Theory of Computation", code: "TC503-CSE", branch: "CSE", semester: 5, teacher: t3 },
      { name: "Machine Learning", code: "ML504-CSE", branch: "CSE", semester: 5, teacher: t4 },
      { name: "Business Management", code: "BM505-CSE", branch: "CSE", semester: 5, teacher: t5 },
      { name: "Environmental Engineering", code: "EE506-CSE", branch: "CSE", semester: 5, teacher: t6 },

      // IT
      { name: "Data and Visual Analytics", code: "DVA501-IT", branch: "IT", semester: 5, teacher: t1 },
      { name: "Software Engineering", code: "SE502-IT", branch: "IT", semester: 5, teacher: t2 },
      { name: "Theory of Computation", code: "TC503-IT", branch: "IT", semester: 5, teacher: t3 },
      { name: "Machine Learning", code: "ML504-IT", branch: "IT", semester: 5, teacher: t4 },
      { name: "Business Management", code: "BM505-IT", branch: "IT", semester: 5, teacher: t5 },
      { name: "Environmental Engineering", code: "EE506-IT", branch: "IT", semester: 5, teacher: t6 },

      // AIML
      { name: "Data and Visual Analytics", code: "DVA501-AIML", branch: "CSE-AIML", semester: 5, teacher: t1 },
      { name: "Software Engineering", code: "SE502-AIML", branch: "CSE-AIML", semester: 5, teacher: t2 },
      { name: "Theory of Computation", code: "TC503-AIML", branch: "CSE-AIML", semester: 5, teacher: t3 },
      { name: "Machine Learning", code: "ML504-AIML", branch: "CSE-AIML", semester: 5, teacher: t4 },
      { name: "Business Management", code: "BM505-AIML", branch: "CSE-AIML", semester: 5, teacher: t5 },
      { name: "Environmental Engineering", code: "EE506-AIML", branch: "CSE-AIML", semester: 5, teacher: t6 }
    ];

    const createdSubjects = await Subject.insertMany(subjects);
    console.log("✅ Subjects Inserted");

    // ===============================
    // 3️⃣ STUDENTS (135)
    // ===============================
    const branches = ["CSE", "IT", "CSE-AIML"];
    const studentsData = [];

    branches.forEach(branch => {
      for (let i = 1; i <= 45; i++) {
        studentsData.push({
          name: `${branch} Student ${i}`,
          registrationNumber: `${branch}2021${100 + i}`,
          branch,
          semester: 5,
          subjects: []
        });
      }
    });

    const createdStudents = await Student.insertMany(studentsData);
    console.log("✅ Students Inserted");

    // ===============================
    // 4️⃣ ASSIGN SUBJECTS
    // ===============================
    for (let student of createdStudents) {
      const sub = createdSubjects.filter(s => s.branch === student.branch);
      student.subjects = sub.map(s => s._id);
      await student.save();
    }

    console.log("✅ Subjects Assigned");

    // ===============================
    // 5️⃣ MARKS
    // ===============================
    function getGrade(m) {
      if (m >= 90) return "O";
      if (m >= 80) return "E";
      if (m >= 70) return "A";
      if (m >= 60) return "B";
      if (m >= 50) return "C";
      if (m >= 40) return "D";
      return "F";
    }

    const marksData = [];

    for (let student of createdStudents) {
      const sub = createdSubjects.filter(s => s.branch === student.branch);

      for (let subject of sub) {
        const m = Math.floor(Math.random() * 101);

        marksData.push({
          student: student._id,
          studentname: student.name,
          registrationNumber: student.registrationNumber,
          subject: subject._id,
          marks: m,
          grade: getGrade(m)
        });
      }
    }

    await Marks.insertMany(marksData);
    console.log("✅ Marks Inserted");

    // ===============================
    // 6️⃣ FEEDBACK
    // ===============================
    const populated = await Subject.find().populate("teacher");

    const feedbackData = populated.map(sub => ({
      facultyName: sub.teacher.name,
      subject: sub._id,
      branch: sub.branch,
      feedbackPercentage: Math.floor(Math.random() * 41) + 60
    }));

    await Feedback.insertMany(feedbackData);
    console.log("✅ Feedback Inserted");

    // ===============================
    // FINAL CHECK
    // ===============================
    const result = await Student.find()
      .populate("subjects")
      .limit(2);

    console.log("📊 Sample Student Data:");
    console.log(result);

    process.exit();

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();