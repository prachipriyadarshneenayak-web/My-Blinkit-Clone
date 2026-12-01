const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

// Dashboard Controller
const {
  getDashboardStats,
  getSalesReport,
  getNotifications,
} = require("../controllers/dashboardController");

// Order Controller
const {
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");

// Dashboard
router.get(
  "/dashboard",
  protect,
  admin,
  getDashboardStats
);

// Sales Report
router.get(
  "/sales-report",
  protect,
  admin,
  getSalesReport
);

// All Orders
router.get(
  "/orders",
  protect,
  admin,
  getAllOrders
);

// Update Order Status
router.put(
  "/orders/:id",
  protect,
  admin,
  updateOrderStatus
);

router.get(
  "/notifications",
  protect,
  admin,
  getNotifications
);

console.log({
  protect: typeof protect,
  admin: typeof admin,
  getDashboardStats: typeof getDashboardStats,
  getSalesReport: typeof getSalesReport,
  getNotifications: typeof getNotifications,
  getAllOrders: typeof getAllOrders,
  updateOrderStatus: typeof updateOrderStatus,
});

module.exports = router;