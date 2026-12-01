import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import "./Register.css";

const Register = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const submitHandler = async (e) => {
    e.preventDefault();

    if (!name || !email || !password) {
      alert("Please fill all fields");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    try {
      setLoading(true);

      const { data } = await API.post("/auth/register", {
        name,
        email,
        password,
      });

      alert(data.message || "Registration Successful");

      navigate("/login");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Registration Failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
   <>
  <Navbar />

    <div className="register-page">

      <div className="register-card">

        <div className="register-left">

          <div className="register-brand">

            <div className="brand-badge">
              ⚡ 10 Minute Delivery
            </div>

            <h1>
              blink<span>it</span>
            </h1>

            <h2>Groceries in minutes!</h2>

            <p>
              Create your account and start
              shopping with lightning fast
              delivery at your doorstep.
            </p>

            <img
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=900"
              alt="Groceries"
            />

          </div>

        </div>

        <div className="register-right">

          <h1>Create Account</h1>

          <p className="subtitle">
            Join and start shopping today
          </p>

          <form onSubmit={submitHandler}>

            <input
              className="register-input"
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e)=>setName(e.target.value)}
            />

            <input
              className="register-input"
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e)=>setEmail(e.target.value)}
            />

            <input
              className="register-input"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e)=>setPassword(e.target.value)}
            />

            <label className="show-password">

              <input
                type="checkbox"
                checked={showPassword}
                onChange={() =>
                  setShowPassword(!showPassword)
                }
              />

              Show Password

            </label>

            <button
              className="register-btn"
              type="submit"
              disabled={loading}
            >

              {
                loading
                ? "Creating..."
                : "Create Account"
              }

            </button>

          </form>

          <div className="divider">

            <span>OR</span>

          </div>

          <button className="google-btn">

            Continue with Google

          </button>

          <p className="bottom-text">

            Already have an account?

            <Link to="/login">

              Login

            </Link>

          </p>

        </div>

      </div>

    </div>

  </>
  );
};

export default Register;