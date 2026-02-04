function processSalesData(data) {
  const lines = data.trim().split("\n");

  // Remove header row
  const rows = lines.slice(1);

  let totalSales = 0;

  const monthSales = {}; 
  const monthItemQty = {}; 
  const monthItemRevenue = {}; 

  const invalidRows = [];

  // Store item month wise revenue for growth calculation
  const itemMonthRevenue = {}; 

  rows.forEach((row, index) => {
    if (!row.trim()) return; 

    const parts = row.split(",");

    if (parts.length !== 5) {
      invalidRows.push({
        rowNumber: index + 2,
        issue: "Malformed row (wrong number of columns)",
        rowData: row,
      });
      return;
    }

    const date = parts[0];
    const sku = parts[1];
    const unitPrice = Number(parts[2]);
    const quantity = Number(parts[3]);
    const totalPrice = Number(parts[4]);

    const month = date.slice(0, 7);

    // VALIDATION
    let invalidReason = null;

    if (isNaN(Date.parse(date))) invalidReason = "Date is malformed";
    else if (quantity < 1) invalidReason = "Quantity is < 1";
    else if (unitPrice < 0) invalidReason = "Unit Price is < 0";
    else if (totalPrice < 0) invalidReason = "Total Price is < 0";
    else if (unitPrice * quantity !== totalPrice)
      invalidReason = "Unit Price * Quantity != Total Price";

    if (invalidReason) {
      invalidRows.push({
        rowNumber: index + 2,
        issue: invalidReason,
        rowData: row,
      });
      return;
    }

    // 1. Total sales
    totalSales += totalPrice;

    // 2. Month-wise sales
    monthSales[month] = (monthSales[month] || 0) + totalPrice;

    // 3. Month-wise item quantity
    if (!monthItemQty[month]) monthItemQty[month] = {};
    monthItemQty[month][sku] = (monthItemQty[month][sku] || 0) + quantity;

    // 4. Month-wise item revenue
    if (!monthItemRevenue[month]) monthItemRevenue[month] = {};
    monthItemRevenue[month][sku] =
      (monthItemRevenue[month][sku] || 0) + totalPrice;

    // 5. Growth calculation helper (per item month revenue)
    if (!itemMonthRevenue[sku]) itemMonthRevenue[sku] = {};
    itemMonthRevenue[sku][month] =
      (itemMonthRevenue[sku][month] || 0) + totalPrice;
  });

  // 3. Most popular item per month + min/max/avg orders
  const mostPopularItems = {};
  const popularItemStats = {};

  for (const month in monthItemQty) {
    let maxQty = 0;
    let popularItem = null;

    for (const item in monthItemQty[month]) {
      if (monthItemQty[month][item] > maxQty) {
        maxQty = monthItemQty[month][item];
        popularItem = item;
      }
    }

    mostPopularItems[month] = {
      item: popularItem,
      quantitySold: maxQty,
    };

    // min, max, avg for that month's popular item orders
    // (Here "orders" means number of rows/transactions for that item in that month)
    let orderCounts = [];

    rows.forEach((row) => {
      if (!row.trim()) return;
      const parts = row.split(",");
      if (parts.length !== 5) return;

      const date = parts[0];
      const sku = parts[1];
      const quantity = Number(parts[3]);

      const rowMonth = date.slice(0, 7);

      if (rowMonth === month && sku === popularItem && quantity >= 1) {
        orderCounts.push(quantity);
      }
    });

    if (orderCounts.length > 0) {
      let min = orderCounts[0];
      let max = orderCounts[0];
      let sum = 0;

      for (let i = 0; i < orderCounts.length; i++) {
        if (orderCounts[i] < min) min = orderCounts[i];
        if (orderCounts[i] > max) max = orderCounts[i];
        sum += orderCounts[i];
      }

      const avg = sum / orderCounts.length;

      popularItemStats[month] = {
        item: popularItem,
        minOrders: min,
        maxOrders: max,
        avgOrders: Number(avg.toFixed(2)),
      };
    } else {
      popularItemStats[month] = {
        item: popularItem,
        minOrders: 0,
        maxOrders: 0,
        avgOrders: 0,
      };
    }
  }

  // 4. Items generating most revenue per month
  const topRevenueItems = {};

  for (const month in monthItemRevenue) {
    let maxRevenue = 0;
    let topItem = null;

    for (const item in monthItemRevenue[month]) {
      if (monthItemRevenue[month][item] > maxRevenue) {
        maxRevenue = monthItemRevenue[month][item];
        topItem = item;
      }
    }

    topRevenueItems[month] = {
      item: topItem,
      revenue: maxRevenue,
    };
  }

  // 5. Month-to-month growth per item in percentage
  const growthReport = {};

  // Get all months sorted
  const allMonths = Object.keys(monthSales).sort();

  for (const item in itemMonthRevenue) {
    growthReport[item] = {};

    for (let i = 1; i < allMonths.length; i++) {
      const prevMonth = allMonths[i - 1];
      const currentMonth = allMonths[i];

      const prevRevenue = itemMonthRevenue[item][prevMonth] || 0;
      const currentRevenue = itemMonthRevenue[item][currentMonth] || 0;

      let growthPercent;

      if (prevRevenue === 0 && currentRevenue > 0) {
        growthPercent = 100;
      } else if (prevRevenue === 0 && currentRevenue === 0) {
        growthPercent = 0;
      } else {
        growthPercent = ((currentRevenue - prevRevenue) / prevRevenue) * 100;
      }

      growthReport[item][`${prevMonth} -> ${currentMonth}`] = Number(
        growthPercent.toFixed(2),
      );
    }
  }

  return {
    totalSales,
    monthSales,
    mostPopularItems,
    popularItemStats,
    topRevenueItems,
    growthReport,
    invalidRows,
  };
}

module.exports = processSalesData;
