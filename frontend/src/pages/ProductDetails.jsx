import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import { addToCart } from "../redux/cartSlice";
import { addToWishlist, removeFromWishlist } from "../redux/wishlistSlice";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import "./ProductDetails.css";
import Loader from "../components/Loader";

const starRatingOptions = [5, 4, 3, 2, 1];

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [activeTab, setActiveTab] = useState("description");
  const [imgLoaded, setImgLoaded] = useState(false);
  const [addedAnimation, setAddedAnimation] = useState(false);

  const { wishlistItems } = useSelector((state) => state.wishlist);
  const isWishlisted = wishlistItems.some((item) => item._id === id);

  const currentUser = JSON.parse(localStorage.getItem("userInfo"));

  useEffect(() => {
    fetchProduct();
    setQty(1);
    setComment("");
    setRating(5);
    setImgLoaded(false);
    setActiveTab("description");
  }, [id]);

  const fetchProduct = async () => {
    try {
      const { data } = await API.get(`/products/${id}`);
      setProduct(data);
      const allProducts = await API.get("/products");
      const related = allProducts.data
        .filter((item) => item.category === data.category && item._id !== data._id)
        .slice(0, 6);
      setRelatedProducts(related);
    } catch (error) {
      console.log(error);
    }
  };

  if (!product) {
    return (
      <>
        <Navbar />
        <Loader />
      </>
    );
  }

  const image =
    product.image &&
    (product.image.startsWith("http") || product.image.startsWith("https"))
      ? product.image
      : "https://via.placeholder.com/500";

  const originalPrice = Math.round(product.price * 1.2);
  const savings = Math.round(product.price * 0.2);
  const discountPct = Math.round((savings / originalPrice) * 100);

  const addItem = () => {
    for (let i = 0; i < qty; i++) dispatch(addToCart(product));
    toast.success(`${qty} item${qty > 1 ? "s" : ""} added to cart! 🛒`);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 600);
  };

  const toggleWishlist = () => {
    if (isWishlisted) {
      dispatch(removeFromWishlist(product._id));
      toast.info("Removed from Wishlist");
    } else {
      dispatch(addToWishlist(product));
      toast.success("Added to Wishlist ❤️");
    }
  };

  const submitReview = async () => {
    if (!comment.trim()) {
      toast.error("Please enter a review");
      return;
    }
    try {
      await API.post(
        "/reviews",
        {
          product: product._id,
          rating,
          comment,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      toast.success("Review Added Successfully ✅");
      setComment("");
      setRating(5);
      fetchProduct();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to submit review");
    }
  };

  const deleteReview = async (reviewId) => {
    try {
      const token = localStorage.getItem("token");

      await API.delete(
        `/products/${id}/review/${reviewId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Review Deleted");

      fetchProduct();
    } catch (error) {
      console.log(error);

      toast.error(
        error.response?.data?.message ||
        "Unable to delete review"
      );
    }
  };

  const renderStars = (value, interactive = false) => {
    return [1, 2, 3, 4, 5].map((star) => (
      <span
        key={star}
        className={`pd-star ${star <= value ? "pd-star--filled" : "pd-star--empty"} ${interactive ? "pd-star--interactive" : ""}`}
        onClick={interactive ? () => setRating(star) : undefined}
      >
        ★
      </span>
    ));
  };

  return (
    <>
      <Navbar />

      {/* Breadcrumb */}
      <div className="pd-breadcrumb">
        <span onClick={() => navigate("/")} className="pd-breadcrumb-link">Home</span>
        <span className="pd-breadcrumb-sep">›</span>
        <span className="pd-breadcrumb-link" onClick={() => navigate("/")}>{product.category}</span>
        <span className="pd-breadcrumb-sep">›</span>
        <span className="pd-breadcrumb-current">{product.name}</span>
      </div>

      {/* Main Product Section */}
      <section className="pd-main">
        {/* Left: Image Gallery Panel */}
        <div className="pd-image-panel">
          <div className="pd-badge-group">
            <span className="pd-badge pd-badge--discount">{discountPct}% OFF</span>
            {product.stock <= 5 && product.stock > 0 && (
              <span className="pd-badge pd-badge--low-stock">Only {product.stock} left</span>
            )}
          </div>
          <div className={`pd-image-frame ${imgLoaded ? "pd-image-frame--loaded" : ""}`}>
            <img
              src={image}
              alt={product.name}
              loading="lazy"
              onLoad={() => setImgLoaded(true)}
              onError={(e) => { e.target.src = "https://via.placeholder.com/500"; }}
              className="pd-main-img"
            />
          </div>
          <div className="pd-delivery-strip">
            <div className="pd-delivery-item">
              <span className="pd-delivery-icon">⚡</span>
              <div>
                <div className="pd-delivery-title">10 Min Delivery</div>
                <div className="pd-delivery-sub">Available in your area</div>
              </div>
            </div>
            <div className="pd-delivery-item">
              <span className="pd-delivery-icon">🔄</span>
              <div>
                <div className="pd-delivery-title">Easy Returns</div>
                <div className="pd-delivery-sub">7 day return policy</div>
              </div>
            </div>
            <div className="pd-delivery-item">
              <span className="pd-delivery-icon">✅</span>
              <div>
                <div className="pd-delivery-title">100% Fresh</div>
                <div className="pd-delivery-sub">Quality assured</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Product Info Panel */}
        <div className="pd-info-panel">
          <div className="pd-category-pill">{product.category}</div>
          <h1 className="pd-product-name">{product.name}</h1>

          {/* Rating Row */}
          <div className="pd-rating-row">
            <div className="pd-stars-display">
              {renderStars(Math.round(product.averageRating || 0))}
            </div>
            <span className="pd-rating-value">{(product.averageRating || 0).toFixed(1)}</span>
            <span className="pd-review-count">({product.reviews.length} reviews)</span>
          </div>

          {/* Price Block */}
          <div className="pd-price-block">
            <div className="pd-price-current">₹{product.price}</div>
            <div className="pd-price-original">₹{originalPrice}</div>
            <div className="pd-price-savings">You save ₹{savings}</div>
          </div>

          {/* Stock Badge */}
          <div className="pd-stock-row">
            {product.stock > 0 ? (
              <span className="pd-stock-badge pd-stock-badge--in">
                ✓ In Stock ({product.stock} units)
              </span>
            ) : (
              <span className="pd-stock-badge pd-stock-badge--out">✗ Out of Stock</span>
            )}
          </div>

          {/* Description Short */}
          <p className="pd-short-desc">{product.description}</p>

          {/* Quantity Selector */}
          <div className="pd-qty-section">
            <span className="pd-qty-label">Quantity</span>
            <div className="pd-qty-control">
              <button
                className="pd-qty-btn"
                onClick={() => qty > 1 && setQty(qty - 1)}
                disabled={qty <= 1}
              >
                −
              </button>
              <span className="pd-qty-value">{qty}</span>
              <button
                className="pd-qty-btn"
                onClick={() => setQty(qty + 1)}
                disabled={product.stock === 0}
              >
                +
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pd-actions">
            <button
              className={`pd-cart-btn ${addedAnimation ? "pd-cart-btn--bounce" : ""}`}
              onClick={addItem}
              disabled={product.stock === 0}
            >
              <span className="pd-cart-btn-icon">🛒</span>
              Add {qty} Item{qty > 1 ? "s" : ""} • ₹{qty * product.price}
            </button>
            <button
              className={`pd-wishlist-btn ${isWishlisted ? "pd-wishlist-btn--active" : ""}`}
              onClick={toggleWishlist}
            >
              {isWishlisted ? "❤️" : "🤍"}
            </button>
          </div>

          {/* Highlights */}
          <div className="pd-highlights">
            <div className="pd-highlight-item">
              <span className="pd-highlight-icon">🌿</span>
              <span>Farm Fresh & Natural</span>
            </div>
            <div className="pd-highlight-item">
              <span className="pd-highlight-icon">📦</span>
              <span>Hygienic Packaging</span>
            </div>
            <div className="pd-highlight-item">
              <span className="pd-highlight-icon">💳</span>
              <span>Secure Payment</span>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs Section */}
      <section className="pd-tabs-section">
        <div className="pd-tabs-header">
          {["description", "reviews"].map((tab) => (
            <button
              key={tab}
              className={`pd-tab-btn ${activeTab === tab ? "pd-tab-btn--active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === "description" ? "📋 Description" : `⭐ Reviews (${product.reviews.length})`}
            </button>
          ))}
        </div>

        <div className="pd-tab-content">
          {activeTab === "description" && (
            <div className="pd-description-tab">
              <p className="pd-desc-text">{product.description || "No description available."}</p>
              <div className="pd-specs-grid">
                <div className="pd-spec-item">
                  <span className="pd-spec-label">Category</span>
                  <span className="pd-spec-value">{product.category}</span>
                </div>
                <div className="pd-spec-item">
                  <span className="pd-spec-label">Stock</span>
                  <span className="pd-spec-value">{product.stock} units</span>
                </div>
                <div className="pd-spec-item">
                  <span className="pd-spec-label">Rating</span>
                  <span className="pd-spec-value">{(product.averageRating || 0).toFixed(1)} / 5</span>
                </div>
                <div className="pd-spec-item">
                  <span className="pd-spec-label">Total Reviews</span>
                  <span className="pd-spec-value">{product.reviews.length}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="pd-reviews-tab">
              {/* Write Review */}
              <div className="pd-write-review">
                <h3 className="pd-write-review-title">Write a Review</h3>
                {currentUser ? (
                  <>
                    <div className="pd-star-picker">
                      <span className="pd-star-picker-label">Your Rating:</span>
                      <div className="pd-stars-interactive">
                        {renderStars(rating, true)}
                      </div>
                      <span className="pd-star-picker-value">{rating}/5</span>
                    </div>
                    <textarea
                      className="pd-review-textarea"
                      placeholder="Share your experience with this product..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={4}
                    />
                    <button className="pd-submit-review-btn" onClick={submitReview}>
                      Submit Review
                    </button>
                  </>
                ) : (
                  <div className="pd-login-prompt">
                    <span>🔒</span>
                    <p>Please <span className="pd-login-link" onClick={() => navigate("/login")}>login</span> to write a review.</p>
                  </div>
                )}
              </div>

              {/* Reviews List */}
              <div className="pd-reviews-list">
                {product.reviews.length === 0 ? (
                  <div className="pd-no-reviews">
                    <span className="pd-no-reviews-icon">💬</span>
                    <p>No reviews yet. Be the first to review!</p>
                  </div>
                ) : (
                  product.reviews.map((review, index) => (
                    <div key={index} className="pd-review-card">

                      <div className="pd-review-card-header">

                        <div className="pd-review-avatar">
                          {review.user?.name?.charAt(0).toUpperCase() || "U"}
                        </div>

                        <div className="pd-review-meta">

                          <div className="pd-review-user">
                            {review.user?.name || "Customer"}
                          </div>

                          <span className="verified-review">
                            ✔ Verified Purchase
                          </span>

                          <div className="pd-review-stars">
                            {renderStars(review.rating)}
                          </div>

                        </div>

                        <div className="pd-review-rating-badge">
                          {review.rating}/5
                        </div>

                      </div>

                      <p className="pd-review-comment">
                        {review.comment}
                      </p>

                      <p className="pd-review-date">
                        📅{new Date(review.createdAt).toLocaleDateString("en-IN")}
                      </p>

                      <button className="like-btn">
                      👍 Helpful
                      </button>

                      {currentUser?.role === "admin" && (
                        <button
                          className="delete-review-btn"
                          onClick={() => deleteReview(review._id)}
                        >
                          🗑 Delete
                        </button>
                      )}

                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pd-related-section">
          <div className="pd-related-header">
            <h2 className="pd-related-title">You May Also Like</h2>
            <p className="pd-related-subtitle">More from {product.category}</p>
          </div>
          <div className="pd-related-grid">
            {relatedProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}

      <Footer />
    </>
  );
};

export default ProductDetails;