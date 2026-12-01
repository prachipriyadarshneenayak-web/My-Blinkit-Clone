import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";

import { toast } from "react-toastify";

import "./AdminUsers.css";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [promotingId, setPromotingId] = useState(null);

  const [selectedUser, setSelectedUser] = useState(null);
  const [filterRole, setFilterRole] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState(null);

  const [currentPage,setCurrentPage]=useState(1);
  const usersPerPage=8;

  const [sortBy, setSortBy] = useState("Newest");
  const navigate = useNavigate();

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");

      const { data } = await API.get("/users/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log(data);

      setUsers(data);

      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const deleteUser = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await API.delete(`/users/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchUsers();
      toast.success("User Deleted");
    } catch (error) {
      console.log(error);
      toast.error("Delete Failed");
    }
  };

  const toggleBlock = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await API.put(
        `/users/${id}/block`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchUsers();
      toast.success("User status updated");
    } catch (error) {
      console.log(error);
      toast.error("Failed");
    }
  };

  const makeAdmin = async (id) => {
    try {
      setPromotingId(id);

      const token = localStorage.getItem("token");

      await API.put(
        `/users/${id}/admin`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchUsers();
      toast.success("User Promoted to Admin");

    } catch (error) {
      console.log(error);
      toast.error("Promotion Failed");
    } finally {
      setPromotingId(null);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Blinkit Users Report", 14, 15);

    const tableData = filteredUsers.map((user) => [
      user.name,
      user.email,
      user.role,
      new Date(user.createdAt).toLocaleDateString("en-IN"),
    ]);

    autoTable(doc, {
      head: [["Name", "Email", "Role", "Joined"]],
      body: tableData,
      startY: 25,
    });

    doc.save("Blinkit_Users.pdf");
  };

  const filteredUsers = useMemo(() => {
    let filtered = users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase());

      const matchesRole =
        filterRole === "All" || user.role === filterRole;

      return matchesSearch && matchesRole;
    });

    if (sortBy === "Newest") {
      filtered.sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
      );
    }

    if (sortBy === "Oldest") {
      filtered.sort(
        (a, b) =>
          new Date(a.createdAt) - new Date(b.createdAt)
      );
    }

    if (sortBy === "A-Z") {
      filtered.sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    if (sortBy === "Z-A") {
      filtered.sort((a, b) =>
        b.name.localeCompare(a.name)
      );
    }

    return filtered;
  }, [users, search, filterRole, sortBy]);

  const exportUsers = () => {
    const excelData = filteredUsers.map((user) => ({
      Name: user.name,
      Email: user.email,
      Role: user.role,
      Joined: new Date(user.createdAt).toLocaleDateString("en-IN"),
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Users"
    );

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const file = new Blob([excelBuffer], {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(file, "Users.xlsx");
  };

  const indexOfLast=currentPage*usersPerPage;
  const indexOfFirst=indexOfLast-usersPerPage;

  const currentUsers=filteredUsers.slice(
  indexOfFirst,
  indexOfLast
  );

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          fontSize: "24px",
          fontWeight: "bold",
        }}
      >
        Loading Users...
      </div>
    );
  }

  return (
    <>
    <div className="admin-page">
      <AdminSidebar />

      <div className="admin-content">
        <AdminHeader />

        <div className="users-page">

          <div className="users-header">

            <div>
              <h1>👥 Users Management</h1>
              <p>
                Manage all registered users
              </p>
            </div>

            <div className="users-count">
              👥 {users.length} Registered Users
            </div>

          </div>

          <div className="user-stats">

            <div className="stat-box">
              <h2>{users.length}</h2>
              <p>Total Users</p>
            </div>

            <div className="stat-box">
              <h2>
                {
                  users.filter(
                    user => user.role === "admin"
                  ).length
                }
              </h2>
              <p>Admins</p>
            </div>

            <div className="stat-box">
              <h2>
                {
                  users.filter(
                    user => user.role === "customer"
                  ).length
                }
              </h2>
              <p>Customers</p>
            </div>

          </div>

          <div className="users-toolbar">
            <input
              type="text"
              placeholder="🔍 Search users..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="All">All</option>
              <option value="admin">Admin</option>
              <option value="user">Customer</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option>Newest</option>
              <option>Oldest</option>
              <option>A-Z</option>
              <option>Z-A</option>
            </select>

            <button
              className="export-btn"
              onClick={exportUsers}
            >
              📥 Export Users
            </button>

            <button
              className="pdf-btn"
              onClick={exportPDF}
            >
              📄 Export PDF
            </button>
          </div>

          <div className="users-grid">

            {filteredUsers.length === 0 ? (

              <div className="empty-users">
                <h2>😕 No User Found</h2>
                <p>Try another search keyword.</p>
              </div>

            ) : (

              currentUsers.map((user) => (

                <div
                  className="user-card"
                  key={user._id}
                >

                  <div className="user-left">

                    <div className="avatar">
                      <img
                        src={`https://ui-avatars.com/api/?background=0c831f&color=fff&name=${encodeURIComponent(user.name)}`}
                        alt={user.name}
                        className="avatar-img"
                      />
                    </div>

                    <div>
                      <h3>{user.name}</h3>
                      <p>{user.email}</p>

                      <p className="join-date">
                        Joined:{" "}
                        {new Date(user.createdAt).toLocaleDateString("en-IN")}
                      </p>

                      <p className="orders-count">
                        🛒 Total Orders: {user.ordersCount || 0}
                      </p>

                      <p>🛒 Orders: {user.totalOrders || 0}</p>
                      <p>💰 Spent: ₹{user.totalSpent || 0}</p>

                      <p className="last-login">
                        Last Login:{" "}
                        {user.lastLogin
                          ? new Date(user.lastLogin).toLocaleString("en-IN")
                          : "Never"}
                      </p>
                    </div>

                  </div>

                  <div className="user-right">

                    <span
                      className={
                        user.role === "admin"
                          ? "role-admin"
                          : "role-user"
                      }
                    >
                      {user.role === "admin"
                        ? "👑 Admin"
                        : "👤 Customer"}
                    </span>

                    {user.role==="admin" && (
                      <span className="verified-badge">
                          ✔ Verified
                      </span>
                    )}

                    <p
                      style={{
                        color: user.isBlocked ? "red" : "green",
                        fontWeight: "600",
                        marginTop: "8px",
                      }}
                    >
                      {user.isBlocked ? "🔴 Blocked" : "🟢 Active"}
                    </p>

                    {user.role !== "admin" && (
                      <button
                        className="admin-btn"
                        disabled={promotingId === user._id}
                        onClick={() => makeAdmin(user._id)}
                      >
                        {promotingId === user._id ? "Promoting..." : "Make Admin"}
                      </button>
                    )}

                    <button
                      className="action-btn block-btn"
                      onClick={() => toggleBlock(user._id)}
                    >
                      {user.isBlocked ? "✅ Unblock" : "🚫 Block"}
                    </button>

                    <button
                      className="action-btn view-btn"
                      onClick={()=>{
                      setSelectedUser(user);
                      setShowModal(true);
                      }}
                      >
                      👁 View
                    </button>

                    <button
                      className="copy-btn"
                      onClick={() => {
                        navigator.clipboard.writeText(user.email);
                        toast.success("Email Copied");
                      }}
                    >
                      📋 Copy Email
                    </button>

                    <button
                      className="view-btn"
                      onClick={() => navigate(`/admin/orders?user=${user._id}`)}
                    >
                      📦 View Orders
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => setDeleteUserId(user._id)}
                    >
                      🗑 Delete
                    </button>

                  </div>

                </div>

              ))

            )}

          </div>

          <div className="pagination">

            {Array.from({
              length: Math.ceil(filteredUsers.length / usersPerPage),
            }).map((_, index) => (

              <button
                key={index}
                onClick={() => setCurrentPage(index + 1)}
                className={
                  currentPage === index + 1
                    ? "active-page"
                    : ""
                }
              >
                {index + 1}
              </button>

            ))}

          </div>

        </div>

      </div>

    </div>

    {showModal && selectedUser && (
      <div className="modal-overlay">
        <div className="user-modal">

          <h2>👤 User Details</h2>

          <p><strong>Name:</strong> {selectedUser.name}</p>

          <p><strong>Email:</strong> {selectedUser.email}</p>

          <p><strong>Role:</strong> {selectedUser.role}</p>

          <p>
            <strong>Joined:</strong>{" "}
            {new Date(selectedUser.createdAt).toLocaleDateString("en-IN")}
          </p>

          <p>
            <strong>🛒 Orders:</strong> {selectedUser.totalOrders || 0}
          </p>

          <p>
            <strong>💰 Total Spent:</strong> ₹{selectedUser.totalSpent || 0}
          </p>

          <p>
            <strong>🕒 Last Login:</strong>{" "}
            {selectedUser.lastLogin
              ? new Date(selectedUser.lastLogin).toLocaleString("en-IN")
              : "Never"}
          </p>

          <button
            className="close-btn"
            onClick={() => {
              setShowModal(false);
              setSelectedUser(null);
            }}
          >
            Close
          </button>

        </div>
      </div>
    )}

    {deleteUserId && (
      <div className="modal-overlay">

        <div className="delete-modal">

          <h2>⚠ Delete User</h2>

          <p>
            Are you sure you want to delete this user?
          </p>

          <div className="modal-buttons">

            <button
              className="cancel-btn"
              onClick={() => setDeleteUserId(null)}
            >
              Cancel
            </button>

            <button
              className="confirm-btn"
              onClick={() => {
                deleteUser(deleteUserId);
                setDeleteUserId(null);
              }}
            >
              Delete
            </button>

          </div>

        </div>

      </div>
    )}

    </>
  );
};

export default AdminUsers;