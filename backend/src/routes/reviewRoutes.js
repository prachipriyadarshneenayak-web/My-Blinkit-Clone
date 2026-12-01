const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const {
  addReview,
  getReviews,
  deleteReview,
} = require("../controllers/reviewController");

router.post("/", protect, addReview);

router.get("/", protect, admin, getReviews);

router.delete(
  "/:id",
  protect,
  admin,
  deleteReview
);

module.exports = router;