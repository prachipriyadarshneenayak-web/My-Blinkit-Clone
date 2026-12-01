const express = require("express");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const {
  getDashboardStats,
  getAnalytics,     
} = require("../controllers/dashboardController");

const router = express.Router();

router.get("/", protect, admin, getDashboardStats);

router.get(
   "/analytics",
   protect,
   admin,
   getAnalytics
);
module.exports = router;