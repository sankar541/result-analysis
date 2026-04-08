const express = require("express");
const router = express.Router();

const { getResultTable } = require("../controllers/table");

router.get("/table/:branch/:semester", getResultTable);

module.exports = router;