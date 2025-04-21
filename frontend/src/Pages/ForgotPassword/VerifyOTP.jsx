import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const VerifyOTP = () => {
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");
  const email = localStorage.getItem("resetEmail");
  const navigate = useNavigate();

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      await axios.post("/api/auth/verify-otp", { email, otp });
      setMsg("OTP Verified!");
      localStorage.setItem("otp", otp);
      setTimeout(() => navigate("/reset-password"), 1000);
    } catch (error) {
      setMsg(error.response?.data?.message || "Invalid OTP");
    }
  };

  return (
    <div className="flex flex-col items-center p-6">
      <h2 className="text-xl font-bold mb-4">Verify OTP</h2>
      <form onSubmit={handleVerify} className="flex flex-col gap-4 w-80">
        <input
          type="text"
          required
          placeholder="Enter the 6-digit OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          className="p-2 rounded"
        />
        <button type="submit" className="bg-green-500 text-white p-2 rounded">
          Verify OTP
        </button>
        {msg && <p className="text-sm text-center">{msg}</p>}
      </form>
    </div>
  );
};

export default VerifyOTP;
