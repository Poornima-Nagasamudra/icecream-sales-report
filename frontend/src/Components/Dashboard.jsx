import React, { useEffect, useState } from "react";
import { fetchSalesReport } from "../Services/Api";

const Dashboard = () => {
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSalesReport()
      .then((data) => setReport(data))
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return <p style={{ color: "red" }}>Error: {error}</p>;
  }

  if (!report) {
    return <p>Loading reports...</p>;
  }

  return (
    <div>
      <h2> Total Sales</h2>
      <p>
        <b>Total Sales:</b> ₹{report.totalSales}
      </p>

      <hr />

      <h2> Month-wise Sales</h2>
      <pre>{JSON.stringify(report.monthSales, null, 2)}</pre>

      <hr />

      <h2> Most Popular Item Each Month</h2>
      <pre>{JSON.stringify(report.mostPopularItems, null, 2)}</pre>

      <hr />

      <h2> Popular Item Min / Max / Avg Orders</h2>
      <pre>{JSON.stringify(report.popularItemStats, null, 2)}</pre>

      <hr />

      <h2> Highest Revenue Items Each Month</h2>
      <pre>{JSON.stringify(report.topRevenueItems, null, 2)}</pre>

      <hr />

      <h2> Month-to-Month Growth Per Item (%)</h2>
      <pre>{JSON.stringify(report.growthReport, null, 2)}</pre>

      <hr />

      <h2> Invalid Rows Detected</h2>
      {report.invalidRows.length === 0 ? (
        <p>No invalid rows found.</p>
      ) : (
        <pre>{JSON.stringify(report.invalidRows, null, 2)}</pre>
      )}
    </div>
  );
};

export default Dashboard;
