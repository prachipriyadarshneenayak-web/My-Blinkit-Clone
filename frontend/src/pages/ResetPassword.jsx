import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { toast } from "react-toastify";

const ResetPassword = () => {
  const { token } = useParams();

  const navigate = useNavigate();

  const [password, setPassword] = useState("");

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      const { data } = await API.post(
        `/auth/reset-password/${token}`,
        { password }
      );

      toast.success(data.message);

      navigate("/login");

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Reset Failed"
      );
    }
  };

  return (
    <div className="auth-page">
      <form
        className="auth-form"
        onSubmit={submitHandler}
      >
        <h1>Reset Password</h1>

        <input
          type="password"
          placeholder="New Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          required
        />

        <button type="submit">
          Update Password
        </button>
      </form>
    </div>
  );
};

export default ResetPassword;