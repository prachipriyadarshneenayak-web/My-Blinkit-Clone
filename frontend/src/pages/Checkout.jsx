import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import Navbar from "../components/Navbar";
import API from "../api/axios";
import { clearCart } from "../redux/cartSlice";

import "./Checkout.css";

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  const [paymentMethod, setPaymentMethod] =
    useState("COD");

  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState("");

  const { cartItems } = useSelector(
    (state) => state.cart
  );

  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.qty,
    0
  );

  const deliveryFee = subtotal > 499 ? 0 : 40;
  const gst = Math.round(subtotal * 0.05);
  const discount = Math.round(subtotal * 0.1);

  const totalAmount =
      subtotal +
      deliveryFee +
      gst -
      discount -
      couponDiscount;

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");

      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => resolve(true);

      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  const payWithRazorpay = async () => {
    const loaded = await loadRazorpay();

    if (!loaded) {
      toast.error("Unable to load Razorpay");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      // Create Razorpay Order
      const { data } = await API.post(
        "/payment/create-order",
        {
          amount: totalAmount,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,

        amount: data.order.amount,

        currency: data.order.currency,

        name: "Blinkit Clone",

        description: "Order Payment",

        order_id: data.order.id,

        handler: async function (response) {
          try {
            // Create order in database first
            const orderResponse = await API.post(
              "/orders",
              {
                products: cartItems.map((item) => ({
                  product: item._id,
                  quantity: item.qty,
                })),
                totalAmount,
                address,
                phone,
                paymentMethod: "Razorpay",
              },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            // Verify payment
            await API.post(
              "/payment/verify",
              {
                razorpay_order_id:
                  response.razorpay_order_id,

                razorpay_payment_id:
                  response.razorpay_payment_id,

                razorpay_signature:
                  response.razorpay_signature,

                orderId:
                  orderResponse.data.order._id,
              },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            dispatch(clearCart());

            toast.success(
              "Payment Successful 🎉"
            );

            navigate("/my-orders");
          } catch (err) {
            console.log(err);

            toast.error("Payment Verification Failed");
          }
        },

        theme: {
          color: "#0c831f",
        },
      };

      const paymentObject =
        new window.Razorpay(options);

      paymentObject.open();
    } catch (error) {
      console.log(error);

      toast.error("Payment Failed");
    }
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error("Enter coupon code");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const { data } = await API.post(
        "/coupons/validate",
        {
          code: couponCode,
          totalAmount: subtotal,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCouponDiscount(data.discount);
      setAppliedCoupon(couponCode.toUpperCase());

      toast.success("Coupon Applied Successfully");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Invalid Coupon"
      );
    }
  };

  const placeCODOrder = async () => {
    if (!address.trim()) {
      toast.error("Please enter delivery address");
      return;
    }

    if (!phone.trim()) {
      toast.error("Please enter phone number");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const products = cartItems.map((item) => ({
        product: item._id,
        quantity: item.qty,
      }));

      console.log(cartItems);
      
      await API.post(
        "/orders",
        {
          products,
          totalAmount,
          address,
          phone,
          paymentMethod,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Order Placed Successfully");

      dispatch(clearCart());

      navigate("/");
    } catch (error) {
        console.log(error);
        console.log(error.response?.data);

        toast.error(
          error.response?.data?.message || "Order Failed"
        );
      }
  };

  return (
    <>
      <Navbar />

      <div className="checkout-page">

        <div className="checkout-left">

          <h1 className="checkout-title">
            Checkout
          </h1>

          <div className="checkout-card">

            <h3>Delivery Address</h3>

            <textarea
              placeholder="Enter your full delivery address..."
              value={address}
              onChange={(e) =>
                setAddress(e.target.value)
              }
            />

            <input
              type="text"
              placeholder="Enter Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="phone-input"
              style={{
                width: "100%",
                marginTop: "15px",
                padding: "12px",
                border: "2px solid #e5e7eb",
                borderRadius: "8px",
              }}
            />

          </div>

          <div className="checkout-card">

            <h3>Estimated Delivery</h3>

            <div className="delivery-box">
              ⚡ Delivery in 10 Minutes
            </div>

          </div>

          <div className="checkout-card">

            <h3>Select Payment Method</h3>

            <label className="payment-option">
              <input
                type="radio"
                checked={
                  paymentMethod === "COD"
                }
                onChange={() =>
                  setPaymentMethod("COD")
                }
              />

              Cash on Delivery
            </label>

            <label className="payment-option">
              <input
                type="radio"
                checked={
                  paymentMethod === "Razorpay"
                }
                onChange={() =>
                  setPaymentMethod("Razorpay")
                }
              />

              Razorpay
            </label>

          </div>

        </div>

        <div className="checkout-right">

          <h2>Order Summary</h2>

          <br />

          {cartItems.map((item) => (
            <div
              className="summary-item"
              key={item._id}
            >
              <span>
                {item.name} × {item.qty}
              </span>

              <span>
                ₹{item.price * item.qty}
              </span>
            </div>
          ))}

          <div className="coupon-box">
            <input
              type="text"
              placeholder="Enter Coupon Code"
              value={couponCode}
              onChange={(e) =>
                setCouponCode(e.target.value)
              }
            />

            <button onClick={applyCoupon}>
              Apply
            </button>
          </div>

          <hr />

          <div className="summary-item">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>

          <div className="summary-item">
            <span>Delivery</span>
            <span>
              {deliveryFee === 0
                ? "FREE"
                : `₹${deliveryFee}`}
            </span>
          </div>

          <div className="summary-item">
            <span>GST</span>
            <span>₹{gst}</span>
          </div>

          <div className="summary-item">
            <span>Discount</span>
            <span>-₹{discount}</span>
          </div>

          {couponDiscount > 0 && (
            <div className="summary-item">
              <span>
                Coupon ({appliedCoupon})
              </span>

              <span>
                -₹{couponDiscount}
              </span>
            </div>
          )}

          <div className="summary-total">
            <span>Total</span>
            <span>₹{totalAmount}</span>
          </div>

          <button
            className="pay-btn"
            onClick={() =>
              paymentMethod === "COD"
                ? placeCODOrder()
                : payWithRazorpay()
            }
          >
            {paymentMethod === "COD"
              ? "Place Order"
              : "Proceed to Payment"}
          </button>
        </div>

      </div>
    </>
  );
};

export default Checkout;