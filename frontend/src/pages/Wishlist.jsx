import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { addToCart } from "../redux/cartSlice";
import { removeFromWishlist } from "../redux/wishlistSlice";
import "./Wishlist.css";
import EmptyState from "../components/EmptyState";

const Wishlist = () => {
  const dispatch = useDispatch();

  const { wishlistItems } = useSelector(
    (state) => state.wishlist
  );

  return (
    <>
      <Navbar />

      <section className="wishlist-page">

        <h1>❤️ My Wishlist</h1>

        {wishlistItems.length === 0 ? (
          <EmptyState
            icon="❤️"
            title="Wishlist is Empty"
            description="Save your favourite products here and buy them anytime."
            buttonText="Continue Shopping"
            buttonLink="/"
          />
        ) : (
          <div className="wishlist-grid">

            {wishlistItems.map((item) => (
              <div
                className="wishlist-card"
                key={item._id}
              >
                <img
                  src={item.image || "https://via.placeholder.com/250"}
                  alt={item.name}
                  loading="lazy"
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/250";
                  }}
                />

                <h3>{item.name}</h3>

                <p>₹{item.price}</p>

                <div className="wishlist-buttons">

                  <button
                    onClick={() =>
                      dispatch(addToCart(item))
                    }
                  >
                    Add to Cart
                  </button>

                  <button
                    className="remove-btn"
                    onClick={() =>
                      dispatch(
                        removeFromWishlist(item._id)
                      )
                    }
                  >
                    Remove
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}

      </section>

      <Footer />
    </>
  );
};

export default Wishlist;