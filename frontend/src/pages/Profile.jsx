import { useEffect, useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import "./Profile.css";

const Profile = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [avatar, setAvatar] = useState("");
  const [image, setImage] = useState(null);

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");

      const { data } = await API.get(
        "/auth/profile",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setName(data.name);
      setEmail(data.email);
      setAvatar(data.avatar);
    } catch (error) {
      console.log(error);
    }
  };

  const updateProfile = async () => {
    try {
      const token = localStorage.getItem("token");

      await API.put(
        "/auth/profile",
        {
          name,
          email,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const userInfo = JSON.parse(localStorage.getItem("userInfo"));
      if (userInfo) {
        userInfo.name = name;
        userInfo.email = email;
        localStorage.setItem("userInfo", JSON.stringify(userInfo));
      }

      alert("Profile Updated Successfully!");
      window.location.reload();
    } catch (error) {
      console.log(error);
      alert("Update Failed");
    }
  };

  const uploadAvatar = async () => {
    if (!image) return;

    try {
      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("image", image);

      const { data } = await API.put(
        "/users/avatar",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

      setAvatar(data.avatar);

      const userInfo = JSON.parse(
        localStorage.getItem("userInfo")
      );

      userInfo.avatar = data.avatar;

      localStorage.setItem(
        "userInfo",
        JSON.stringify(userInfo)
      );

      alert("Avatar Updated");
    } catch (error) {
      console.log(error);
      alert("Upload Failed");
    }
  };

  const changePassword = async () => {
    try {
      const token = localStorage.getItem("token");

      await API.put(
        "/auth/change-password",
        {
          currentPassword,
          newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Password Changed");

      setCurrentPassword("");
      setNewPassword("");
    } catch (error) {
      console.log(error);
      alert("Password Change Failed");
    }
  };

  return (
    <>
      <Navbar />

      <div className="profile-page">
        <div className="profile-card">
          <h1 className="profile-title">
            My Profile
          </h1>

          <div className="avatar-section">
            <img
              src={
                avatar ||
                "https://via.placeholder.com/120"
              }
              alt="Avatar"
              className="avatar-img"
              loading="lazy"
              onError={(e) => {
                e.target.src =
                  "https://via.placeholder.com/120";
              }}
            />

            <input
              className="file-input"
              type="file"
              accept="image/*"
              onChange={(e) =>
                setImage(e.target.files[0])
              }
            />

            <button
              className="profile-btn"
              onClick={uploadAvatar}
            >
              Upload Avatar
            </button>
          </div>

          <input
            className="profile-input"
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
          />

          <input
            className="profile-input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />

          <button
            className="profile-btn"
            onClick={updateProfile}
          >
            Update Profile
          </button>

          <hr className="profile-divider" />

          <h2 className="section-title">
            Change Password
          </h2>

          <input
            className="profile-input"
            type="password"
            placeholder="Current Password"
            value={currentPassword}
            onChange={(e) =>
              setCurrentPassword(
                e.target.value
              )
            }
          />

          <input
            className="profile-input"
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) =>
              setNewPassword(
                e.target.value
              )
            }
          />

          <button
            className="profile-btn"
            onClick={changePassword}
          >
            Change Password
          </button>
        </div>
      </div>
    </>
  );
};

export default Profile;