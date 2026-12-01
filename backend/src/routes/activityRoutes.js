const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const {
 getActivities
}=require("../controllers/activityController");


router.get(
 "/",
 protect,
 admin,
 getActivities
);


module.exports=router;