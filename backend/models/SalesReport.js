const mongoose = require("mongoose");

const salesReportSchema = new mongoose.Schema(
  {
    totalSales: Number,
    monthSales: Object,
    mostPopularItems: Object,
    popularItemStats: Object,
    topRevenueItems: Object,
    growthReport: Object,
    invalidRows: Array,
  },
  { timestamps: true },
);

module.exports = mongoose.model("SalesReport", salesReportSchema);
