import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import "./Login.css";
import { toast } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const { data } = await API.post("/auth/login", {
        email,
        password,
      });

      localStorage.setItem(
        "userInfo",
        JSON.stringify(data.user)
      );

      localStorage.setItem(
        "token",
        data.token
      );

      toast.success("Login Successful");

      if (data.user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (error) {
      console.log(error);

      toast.error(
        error?.response?.data?.message || "Login Failed"
      );
    }
  };

  return (
    <>
      <Navbar />

      <div className="login-page">

        <div className="login-card">
          <div className="login-left">

           <div className="login-brand">
            <div className="brand-badge">⚡ 10 Minute Delivery</div>

            <h1>
              blink<span>it</span>
            </h1>

            <p>
              Groceries, fruits, vegetables,
              snacks and daily essentials
              delivered to your doorstep in minutes.
            </p>

            <img
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=900"
              alt="Groceries"
            />
            </div>
          </div>

          <form
              onSubmit={handleLogin}
              className="login-right"
            >
            <h2>Login</h2>

            <p className="login-subtitle">
              Welcome back! Login to continue shopping.
            </p>

            <input
              className="login-input"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e)=>setEmail(e.target.value)}
            />

            <input
              className="login-input"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e)=>setPassword(e.target.value)}
            />

            <div className="forgot-link">
              <Link to="/forgot-password">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              className="login-btn"
            >
              Login
            </button>

            <p className="register-text">
              New to Blinkit?{" "}
              <Link to="/register">
                Create Account
              </Link>
            </p>
          </form>
        </div>
      </div>
    </>
  );
};

export default Login;