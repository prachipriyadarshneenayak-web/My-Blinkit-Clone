import { useEffect, useState } from "react";
import API from "../api/axios";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";
import { toast } from "react-toastify";

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);

  const fetchReviews = async () => {
    try {
      const token = localStorage.getItem("token");

      const { data } = await API.get("/reviews", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setReviews(data);
    } catch (error) {
      console.log(error);
      toast.error("Failed to load reviews");
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const deleteReview = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await API.delete(`/reviews/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Review Deleted");

      fetchReviews();
    } catch (error) {
      console.log(error);
      toast.error("Delete Failed");
    }
  };

  return (
    <div style={{ display: "flex", background: "#f5f5f5" }}>
      <AdminSidebar />

      <div style={{ flex: 1 }}>
        <AdminHeader />

        <div style={{ padding: "30px" }}>
          <h1>⭐ Reviews Management</h1>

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
                <th style={th}>Product</th>
                <th style={th}>Customer</th>
                <th style={th}>Rating</th>
                <th style={th}>Comment</th>
                <th style={th}>Action</th>
              </tr>
            </thead>

            <tbody>
              {reviews.map((review) => (
                <tr key={review._id}>
                  <td style={td}>
                    {review.product?.name}
                  </td>

                  <td style={td}>
                    {review.user?.name}
                  </td>

                  <td style={td}>
                    ⭐ {review.rating}/5
                  </td>

                  <td style={td}>
                    {review.comment}
                  </td>

                  <td style={td}>
                    <button
                      onClick={() =>
                        deleteReview(review._id)
                      }
                      style={{
                        background: "#dc2626",
                        color: "#fff",
                        border: "none",
                        padding: "8px 15px",
                        borderRadius: "6px",
                        cursor: "pointer",
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>

        </div>
      </div>
    </div>
  );
};

const th = {
  border: "1px solid #ddd",
  padding: "12px",
  background: "#0c831f",
  color: "#fff",
};

const td = {
  border: "1px solid #ddd",
  padding: "12px",
  textAlign: "center",
};

export default AdminReviews;