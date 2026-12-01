import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";
import { FiSearch, FiBell } from "react-icons/fi";
import { FiUser, FiChevronDown } from "react-icons/fi";
import AdminNotifications from "./AdminNotifications";

const AdminHeader = () => {
  const navigate = useNavigate();

  const [showMenu, setShowMenu] = useState(false);

  const [theme, setTheme] = useState(
    localStorage.getItem("theme") || "light"
  );

  const user = JSON.parse(localStorage.getItem("userInfo"));

  const toggleTheme = () => {
    const newTheme =
      theme === "light" ? "dark" : "light";

    setTheme(newTheme);

    localStorage.setItem("theme", newTheme);

    document.body.className = newTheme;
  };

  const logoutHandler = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userInfo");
    navigate("/login");
  };

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="admin-header">
      <div className="header-left">
        <h1>👋 Welcome Back, Admin</h1>
        <p>Manage your grocery store from one place.</p>
      </div>

      <div className="header-right">

        <div className="search-box-admin">
          <FiSearch />
          <input
            type="text"
            placeholder="Search products..."
          />
        </div>

        <button className="notification-btn">
          <FiBell />
        </button>

        <button
          className="theme-btn"
          onClick={toggleTheme}
        >
          {theme === "light" ? "🌙" : "🌞"}
        </button>

        <div
          className="admin-profile"
          onClick={() => setShowMenu(!showMenu)}
        >

          <img
            src="https://i.pravatar.cc/100"
            alt="Admin"
          />

          <div className="profile-info">
            <div className="profile-name">
              <FiUser />
              <h4>{user?.name || "Admin"}</h4>
            </div>

            <small>{today}</small>
          </div>

          <FiChevronDown className="dropdown-arrow" />

          {showMenu && (
            <div className="profile-dropdown">

              <h4>{user?.name}</h4>

              <p>{user?.email}</p>

              <button>
                🔒 Change Password
              </button>

              <AdminNotifications />
              
              <button
                onClick={logoutHandler}
              >
                🚪 Logout
              </button>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default AdminHeader;