const salesData = require("../data/salesData");
const processSalesData = require("../services/SaleProcessor");

const getSalesReport = (req, res) => {
  try {
    const report = processSalesData(salesData);
    res.status(200).json(report);
  } catch (error) {
    res.status(500).json({
      message: "Error generating report",
      error: error.message,
    });
  }
};

module.exports = { getSalesReport };
