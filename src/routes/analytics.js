const express = require("express");
const router = express.Router();

const { getBranchAnalytics } = require("../controllers/analytics");

router.get("/branch/:branch/semester/:semester", getBranchAnalytics);

module.exports = router;