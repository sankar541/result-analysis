const express = require("express");
const router = express.Router();

const { createStudents } = require("../controllers/student");
const { protect, restrictTo } = require("../middleware/jwt");

router.post("/", protect, restrictTo("admin"), createStudents);

module.exports = router;