const express = require("express");
const router = express.Router();

const { getBranchAnalytics } = require("../controllers/analyticsController");

router.get("/branch/:branch", getBranchAnalytics);

module.exports = router;