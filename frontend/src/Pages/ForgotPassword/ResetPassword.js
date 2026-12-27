import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import { Container } from "react-bootstrap";

const ResetPassword = () => {
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const email = localStorage.getItem("resetEmail");
  const otp = localStorage.getItem("otp");

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      await axios.post("https://spendwise-8rk4.onrender.com/api/auth/reset-password", {
        email,
        otp,
        newPassword,
      });
      setMsg("Password reset successfully! Redirecting...");
      localStorage.removeItem("otp");
      localStorage.removeItem("resetEmail");
      sessionStorage.removeItem("canAccessOtp");
      sessionStorage.removeItem("canAccessReset");
      setTimeout(() => navigate("/login"), 1000);
    } catch (error) {
      setMsg(error.response?.data?.message || "Failed to reset password");
    }
  };

  return (
    <>
    <Header/>
    <Container style={{ position: "relative", zIndex: "2 !important" }}>
    <div className="d-flex justify-content-center align-items-center centered-page">
      <div className="bg-white p-4 shadow rounded w-100" style={{ maxWidth: "400px" }}>
        <h2 className="text-center mb-4">Reset Password</h2>
        <form onSubmit={handleReset} className="d-flex flex-column gap-3">
          <input
            type="password"
            required
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="form-control"
          />
          <button type="submit" className="btn btn-success">Reset Password</button>
          {msg && <p className="text-sm text-center mt-2">{msg}</p>}
        </form>
      </div>
    </div>
    </Container>
    </>
  );
};

export default ResetPassword;
