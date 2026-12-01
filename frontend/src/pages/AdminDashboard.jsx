import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import { toast } from "react-toastify";

import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";
import AdminStatCard from "../components/admin/AdminStatCard";
import RevenueChart from "../components/admin/RevenueChart";
import TopProducts from "../components/admin/TopProducts";
import RecentOrders from "../components/admin/RecentOrders";
import CategorySalesChart from "../components/admin/CategorySalesChart";
import OrdersChart from "../components/admin/OrdersChart";
import PaymentPie from "../components/admin/PaymentPie";
import UsersGrowthChart from "../components/admin/UsersGrowthChart";

import "../components/admin/AdminDashboard.css";
import socket from "../socket";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    users: 0,
    revenue: 0,

    pendingOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,

    topProducts: [],
    recentOrders: [],
    lowStockProducts: [],
    revenueChart: [],
    paymentChart: [],
    categorySales: [],
    activityLogs: [],

    todaySales: 0,
    weeklySales: 0,
    monthlySales: 0,
    averageOrder: 0,
    highestOrder: 0,

    averageRating: 0,
    totalReviews: 0,
    lastAdmin: null,
  });

  const [notifications, setNotifications] = useState([]);

  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    const fetchDashboard = async () => {
      console.log("Fetching Dashboard...");
      try {
        const token = localStorage.getItem("token");

        const { data } = await API.get("/dashboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log("Dashboard Data:", data);

        setStats((prev) => ({
          ...prev,
          ...data,
        }));

        setLastUpdated(new Date());

        setNotifications([
          {
            id: 1,
            text: `🛒 ${data.pendingOrders} Pending Orders`,
          },
          {
            id: 2,
            text: `👥 ${data.users} Registered Users`,
          },
          {
            id: 3,
            text: `💰 Revenue ₹${data.revenue}`,
          },
        ]);

        console.log("Revenue Chart:", data.revenueChart);
        console.log("Top Products:", data.topProducts);
        console.log("Recent Orders:", data.recentOrders);

      } catch (error) {
        console.log(error);
      }
    };

    fetchDashboard();

    const interval = setInterval(() => {
      fetchDashboard();
    }, 30000);

    return () => clearInterval(interval);

  }, []);

  useEffect(() => {
    socket.on("connect", () => {
      console.log("✅ Socket Connected:", socket.id);
    });

    // New Order
    socket.on("newOrder", (newOrder) => {
      console.log("🛒 New Order:", newOrder);

      toast.success(`🛒 New Order Received ₹${newOrder.amount}`);

      setStats((prev) => ({
        ...prev,
        orders: prev.orders + 1,
        pendingOrders: prev.pendingOrders + 1,
        revenue: prev.revenue + newOrder.amount,
      }));

      setNotifications((prev) => [
        {
          id: Date.now(),
          text: `🛒 New Order ₹${newOrder.amount}`,
        },
        ...prev,
      ]);
    });

    // New User
    socket.on("userRegistered", (data) => {
      toast.success(data.message);
      fetchDashboard();
    });

    // Product Updated
    socket.on("productUpdated", (data) => {
      toast.info(data.message);
      fetchDashboard();
    });

    // Order Deleted
    socket.on("orderDeleted", (data) => {
      toast.warning(data.message);
      fetchDashboard();
    });

    // Review Added
    socket.on("reviewAdded", (data) => {
      toast.success(data.message);
      fetchDashboard();
    });

    return () => {
      socket.off("connect");
      socket.off("newOrder");
      socket.off("userRegistered");
      socket.off("productUpdated");
      socket.off("orderDeleted");
      socket.off("reviewAdded");
    };
  }, []);

  return (
    <div className="admin-page">
      <AdminSidebar />

      <div className="admin-content">
        <AdminHeader />

        <div className="dashboard-notifications">

          <div className="notification-card">
            🔔 <strong>{stats.orders}</strong> Total Orders
          </div>

          <div className="notification-card">
            📦 <strong>{stats.pendingOrders}</strong> Pending Orders
          </div>

          <div className="notification-card">
            ⚠ <strong>{stats.lowStockProducts?.length || 0}</strong> Low Stock Products
          </div>

        </div>

          <p
            style={{
              color: "#666",
              fontSize: "14px",
              marginTop: "10px",
            }}
          >
            🔄 Last Updated: {lastUpdated.toLocaleTimeString()}
          </p>

          <br></br>

        <div className="dashboard-alert">
          🚨 {stats.pendingOrders} Pending Orders Need Attention
        </div>

        <div className="stats-grid">
          <AdminStatCard
            title="Products"
            value={stats.products}
          />

          <AdminStatCard
            title="Orders"
            value={stats.orders}
          />

          <AdminStatCard
            title="Users"
            value={stats.users}
          />

          <AdminStatCard
            title="Revenue"
            value={`₹${stats.revenue}`}
          />
        </div>

        <RevenueChart
          data={stats.revenueChart || []}
        />

        <CategorySalesChart
          data={stats.categorySales || []}
        />

        <OrdersChart
          data={stats.ordersByMonth || []}
        />

        <PaymentPie
          data={stats.paymentChart || []}
        />   

        <UsersGrowthChart
          data={stats.usersGrowth || []}
        />

        <div className="dashboard-insights">

          <div className="insight-card">
            <h3>📦 Orders</h3>
            <h1>{stats.orders}</h1>
            <p>Total Orders Received</p>
          </div>

          <div className="insight-card">
            <h3>💰 Revenue</h3>
            <h1>₹{stats.revenue}</h1>
            <p>Total Revenue</p>
          </div>

          <div className="insight-card">
            <h3>👥 Users</h3>
            <h1>{stats.users}</h1>
            <p>Registered Users</p>
          </div>

        </div>

        <div className="dashboard-status">

          <div className="status-card pending-card">
            <h3>🟡 Pending Orders</h3>
            <h1>{stats.pendingOrders}</h1>
          </div>

          <div className="status-card delivered-card">
            <h3>🟢 Delivered Orders</h3>
            <h1>{stats.deliveredOrders}</h1>
          </div>

          <div className="status-card cancelled-card">
            <h3>🔴 Cancelled Orders</h3>
            <h1>{stats.cancelledOrders}</h1>
          </div>

        </div>

        <TopProducts
          products={stats.topProducts || []}
        />

        <RecentOrders
            orders={stats.recentOrders || []}
        />

        <div className="sales-analytics">

          <div className="analytics-card">
            <h3>📅 Today's Sales</h3>
            <h1>₹{stats.todaySales}</h1>
          </div>

          <div className="analytics-card">
            <h3>📆 Weekly Sales</h3>
            <h1>₹{stats.weeklySales}</h1>
          </div>

          <div className="analytics-card">
            <h3>🗓 Monthly Sales</h3>
            <h1>₹{stats.monthlySales}</h1>
          </div>

          <div className="analytics-card">
            <h3>🧾 Average Order</h3>
            <h1>₹{stats.averageOrder}</h1>
          </div>

          <div className="analytics-card">
            <h3>🏆 Highest Order</h3>
            <h1>₹{stats.highestOrder}</h1>
          </div>

          <div className="analytics-card">
            <h3>⭐ Average Rating</h3>
            <h1> ⭐{stats.averageRating} / 5 </h1>
            <p> ({stats.totalReviews} Reviews) </p>
          </div>

          <div className="analytics-card">
            <h3>👤 Last Admin Login</h3>
            <h1>{stats.lastAdmin?.name || "N/A"}</h1>

            <p>
              {stats.lastAdmin?.lastLogin
                ? new Date(stats.lastAdmin.lastLogin).toLocaleDateString("en-IN") +
                  " • " +
                  new Date(stats.lastAdmin.lastLogin).toLocaleTimeString("en-IN")
                : "No Login Yet"}
            </p>
          </div>
        </div>

        <div className="quick-actions">
          <h2>⚡ Quick Actions</h2>

          <div className="action-grid">

            <Link
              to="/admin/products"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div className="action-card">
                <div className="action-icon">➕</div>
                <h3>Add Product</h3>
              </div>
            </Link>

            <Link
              to="/admin/products-list"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div className="action-card">
                <div className="action-icon">📦</div>
                <h3>Manage Products</h3>
              </div>
            </Link>

            <Link
              to="/admin/orders"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div className="action-card">
                <div className="action-icon">🛒</div>
                <h3>Manage Orders</h3>
              </div>
            </Link>

            <Link
              to="/admin/users"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div className="action-card">
                <div className="action-icon">👥</div>
                <h3>Manage Users</h3>
              </div>
            </Link>

          </div>
        </div>

        <div className="activity-card">
          <h2>📝 Recent Activity</h2>

          {(stats.activityLogs || []).length === 0 ? (
            <p>No Activity Yet</p>
          ) : (
            stats.activityLogs.map((log, index) => (
              <div key={index} className="activity-row">
                <span>{log.message}</span>

                <small>
                  {new Date(log.time).toLocaleString()}
                </small>
              </div>
            ))
          )}
        </div>

        <div className="low-stock-card">
          <h2>⚠ Low Stock Products</h2>

          {(stats.lowStockProducts || []).length === 0 ? (
            <p>All Products are in Stock ✅</p>
          ) : (
            (stats.lowStockProducts || []).map((product) => (
              <div
                key={product._id}
                className="low-stock-row"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  style={{
                    width: "50px",
                    height: "50px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    marginRight: "12px",
                  }}
                />

                <div>
                  <h4>{product.name}</h4>
                  <p>Only {product.stock} Left</p>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;