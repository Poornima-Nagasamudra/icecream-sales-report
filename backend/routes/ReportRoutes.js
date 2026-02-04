const express = require("express");
const router = express.Router();
const { getSalesReport } = require("../controllers/ReportController");

router.get("/reports", getSalesReport);

module.exports = router;
