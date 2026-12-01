import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/axios";

import OrderTimeline from "../components/OrderTimeline";
import "./MyOrders.css";

import generateInvoice from "../utils/generateInvoice";
import EmptyState from "../components/EmptyState";

import { addToCart } from "../redux/cartSlice";
import { useDispatch } from "react-redux";

import { toast } from "react-toastify";
import socket from "../socket";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);

  const dispatch = useDispatch();
  
  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");

      const { data } = await API.get(
        "/orders/myorders",
        
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setOrders(data);
    } catch (error) {
      console.log(error);
      alert("Failed to Load Orders");
    }
  };

  const cancelOrder = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await API.put(
        `/orders/${id}/status`,
        {
          status: "Cancelled",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Order Cancelled");

      fetchOrders();
    } catch (error) {
      toast.error("Unable to cancel order");
    }
  };

  const reorderItems = (order) => {
    order.products.forEach((item) => {
      if (item.product) {
        dispatch(addToCart(item.product));
      }
    });

    toast.success("Items added to cart");
  };

  useEffect(() => {
    fetchOrders();

    socket.on("orderStatusUpdated", (data) => {
      console.log("Order Updated:", data);

      toast.info(`📦 ${data.message}`);

      setOrders((prev) =>
        prev.map((order) =>
          order._id === data.orderId
            ? { ...order, status: data.status }
            : order
        )
      );
    });

    return () => {
      socket.off("orderStatusUpdated");
    };
  }, []);

  return (
    <>
      <Navbar />

      <div className="orders-page">

        <h1 className="orders-title">
            My Orders
        </h1>

        {orders.length === 0 ? (
          <EmptyState
            icon="📦"
            title="No Orders Yet"
            description="Looks like you haven't placed any orders yet."
            buttonText="Start Shopping"
            buttonLink="/"
          />
        ) : (
          orders.map((order) => (
            <div
              key={order._id}
              className="order-card"
            >
              <div className="order-header">

              <div className="order-id">
              Order #BLK-{order._id.slice(-6).toUpperCase()}
              </div>

              <div
                className={`status-badge ${
                  order.status === "Delivered"
                    ? "delivered"
                    : order.status === "Cancelled"
                    ? "cancelled"
                    : "pending"
                }`}
              >
                {order.status}
            </div>

            <div className="delivery-estimate">
              🚚 Estimated Delivery:
              {order.status === "Delivered"
                ? " Delivered"
                : " Within 10 Minutes"}
            </div>

            </div>

            <OrderTimeline
              status={order.status}
            />

              <div className="order-info">

              <div className="info-box">
              <strong>Total</strong>
              <br />
              ₹{order.totalAmount}
              </div>

              <div className="info-box">
              <strong>Payment</strong>
              <br />
              <span
                className={`payment-badge ${
                  order.isPaid
                    ? "payment-paid-badge"
                    : "payment-pending-badge"
                }`}
              >
                {order.isPaid ? "✔ Paid" : "⏳ Pending"}
              </span>
              </div>

              <div className="info-box">
              <strong>Method</strong>
              <br />
              {order.paymentMethod === "COD"
                ? "💵 Cash on Delivery"
                : "💳 Razorpay"}
              </div>

              <div className="info-box">
              <strong>Ordered On</strong>
              <br />
              {new Date(order.createdAt).toLocaleDateString(
              "en-IN"
              )}
              </div>

              </div>

              <div className="info-box">
              <strong>📍Delivery Address</strong>

              <br />

              {order.address}

              </div>

              <hr />

              <h4>🛒 Ordered Items</h4>


              <div className="products-list">
                {order.products.map((item) => (
                  <div
                    className="product-row"
                    key={`${order._id}-${item.product?._id || item.quantity}`}
                  >
                    <img
                      src={item.product?.image}
                      alt={item.product?.name}
                      className="order-product-image"
                    />

                    <div>
                      <h4>{item.product?.name || "Product"}</h4>
                      <p>Qty: {item.quantity}</p>

                      <p>
                        ₹{item.product?.price} × {item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {order.status === "Pending" && (
                <button
                  className="cancel-btn"
                  onClick={() => cancelOrder(order._id)}
                >
                  ❌ Cancel Order
                </button>
              )}

              {order.status === "Delivered" && (
                <button
                  className="reorder-btn"
                  onClick={() => reorderItems(order)}
                >
                  🔄 Reorder
                </button>
              )}

              <button
                className="invoice-btn"
                onClick={() => generateInvoice(order)}
              >
                📄 Download Invoice
              </button>

              </div>   

              ))
            )}
      </div>
    </>
  );
};
export default MyOrders;