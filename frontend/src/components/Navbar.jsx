import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import SearchSuggestions from "./SearchSuggestions";
import "./Navbar.css";

import { toast } from "react-toastify";
import socket from "../socket";
import { useTheme } from "../context/ThemeContext";

const Navbar = ({
  searchTerm = "",
  setSearchTerm = () => {},
  products = [],
}) => {
  const navigate = useNavigate();

  const [showMenu, setShowMenu] = useState(false);
  
  const [suggestions, setSuggestions] = useState([]);
  // const [notifications, setNotifications] = useState([]);
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem("notifications");
    return saved ? JSON.parse(saved) : [];
  });
  
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem("notifications")
    ) || [];

    setNotifications(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "notifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

  const { darkMode, toggleTheme } = useTheme();
  
  const { cartItems } = useSelector(
    (state) => state.cart
  );

  const { wishlistItems } = useSelector(
    (state) => state.wishlist
  );

  const cartCount = cartItems.reduce(
    (acc, item) => acc + item.qty,
    0
  );

  const wishlistCount = wishlistItems.length;

  const userInfo = JSON.parse(
    localStorage.getItem("userInfo")
  );

  useEffect(() => {
    if (!searchTerm.trim()) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      const filtered = products
        .filter((product) =>
          product.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
        )
        .slice(0, 6);

      setSuggestions(filtered);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, products]);

  useEffect(() => {
    socket.on("newOrder", (data) => {
      setNotifications((prev) =>
        [
          {
            id: Date.now(),
            text: data.message,
            read: false,
            time: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
          ...prev,
        ].slice(0, 20)
      );

      toast.success(data.message);
    });

    socket.on("orderStatusUpdated", (data) => {
      setNotifications((prev) => [
        {
          id: Date.now(),
          text: data.message,
          read: false,
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        ...prev,
      ]);

      toast.info(data.message);
    });

    socket.on("lowStockAlert", (data) => {
      setNotifications((prev) => [
        {
          id: Date.now(),
          text: `⚠ ${data.product} only ${data.stock} left`,
        },
        ...prev,
      ]);

      toast.warning(`⚠ ${data.product} Low Stock`);
    });

    return () => {
      socket.off("newOrder");
      socket.off("orderStatusUpdated");
      socket.off("lowStockAlert");
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "notifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

  const selectSuggestion = (product) => {
    navigate(`/product/${product._id}`);

    setSearchTerm("");

    setSuggestions([]);
  };

  const handleLinkClick = (path) => (e) => {
    if (window.location.pathname === path) {
      window.location.reload();
    }
  };

  const logoutHandler = () => {
    localStorage.removeItem("userInfo");
    localStorage.removeItem("token");

    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">

        <Link
          to="/"
          className="logo"
          onClick={handleLinkClick("/")}
        >
          Blinkit 🛒
        </Link>

        <div className="location">
          <div className="location-title">
            Delivery in 10 minutes
          </div>

          <div className="location-address">
            Home • Your Location
          </div>
        </div>

        <div className="search-box">

          <input
            type="text"
            placeholder="Search for groceries, fruits, vegetables..."
            value={searchTerm}
            onChange={(e) =>
              setSearchTerm(e.target.value)
            }
          />

          <SearchSuggestions
            suggestions={suggestions}
            onSelect={selectSuggestion}
          />

        </div>

        <div className="nav-links">

          <div
            style={{
              position: "relative",
              marginRight: "15px",
            }}
          >
            <div style={{ position: "relative", display: "inline-block" }}>
              <button
                className="login-btn"
                onClick={() =>
                  setShowNotifications(!showNotifications)
                }
              >
                🔔
              </button>

              {notifications.filter((n) => !n.read).length > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "-6px",
                    right: "-6px",
                    background: "red",
                    color: "#fff",
                    borderRadius: "50%",
                    width: "20px",
                    height: "20px",
                    fontSize: "12px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    fontWeight: "bold",
                  }}
                >
                  {notifications.filter((n) => !n.read).length}
                </span>
              )}
            </div>

            {showNotifications && (
              <div
                style={{
                  position: "absolute",
                  top: "45px",
                  right: "0",
                  width: "300px",
                  background: "#fff",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  boxShadow: "0 4px 10px rgba(0,0,0,.2)",
                  zIndex: 999,
                  maxHeight: "300px",
                  overflowY: "auto",
                }}
              >

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px",
                    borderBottom: "1px solid #ddd",
                    background: "#f8f8f8",
                    fontWeight: "bold",
                  }}
                >
                  <strong>🔔 Notifications</strong>

                  <button
                    onClick={() =>
                      setNotifications((prev) =>
                        prev.map((n) => ({
                          ...n,
                          read: true,
                        }))
                      )
                    }
                    style={{
                      border: "none",
                      background: "#0c831f",
                      color: "#fff",
                      padding: "5px 10px",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    Read All
                  </button>
                </div>

                {notifications.length === 0 ? (
                  <p style={{ padding: "15px" }}>
                    No Notifications
                  </p>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        setNotifications((prev) =>
                          prev.map((n) =>
                            n.id === item.id
                              ? { ...n, read: true }
                              : n
                          )
                        );
                      }}
                      style={{
                        padding: "12px",
                        borderBottom: "1px solid #eee",
                        cursor: "pointer",
                        background: item.read ? "#fff" : "#f3fff3",
                      }}
                    >
                      <div>
                        <strong>{item.text}</strong>
                        <br />
                        <small
                          style={{
                            color: "#888",
                          }}
                        >
                          {item.time}
                        </small>
                      </div>
                    </div>
                  ))
                )}

                <button
                  onClick={() => {
                    setNotifications([]);
                    localStorage.removeItem("notifications");
                    toast.success("Notifications Cleared");
                  }}
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "none",
                    background: "#0c831f",
                    color: "#fff",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  🗑️ Clear All
                </button>
              </div>
            )}
          </div>

          <Link to="/wishlist" onClick={handleLinkClick("/wishlist")}>
            <button className="login-btn">
              ❤️ Wishlist ({wishlistCount})
            </button>
          </Link>

          {userInfo ? (
            <>
              <div
                className="profile-menu"
                onClick={() => setShowMenu(!showMenu)}
              >
                <img
                  src={
                    userInfo?.avatar ||
                    "https://ui-avatars.com/api/?name=" +
                      encodeURIComponent(userInfo?.name || "User")
                  }
                  alt="Profile"
                  loading="lazy"
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />

                <span
                  style={{
                    fontWeight: "700",
                  }}
                >
                  {userInfo.name} ▼
                </span>

                {showMenu && (
                  <div className="dropdown-menu">

                    <Link to="/profile">
                      <button>👤 Profile</button>
                    </Link>

                    <Link to="/my-orders">
                      <button>📦 My Orders</button>
                    </Link>

                    {userInfo.role === "admin" && (
                      <Link to="/admin">
                        <button>📊 Dashboard</button>
                      </Link>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTheme();
                      }}
                    >
                      {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
                    </button>

                    <button onClick={logoutHandler}>
                      🚪 Logout
                    </button>

                  </div>
                )}
              </div>

              {/* <Link to="/my-orders" onClick={handleLinkClick("/my-orders")}>
                <button className="login-btn">
                  📦 Orders
                </button>
              </Link>

              <Link to="/profile" onClick={handleLinkClick("/profile")}>
                <button className="login-btn">
                  👤 Profile
                </button>
              </Link>

              {userInfo.role === "admin" && (
                <Link to="/admin" onClick={handleLinkClick("/admin")}>
                  <button className="login-btn">
                    📊 Dashboard
                  </button>
                </Link>
              )}

              <button
                className="login-btn"
                onClick={logoutHandler}
              >
                Logout
              </button>

              <button
                className="login-btn"
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
              </button> */}
            </>
          ) : (
            <>
              <Link to="/login">
                <button className="login-btn">
                  Login
                </button>
              </Link>

              <Link to="/register">
                <button className="login-btn">
                  Register
                </button>
              </Link>
            </>
          )}

          <Link to="/cart" onClick={handleLinkClick("/cart")}>
            <button className="cart-btn">
              🛒 Cart ({cartCount})
            </button>
          </Link>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;