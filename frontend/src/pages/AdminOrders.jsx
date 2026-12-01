import { useEffect, useState } from "react";

import API from "../api/axios";

import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";

import { toast } from "react-toastify";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import generateInvoice from "../utils/generateInvoice";
import OrderTimeline from "../components/OrderTimeline";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 10;

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");

      const { data } = await API.get("/orders/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(data);
    } catch (error) {
      console.log(error);
      toast.error("Failed to Load Orders");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (
    orderId,
    status
  ) => {
    try {
      const token = localStorage.getItem("token");

      await API.put(
        `/orders/${orderId}/status`,
        {
          status,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Order Updated");

      fetchOrders();
    } catch (error) {
      console.log(error);
      toast.error("Update Failed");
    }
  };

  const deleteOrder = async (orderId) => {
    try {
      const token = localStorage.getItem("token");

      await API.delete(`/orders/${orderId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Order Deleted Successfully");

      fetchOrders();
    } catch (error) {
      console.log(error);
      toast.error("Delete Failed");
    }
  };

  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase();

    const matchSearch =
      order.user?.name?.toLowerCase().includes(searchText) ||
      order.user?.email?.toLowerCase().includes(searchText) ||
      order._id?.toLowerCase().includes(searchText);

    const matchStatus =
      statusFilter === "All"
        ? true
        : order.status === statusFilter;

    return matchSearch && matchStatus;
  });

  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;

  const currentOrders = filteredOrders.slice(
    indexOfFirstOrder,
    indexOfLastOrder
  );

  const totalPages = Math.ceil(
    filteredOrders.length / ordersPerPage
  );

  const exportToExcel = () => {
    const excelData = filteredOrders.map((order) => ({
      Customer: order.user?.name,
      Email: order.user?.email,
      Amount: order.totalAmount,
      Status: order.status,
      Payment: order.paymentMethod,
      PaymentStatus: order.paymentStatus,
      Date: new Date(order.createdAt).toLocaleDateString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Orders"
    );

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const file = new Blob([excelBuffer], {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(file, "Orders.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Blinkit Admin Orders Report", 14, 20);

    autoTable(doc, {
      startY: 30,
      head: [[
        "Customer",
        "Email",
        "Amount",
        "Status",
        "Payment",
        "Date"
      ]],
      body: filteredOrders.map((order) => [
        order.user?.name,
        order.user?.email,
        `₹${order.totalAmount}`,
        order.status,
        order.paymentMethod,
        new Date(order.createdAt).toLocaleDateString(),
      ]),
    });

    doc.save("Orders.pdf");
  };

  const exportCSV = () => {
    const headers = [
      "Customer",
      "Email",
      "Amount",
      "Status",
      "Payment",
      "PaymentStatus",
      "Date",
    ];

    const rows = filteredOrders.map((order) => [
      order.user?.name,
      order.user?.email,
      order.totalAmount,
      order.status,
      order.paymentMethod,
      order.paymentStatus,
      new Date(order.createdAt).toLocaleDateString(),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Orders.csv";

    link.click();
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  console.log(JSON.stringify(selectedOrder, null, 2));

   if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          fontSize: "22px",
          fontWeight: "bold",
        }}
      >
        Loading Orders...
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        background: "#f8f8f8",
      }}
    >
      <AdminSidebar />

      <div
        style={{
          flex: 1,
        }}
      >
        <AdminHeader />

        <div
          style={{
            padding: "30px",
          }}
        >
          <h1>All Orders</h1>

          <div
            style={{
              display: "flex",
              gap: "15px",
              margin: "20px 0",
              flexWrap: "wrap",
            }}
          >
            {/* Total Orders */}
            <div
              style={{
                background: "#0c831f",
                color: "#fff",
                padding: "20px",
                borderRadius: "10px",
                minWidth: "180px",
              }}
            >
              <h3>Total Orders</h3>
              <h1>{orders.length}</h1>
            </div>

            {/* Delivered */}
            <div
              style={{
                background: "#2563eb",
                color: "#fff",
                padding: "20px",
                borderRadius: "10px",
                minWidth: "180px",
              }}
            >
              <h3>Delivered</h3>
              <h1>
                {orders.filter((o) => o.status === "Delivered").length}
              </h1>
            </div>

            {/* Pending */}
            <div
              style={{
                background: "#f59e0b",
                color: "#fff",
                padding: "20px",
                borderRadius: "10px",
                minWidth: "180px",
              }}
            >
              <h3>Pending</h3>
              <h1>
                {orders.filter((o) => o.status === "Pending").length}
              </h1>
            </div>

            {/* Cancelled */}
            <div
              style={{
                background: "#dc2626",
                color: "#fff",
                padding: "20px",
                borderRadius: "10px",
                minWidth: "180px",
              }}
            >
              <h3>Cancelled</h3>
              <h1>
                {orders.filter((o) => o.status === "Cancelled").length}
              </h1>
            </div>

            <div
              style={{
                background: "#16a34a",
                color: "#fff",
                padding: "20px",
                borderRadius: "10px",
                minWidth: "180px",
              }}
            >
              <h3>Total Revenue</h3>

              <h1>
                ₹
                {orders
                  .filter((order) => order.paymentStatus === "Paid")
                  .reduce(
                    (sum, order) => sum + order.totalAmount,
                    0
                  )}
              </h1>
            </div>

            <div
              style={{
                background: "#9333ea",
                color: "#fff",
                padding: "20px",
                borderRadius: "10px",
                minWidth: "180px",
              }}
            >
              <h3>Today's Orders</h3>

              <h1>
                {
                  orders.filter(
                    (o) =>
                      new Date(o.createdAt).toDateString() ===
                      new Date().toDateString()
                  ).length
                }
              </h1>
            </div>
          </div>

          <div
            style={{
              background: "#fff",
              padding: "20px",
              borderRadius: "10px",
              marginBottom: "20px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
            }}
          >
            <h2>📊 Order Analytics</h2>

            <p>
              🟡 Pending ({orders.filter(o => o.status === "Pending").length})
            </p>

            <progress
              value={orders.filter(o => o.status === "Pending").length}
              max={orders.length || 1}
              style={{ width: "100%", height: "18px" }}
            />

            <p style={{ marginTop: "15px" }}>
              🟢 Delivered ({orders.filter(o => o.status === "Delivered").length})
            </p>

            <progress
              value={orders.filter(o => o.status === "Delivered").length}
              max={orders.length || 1}
              style={{ width: "100%", height: "18px" }}
            />

            <p style={{ marginTop: "15px" }}>
              🔴 Cancelled ({orders.filter(o => o.status === "Cancelled").length})
            </p>

            <progress
              value={orders.filter(o => o.status === "Cancelled").length}
              max={orders.length || 1}
              style={{ width: "100%", height: "18px" }}
            />
          </div>

          <div
            style={{
              display: "flex",
              gap: "15px",
              marginBottom: "20px",
            }}
          >
            <input
              type="text"
              placeholder="Search by Name, Email or Order ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                padding: "10px",
                width: "300px",
                borderRadius: "6px",
                border: "1px solid #ccc",
              }}
            />

            <button
              onClick={exportToExcel}
              style={{
                marginLeft: "15px",
                padding: "10px 20px",
                background: "#0c831f",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              📥 Export Excel
            </button>

            <button
              onClick={exportPDF}
              style={{
                padding: "10px 20px",
                background: "#dc2626",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              📄 Export PDF
            </button>

            <button
              onClick={exportCSV}
              style={{
                padding: "10px 20px",
                background: "#2563eb",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              📄 Export CSV
            </button>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: "10px",
                borderRadius: "6px",
              }}
            >
              <option>All</option>
              <option>Pending</option>
              <option>Confirmed</option>
              <option>Packed</option>
              <option>Out For Delivery</option>
              <option>Delivered</option>
              <option>Cancelled</option>
            </select>
          </div>

          <table
            style={{
              width: "100%",
              marginTop: "20px",
              borderCollapse: "collapse",
              background: "#fff",
            }}
          >
            <thead>
              <tr>
                <th style={th}>Customer</th>
                <th style={th}>Email</th>
                <th style={th}>Amount</th>
                <th style={th}>Status</th>
                <th style={th}>Date</th>
                <th style={th}>Action</th>
                <th style={th}>Payment</th>
                <th style={th}>Payment Status</th>
                <th style={th}>Order ID</th>
                <th style={th}>Items</th>
                <th style={th}>Delete</th>
              </tr>
            </thead>

            <tbody>
              {currentOrders.map((order) => (
                <tr key={order._id}>
                  <td style={td}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        justifyContent: "center",
                      }}
                    >
                      <img
                        src={order.user?.image || "https://i.pravatar.cc/40"}
                        alt="User"
                        style={{
                          width: "40px",
                          height: "40px",
                          borderRadius: "50%",
                        }}
                      />

                      <span>{order.user?.name}</span>
                    </div>
                  </td>

                  <td style={td}>
                    {order.user?.email}
                  </td>

                  <td style={td}>
                    ₹{order.totalAmount}
                  </td>

                  <td style={td}>
                    <span
                      style={{
                        padding: "6px 12px",
                        borderRadius: "20px",
                        color: "#fff",
                        background:
                          order.status === "Pending"
                            ? "#f59e0b"
                            : order.status === "Confirmed"
                            ? "#3b82f6"
                            : order.status === "Packed"
                            ? "#8b5cf6"
                            : order.status === "Out For Delivery"
                            ? "#06b6d4"
                            : order.status === "Delivered"
                            ? "#16a34a"
                            : "#dc2626",
                      }}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td style={td}>
                    {new Date(
                      order.createdAt
                    ).toLocaleDateString()}
                  </td>

                  <td style={td}>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateStatus(
                          order._id,
                          e.target.value
                        )
                      }
                    >
                      <option>Pending</option>
                      <option>Confirmed</option>
                      <option>Packed</option>
                      <option>Out For Delivery</option>
                      <option>Delivered</option>
                      <option>Cancelled</option>
                    </select>

                    <button
                      onClick={() => {
                        setSelectedOrder(order);
                        setShowModal(true);
                      }}
                      style={{
                        marginTop: "8px",
                        padding: "6px 12px",
                        background: "#0c831f",
                        color: "#fff",
                        border: "none",
                        borderRadius: "5px",
                        cursor: "pointer",
                      }}
                    >
                      👁 View
                    </button>

                  </td>

                  <td style={td}>
                    <button
                    onClick={() => {
                      if (
                        window.confirm(
                          "Are you sure you want to delete this order?"
                        )
                      ) {
                        deleteOrder(order._id);
                      }
                    }}
                    style={{
                      marginTop: "8px",
                      marginLeft: "8px",
                      padding: "6px 12px",
                      background: "#dc2626",
                      color: "#fff",
                      border: "none",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    🗑 Delete
                  </button>
                  </td>

                  <td style={td}>{order.paymentMethod}</td>

                  <td style={td}>
                    <span
                      style={{
                        background:
                          order.paymentStatus === "Paid"
                            ? "green"
                            : "red",
                        color: "#fff",
                        padding: "5px 12px",
                        borderRadius: "20px",
                        fontWeight: "bold",
                        display: "inline-block",
                      }}
                    >
                      {order.paymentStatus === "Paid"
                        ? "✔ Paid"
                        : "❌ Pending"}
                    </span>
                  </td>

                  <td style={td}>
                    {order._id.slice(-6)}
                  </td>

                  <td style={td}>
                    {order.products.length}
                  </td>

                </tr>
              ))}
            </tbody>
          </table>

          {showModal && selectedOrder && (
            <div
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                background: "rgba(0,0,0,0.5)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                zIndex: 999,
              }}
            >
              <div
                style={{
                  background: "#fff",
                  width: "600px",
                  padding: "25px",
                  borderRadius: "10px",
                  maxHeight: "85vh",
                  overflowY: "auto",
                }}
              >
                <h2>Order Details</h2>

                <hr />

                <p><strong>Customer:</strong> {selectedOrder.user?.name}</p>

                <p><strong>Email:</strong> {selectedOrder.user?.email}</p>

                <p>
                  <strong>Phone:</strong>{" "}
                  {selectedOrder.user?.phone || "Not Available"}
                </p>

                <p><strong>Order ID:</strong> {selectedOrder._id}</p>

                <p><strong>Status:</strong> {selectedOrder.status}</p>

                <h3 style={{ marginTop: "20px" }}>
                  Order Timeline
                </h3>

                <OrderTimeline
                  status={selectedOrder.status}
                />

                <p><strong>Payment:</strong> {selectedOrder.paymentMethod}</p>

                <p>
                  <strong>Payment Status:</strong>{" "}
                  {selectedOrder.paymentStatus}
                </p>


                <p><strong>Total:</strong> ₹{selectedOrder.totalAmount}</p>

                <p>
                  <strong>Order Date:</strong>{" "}
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>

                <p><strong>Address:</strong> {selectedOrder.address}</p>

                <p>
                  <strong>Total Items:</strong>{" "}
                  {selectedOrder.products.length}
                </p>

                <h3>Products</h3>

                {selectedOrder.products.map((item) => (
                  <div
                    key={item.product?._id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      marginBottom: "10px",
                      gap: "10px",
                    }}
                  >
                    <img
                      src={item.product?.image}
                      alt={item.product?.name}
                      width="60"
                      height="60"
                    />

                    <div>
                      <strong>{item.product?.name}</strong>

                      <p>
                        Qty: {item.quantity}
                      </p>

                      <p>
                        ₹{item.product?.price} × {item.quantity}
                      </p>

                      <p>
                        Total : ₹
                        {(item.product?.price || 0) * item.quantity}
                      </p>
                    </div>
                  </div>
                ))}

                <button
                  onClick={() => generateInvoice(selectedOrder)}
                  style={{
                    marginTop: "20px",
                    marginRight: "10px",
                    background: "#0c831f",
                    color: "#fff",
                    border: "none",
                    padding: "10px 18px",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                >
                  📄 Download Invoice
                </button>

                <button
                  style={{
                    marginTop: "20px",
                    background: "#dc2626",
                    color: "#fff",
                    border: "none",
                    padding: "10px 18px",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                  onClick={() => {
                  setShowModal(false);
                  setSelectedOrder(null)}}
                >
                  Close
                </button>
              </div>
            </div>
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: "20px",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                style={{
                  background:
                    currentPage === i + 1
                      ? "#0c831f"
                      : "#fff",
                  color:
                    currentPage === i + 1
                      ? "#fff"
                      : "#000",
                  padding: "8px 12px",
                  border: "1px solid #ccc",
                  borderRadius: "5px",
                  cursor: "pointer",
                }}
              >
                {i + 1}
              </button>
            ))}

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Next
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

const th = {
  border: "1px solid #ddd",
  padding: "10px",
  background: "#0c831f",
  color: "#fff",
};

const td = {
  border: "1px solid #ddd",
  padding: "10px",
  textAlign: "center",
};

export default AdminOrders;