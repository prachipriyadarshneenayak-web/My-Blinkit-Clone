const mongoose = require("mongoose");
const Product = require("../models/Product");
const Order = require("../models/Order");
const User = require("../models/User");

const Review = require("../models/Review");

const getDashboardStats = async (req, res) => {

  try {
    const products = await Product.countDocuments();
    const orders = await Order.countDocuments();
    const users = await User.countDocuments();

    // Average Rating
    const ratingData = await Review.aggregate([
      {
        $group: {
          _id: null,
          averageRating: {
            $avg: "$rating",
          },
          totalReviews: {
            $sum: 1,
          },
        },
      },
    ]);


    const averageRating =
      ratingData.length > 0
        ? Number(ratingData[0].averageRating.toFixed(1))
        : 0;


    const totalReviews =
      ratingData.length > 0
        ? ratingData[0].totalReviews
        : 0;

    const lastAdmin = await User.findOne({
      role: "admin",
    })
    .sort({ lastLogin: -1 })
    .select("name lastLogin");

    console.log("Last Admin =>", lastAdmin);

    const orderData = await Order.find();

    console.log("Total Products:", products);

    // Revenue
    const revenue = orderData.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );

    // Today's Sales
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayOrders = orderData.filter(
      (order) => new Date(order.createdAt) >= today
    );

    const todaySales = todayOrders.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );

    // Weekly Sales
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);

    const weeklySales = orderData
      .filter(order => new Date(order.createdAt) >= weekStart)
      .reduce((sum, order) => sum + order.totalAmount, 0);

    // Monthly Sales
    const monthStart = new Date();
    monthStart.setDate(1);

    const monthlySales = orderData
      .filter(order => new Date(order.createdAt) >= monthStart)
      .reduce((sum, order) => sum + order.totalAmount, 0);

    // Average Order
    const averageOrder =
      orders > 0 ? Math.round(revenue / orders) : 0;

    // Highest Order
    const highestOrder =
      orderData.length > 0
        ? Math.max(...orderData.map((o) => o.totalAmount))
        : 0;

    // Order Status Counts
    const pendingOrders = await Order.countDocuments({
      status: "Pending",
    });

    const deliveredOrders = await Order.countDocuments({
      status: "Delivered",
    });

    const cancelledOrders = await Order.countDocuments({
      status: "Cancelled",
    });

    // Monthly Revenue Chart
    const monthlyRevenue = await Order.aggregate([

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

    console.log(monthlyRevenue);

    const ordersByMonth = await Order.aggregate([
      {
        $group:{
          _id:{
            month:{
              $month:"$createdAt"
            }
          },
          orders:{
            $sum:1
          }
        }
      },
      {
        $sort:{
          "_id.month":1
        }
      }
    ]);

    const usersGrowth = await User.aggregate([
      {
        $group:{
          _id:{
            month:{
              $month:"$createdAt"
            }
          },
          users:{
            $sum:1
          }
        }
      },
      {
        $sort:{
          "_id.month":1
        }
      }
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

    const revenueChart = months.map((month, index) => {
      const found = monthlyRevenue.find(
        (item) => item._id.month === index + 1
      );

      return {
        month,
        revenue: found ? found.revenue : 0,
      };
    });

    const ordersChart = months.map((month, index) => {
      const found = ordersByMonth.find(
        (item) => item._id.month === index + 1
      );

      return {
        month,
        orders: found ? found.orders : 0,
      };
    });

    const usersChart = months.map((month, index) => {
      const found = usersGrowth.find(
        (item) => item._id.month === index + 1
      );

      return {
        month,
        users: found ? found.users : 0,
      };
    });

    // Top Selling Products
    const topProducts = await Order.aggregate([
      {
        $unwind: "$products",
      },
      {
        $group: {
          _id: "$products.product",
          totalSold: {
            $sum: "$products.quantity",
          },
        },
      },
      {
        $sort: {
          totalSold: -1,
        },
      },
      {
        $limit: 5,
      },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      {
        $unwind: "$product",
      },
      {
        $project: {
          _id: "$product._id",
          name: "$product.name",
          image: "$product.image",
          price: "$product.price",
          totalSold: 1,
        },
      },
    ]);

    const categorySales = await Order.aggregate([
      {
        $unwind: "$products",
      },
      {
        $lookup: {
          from: "products",
          localField: "products.product",
          foreignField: "_id",
          as: "product",
        },
      },
      {
        $unwind: "$product",
      },
      {
        $group: {
          _id: "$product.category",
          totalSold: {
            $sum: "$products.quantity",
          },
        },
      },
      {
        $sort: {
          totalSold: -1,
        },
      },
    ]);

    // Recent Orders
    const recentOrders = await Order.find()
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .limit(5);

    const activityLogs = [];

    // Latest Orders
    recentOrders.forEach((order) => {
      activityLogs.push({
        message: `${order.user?.name || "User"} placed an order`,
        time: order.createdAt,
      });
    });

    // Latest Users
    const latestUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5);

    latestUsers.forEach((user) => {
      activityLogs.push({
        message: `${user.name} registered`,
        time: user.createdAt,
      });
    });

    // Sort latest first
    activityLogs.sort(
      (a, b) => new Date(b.time) - new Date(a.time)
    );

    // Low Stock Products
    const lowStockProducts = await Product.find({
      stock: { $lte: 5 },
    }).select("name image stock");

    const codOrders = await Order.countDocuments({
      paymentMethod: "COD",
    });

    const onlineOrders = await Order.countDocuments({
      paymentMethod: "Razorpay",
    });

    // const reviews = await Review.find();

    // const averageRating =
    //   reviews.length > 0
    //     ? (
    //         reviews.reduce((sum, review) => sum + review.rating, 0) /
    //         reviews.length
    //       ).toFixed(1)
    //     : 0;

    const paymentStats = await Order.aggregate([
      {
        $group:{
          _id:"$paymentMethod",
          count:{
            $sum:1
          }
        }
      }
    ]);

    const paymentChart = paymentStats.map((item) => ({
      name: item._id,
      value: item.count,
    }));

    // const categorySales = await Order.aggregate([
    //   {
    //     $unwind:"$products"
    //   },
    //   {
    //     $lookup:{
    //       from:"products",
    //       localField:"products.product",
    //       foreignField:"_id",
    //       as:"product"
    //     }
    //   },
    //   {
    //     $unwind:"$product"
    //   },
    //   {
    //     $group:{
    //       _id:"$product.category",
    //       sales:{
    //         $sum:"$products.quantity"
    //       }
    //     }
    //   }
    // ]);

    res.json({
      products,
      orders,
      users,
      revenue,

      pendingOrders,
      deliveredOrders,
      cancelledOrders,

      todaySales,
      weeklySales,
      monthlySales,
      averageOrder,
      highestOrder,

      averageRating,
      totalReviews,

      revenueChart,
      topProducts,
      categorySales,
      recentOrders,
      lowStockProducts,
      lastAdmin,

      ordersByMonth: ordersChart,
      usersGrowth: usersChart,
      paymentChart,
      activityLogs,

    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: error.message,
    });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("products.product", "name image price")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getSalesReport = async (req, res) => {
  try {
    const orders = await Order.find();

    const totalRevenue = orders.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );

    res.json({
      totalRevenue,
      totalOrders: orders.length,
      todaySales: 0,
      monthlySales: [],
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order Not Found",
      });
    }

    order.status = req.body.status;

    await order.save();

    res.json(order);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getAnalytics = async (req, res) => {
  try {
    const orders = await Order.find();
    const users = await User.countDocuments();

    // Total Revenue
    const totalRevenue = orders.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );

    // Total Orders
    const totalOrders = orders.length;

    // Average Order Value
    const averageOrderValue =
      totalOrders > 0
        ? Math.round(totalRevenue / totalOrders)
        : 0;

    // Total Products Sold
    const totalProductsSold = orders.reduce((sum, order) => {
      return (
        sum +
        order.products.reduce((total, product) => {
          return total + product.quantity;
        }, 0)
      );
    }, 0);

    // Today's Revenue
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dailyRevenue = orders
      .filter(
        (order) => new Date(order.createdAt) >= today
      )
      .reduce(
        (sum, order) => sum + order.totalAmount,
        0
      );

    // Weekly Revenue
    const week = new Date();
    week.setDate(week.getDate() - 7);

    const weeklyRevenue = orders
      .filter(
        (order) => new Date(order.createdAt) >= week
      )
      .reduce(
        (sum, order) => sum + order.totalAmount,
        0
      );

    // Monthly Revenue
    const month = new Date();
    month.setMonth(month.getMonth() - 1);

    const monthlyRevenue = orders
      .filter(
        (order) => new Date(order.createdAt) >= month
      )
      .reduce(
        (sum, order) => sum + order.totalAmount,
        0
      );

    res.json({
      totalRevenue,
      monthlyRevenue,
      weeklyRevenue,
      dailyRevenue,
      averageOrderValue,
      totalCustomers: users,
      totalProductsSold,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getNotifications = async (req, res) => {
  res.json([]);
};

module.exports = {
  getDashboardStats,
  getSalesReport,
  getAllOrders,
  updateOrderStatus,
  getAnalytics,
  getNotifications,
};