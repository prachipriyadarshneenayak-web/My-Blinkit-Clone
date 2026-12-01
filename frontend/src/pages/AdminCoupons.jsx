import { useEffect, useState } from "react";
import API from "../api/axios";

import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";
import EmptyState from "../components/EmptyState";
import "./AdminCoupons.css";

import { toast } from "react-toastify";

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    code: "",
    discountType: "Flat",
    discountValue: "",
    minimumAmount: "",
    expiryDate: "",
  });

  const token = localStorage.getItem("token");

  const fetchCoupons = async () => {
    try {
      const { data } = await API.get("/coupons", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setCoupons(data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      await API.post("/coupons", form, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Coupon Created Successfully");

      setForm({
        code: "",
        discountType: "Flat",
        discountValue: "",
        minimumAmount: "",
        expiryDate: "",
      });

      fetchCoupons();
    } catch (error) {
      console.log(error);

      toast.error(
        error.response?.data?.message || "Failed to Create Coupon"
      );
    }
  };

  const deleteCoupon = async (id) => {
    if (!window.confirm("Delete Coupon?")) return;

    try {
      await API.delete(`/coupons/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Coupon Deleted Successfully");

      fetchCoupons();

    } catch (error) {
      console.log(error);

      toast.error(
        error.response?.data?.message || "Delete Failed"
      );
    }
  };

  const filteredCoupons = coupons.filter((coupon) =>
    coupon.code.toLowerCase().includes(search.toLowerCase())
    )
    .sort(
      (a, b) =>
        new Date(a.expiryDate) -
        new Date(b.expiryDate)
    );

  return (
    <div className="admin-page">
      <AdminSidebar />

      <div className="admin-content">
        <AdminHeader />

        <h1>🎟 Coupon Management</h1>

        <div className="coupon-count">
          Total Coupons : {coupons.length}
        </div>

        <form
          className="coupon-form"
          onSubmit={submitHandler}
        >
          <input
            placeholder="Coupon Code"
            value={form.code}
            onChange={(e) =>
              setForm({
                ...form,
                code: e.target.value,
              })
            }
          />

          <select
            value={form.discountType}
            onChange={(e) =>
              setForm({
                ...form,
                discountType: e.target.value,
              })
            }
          >
            <option>Flat</option>
            <option>Percentage</option>
          </select>

          <input
            type="number"
            placeholder="Discount"
            value={form.discountValue}
            onChange={(e) =>
              setForm({
                ...form,
                discountValue: e.target.value,
              })
            }
          />

          <input
            type="number"
            placeholder="Minimum Amount"
            value={form.minimumAmount}
            onChange={(e) =>
              setForm({
                ...form,
                minimumAmount: e.target.value,
              })
            }
          />

          <input
            type="date"
            value={form.expiryDate}
            onChange={(e) =>
              setForm({
                ...form,
                expiryDate: e.target.value,
              })
            }
          />

          <button type="submit">
            Create Coupon
          </button>
        </form>

        <input
          type="text"
          placeholder="🔍 Search Coupon..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="coupon-search"
        />

        <div className="coupon-table">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Type</th>
                <th>Value</th>
                <th>Min Order</th>
                <th>Expiry</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {coupons.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    <EmptyState
                      icon="🎟️"
                      title="No Coupons Found"
                      description="Create your first discount coupon."
                    />
                  </td>
                </tr>
              ) : (
                filteredCoupons.map((coupon) => (
                  <tr key={coupon._id}>
                    <td>{coupon.code}</td>
                    <td>{coupon.discountType}</td>
                    <td>
                      {coupon.discountType === "Flat"
                        ? `₹${coupon.discountValue}`
                        : `${coupon.discountValue}%`}
                    </td>
                    <td>₹{coupon.minimumAmount}</td>
                    <td>
                      {new Date(coupon.expiryDate).toLocaleDateString()}

                      <br />

                      {new Date(coupon.expiryDate) > new Date() ? (
                        <span className="active-badge">
                          Active
                        </span>
                      ) : (
                        <span className="expired-badge">
                          Expired
                        </span>
                      )}
                    </td>
                    <td>

                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(coupon.code);
                          toast.success("Coupon Copied");
                        }}
                      >
                        📋 Copy
                      </button>

                      <button
                        onClick={() => deleteCoupon(coupon._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default AdminCoupons;