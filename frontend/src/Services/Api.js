export const fetchSalesReport = async () => {
  const response = await fetch("http://localhost:5000/api/reports");

  if (!response.ok) {
    throw new Error("Failed to fetch sales report");
  }

  return response.json();
};
