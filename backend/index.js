const express = require("express");
const cors = require("cors");

const app = express();

const reportRoutes = require("./routes/ReportRoutes");


app.use(cors());

app.use(express.json());

app.use("/api", reportRoutes);



const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


//http://localhost:5000/api/reports
