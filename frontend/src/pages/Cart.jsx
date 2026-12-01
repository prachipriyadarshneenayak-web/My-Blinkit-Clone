import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import "./Cart.css";

import {
  increaseQty,
  decreaseQty,
  removeFromCart,
} from "../redux/cartSlice";

import Navbar from "../components/Navbar";
import EmptyState from "../components/EmptyState";

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { cartItems } = useSelector(
    (state) => state.cart
  );

  const totalPrice = cartItems.reduce(
    (acc, item) => acc + item.price * item.qty,
    0
  );

  return (
    <>
      <Navbar />

      <div className="cart-page">

        <h1 className="cart-title">My Cart</h1>

        {cartItems.length === 0 ? (
          <div
            style={{
              marginTop: "30px",
            }}
          >
            <EmptyState
              icon="🛒"
              title="Your Cart is Empty"
              description="Looks like you haven't added any products yet."
              buttonText="Continue Shopping"
              buttonLink="/"
            />
          </div>
        ) : (
          <>
            {cartItems.map((item) => (
              <div
                key={item._id}
                className="cart-item"
              >
                <div className="cart-left">

                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/80";
                    }}
                    width="80"
                    height="80"
                    style={{
                      objectFit: "cover",
                      borderRadius: "8px",
                    }}
                  />

                  <div className="cart-info">
                    <h3>{item.name}</h3>
                    <p>₹{item.price}</p>
                  </div>
                </div>

                <div className="cart-actions">
                  
                  <button
                    className="qty-btn"
                    onClick={() => dispatch(decreaseQty(item._id))}
                  >
                    -
                  </button>

                  <strong>{item.qty}</strong>

                  <button
                    className="qty-btn"
                    onClick={() => dispatch(increaseQty(item._id))}
                  >
                    +
                  </button>

                  <button
                    className="remove-btn"
                    onClick={() => dispatch(removeFromCart(item._id))}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}

            <div className="cart-summary">
              <h2>
                Total: ₹{totalPrice}
              </h2>

              <button
                className="checkout-btn"
                onClick={() => navigate("/checkout")}
              >
                Proceed To Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default Cart;