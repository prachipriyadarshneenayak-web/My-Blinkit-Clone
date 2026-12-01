const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  getAllUsers,
  deleteUser,
  makeAdmin,
  updateAvatar,
  toggleBlockUser,
} = require("../controllers/userController");

// Get All Users
router.get(
  "/all",
  protect,
  admin,
  getAllUsers
);

// Delete User
router.delete(
  "/:id",
  protect,
  admin,
  deleteUser
);

// Promote User
router.put(
  "/:id/admin",
  protect,
  admin,
  makeAdmin
);

router.put(
  "/avatar",
  protect,
  upload.single("image"),
  updateAvatar
);

router.put(
  "/:id/block",
  protect,
  admin,
  toggleBlockUser
);

module.exports = router;