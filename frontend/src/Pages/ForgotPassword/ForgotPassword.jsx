import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const handleSendOTP = async (e) => {
    e.preventDefault();
    try {
      await axios.post("/api/auth/send-otp", { email });
      setMsg("OTP sent! Check your email.");
      localStorage.setItem("resetEmail", email); // store email for next steps
      setTimeout(() => navigate("/verify-otp"), 1000);
    } catch (error) {
      setMsg(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="flex flex-col items-center p-6">
      <h2 className="text-xl font-bold mb-4">Forgot Password</h2>
      <form onSubmit={handleSendOTP} className="flex flex-col gap-4 w-80">
        <input
          type="email"
          required
          placeholder="Enter your registered email"
          className="p-2 rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className="bg-blue-500 text-white p-2 rounded">
          Send OTP
        </button>
        {msg && <p className="text-sm text-center">{msg}</p>}
      </form>
    </div>
  );
};

export default ForgotPassword;
