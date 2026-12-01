const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Review = require("../models/Review");

const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();

    const pendingOrders = await Order.countDocuments({
      status: "Pending",
    });

    const deliveredOrders = await Order.countDocuments({
      status: "Delivered",
    });

    const cancelledOrders = await Order.countDocuments({
      status: "Cancelled",
    });

    const paidOrders = await Order.find({
      isPaid: true,
    });

    const revenue = paidOrders.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );

    const reviews = await Review.find();

    const averageRating =
      reviews.length > 0
        ? (
            reviews.reduce(
              (sum, review) => sum + review.rating,
              0
            ) / reviews.length
          ).toFixed(1)
        : 0;

    res.json({
      users: totalUsers,
      products: totalProducts,
      orders: totalOrders,
      revenue,

      pendingOrders,
      deliveredOrders,
      cancelledOrders,

      averageRating,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getSalesReport = async (req, res) => {
  try {
    const filter = req.query.filter || "month";

    let startDate = new Date();

    if (filter === "today") {
      startDate.setHours(0, 0, 0, 0);
    } else if (filter === "week") {
      startDate.setDate(startDate.getDate() - 7);
    } else if (filter === "month") {
      startDate = new Date(
        startDate.getFullYear(),
        startDate.getMonth(),
        1
      );
    } else if (filter === "year") {
      startDate = new Date(
        startDate.getFullYear(),
        0,
        1
      );
    }

    const orders = await Order.find({
      createdAt: {
        $gte: startDate,
      },
    });

    const totalRevenue = orders.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );

    const totalOrders = orders.length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todaySales = orders
      .filter(
        (order) =>
          new Date(order.createdAt) >= today
      )
      .reduce(
        (sum, order) =>
          sum + order.totalAmount,
        0
      );

    const monthlyData = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: startDate,
          },
        },
      },
      {
        $group: {
          _id: {
            month: {
              $month: "$createdAt",
            },
          },
          revenue: {
            $sum: "$totalAmount",
          },
        },
      },
      {
        $sort: {
          "_id.month": 1,
        },
      },
    ]);

    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const monthlySales = months.map(
      (month, index) => {
        const found = monthlyData.find(
          (item) =>
            item._id.month === index + 1
        );

        return {
          month,
          revenue: found
            ? found.revenue
            : 0,
        };
      }
    );

    res.json({
      totalRevenue,
      totalOrders,
      todaySales,
      monthlySales,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getNotifications = async (req, res) => {
  try {
    const notifications = [];

    // Latest User
    const latestUser = await User.findOne().sort({
      createdAt: -1,
    });

    if (latestUser) {
      notifications.push({
        message: `👤 New User Registered: ${latestUser.name}`,
      });
    }

    // Latest Order
    const latestOrder = await Order.findOne().sort({
      createdAt: -1,
    });

    if (latestOrder) {
      notifications.push({
        message: `🛒 New Order Received ₹${latestOrder.totalAmount}`,
      });
    }

    // Low Stock Products
    const lowStockProducts = await Product.find({
      stock: { $lte: 5 },
    });

    lowStockProducts.forEach((product) => {
      notifications.push({
        message: `⚠ ${product.name} is Low Stock`,
      });
    });

    res.json(notifications);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getDashboardStats,
  getSalesReport,
  getNotifications,
};