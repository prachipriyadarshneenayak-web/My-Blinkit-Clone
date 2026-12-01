import { useEffect, useState } from "react";
import API from "../../api/axios";
import "./AdminNotifications.css";

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("token");

        const { data } = await API.get(
          "/admin/notifications",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setNotifications(data);
      } catch (error) {
        console.log(error);
      }
    };

    fetchNotifications();
  }, []);

  return (
    <div className="notification-wrapper">

      <button
        className="notification-btn"
        onClick={() => setOpen(!open)}
      >
        🔔
        <span className="notification-count">
          {notifications.length}
        </span>
      </button>

      {open && (
        <div className="notification-dropdown">

          <h3>Notifications</h3>

          {notifications.length === 0 ? (
            <p>No Notifications</p>
          ) : (
            notifications.map((item, index) => (
              <div
                key={index}
                className="notification-item"
              >
                {item.message}
              </div>
            ))
          )}

        </div>
      )}

    </div>
  );
};

export default AdminNotifications;