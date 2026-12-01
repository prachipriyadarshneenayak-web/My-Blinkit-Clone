import { useState } from "react";
import { toast } from "react-toastify";
import API from "../api/axios";
import { Link } from "react-router-dom";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      const { data } = await API.post(
        "/auth/forgot-password",
        { email }
      );

      toast.success(data.message);
      setEmail("");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Something went wrong"
      );
    }
  };

  return (
    <div className="auth-page">
      <form
        className="auth-form"
        onSubmit={submitHandler}
      >
        <h1>Forgot Password</h1>

        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          required
        />

        <button type="submit">
          Send Reset Link
        </button>

        <Link to="/login">
          Back to Login
        </Link>
      </form>
    </div>
  );
};

export default ForgotPassword;