import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import { Container } from "react-bootstrap";

const VerifyOTP = () => {
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");
  const email = localStorage.getItem("resetEmail");
  const navigate = useNavigate();

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      await axios.post("https://spendwise-8rk4.onrender.com/api/auth/verify-otp", { email, otp });
      setMsg("OTP Verified!");
      localStorage.setItem("otp", otp);
      sessionStorage.setItem("canAccessReset", "true");
      setTimeout(() => navigate("/reset-password"), 1000);
    } catch (error) {
      setMsg(error.response?.data?.message || "Invalid OTP");
    }
  };

  return (
    <>
    <Header/>
    <Container style={{ position: "relative", zIndex: "2 !important" }}>
    <div className="d-flex justify-content-center align-items-center centered-page">
      <div className="bg-white p-4 shadow rounded w-100" style={{ maxWidth: "400px" }}>
        <h2 className="text-center mb-4">Verify OTP</h2>
        <form onSubmit={handleVerify} className="d-flex flex-column gap-3">
          <input
            type="text"
            required
            placeholder="Enter the 6-digit OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="form-control"
          />
          <button type="submit" className="btn btn-success">Verify OTP</button>
          {msg && <p className="text-sm text-center mt-2">{msg}</p>}
        </form>
      </div>
    </div>
    </Container>
    </>
  );
};

export default VerifyOTP;
