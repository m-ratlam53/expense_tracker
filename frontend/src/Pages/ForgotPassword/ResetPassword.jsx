import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const ResetPassword = () => {
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const email = localStorage.getItem("resetEmail");
  const otp = localStorage.getItem("otp");

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      await axios.post("/api/auth/reset-password", {
        email,
        otp,
        newPassword,
      });
      setMsg("Password reset successfully! Redirecting...");
      localStorage.removeItem("otp");
      localStorage.removeItem("resetEmail");
      setTimeout(() => navigate("/login"), 1000);
    } catch (error) {
      setMsg(error.response?.data?.message || "Failed to reset password");
    }
  };

  return (
    <div className="flex flex-col items-center p-6">
      <h2 className="text-xl font-bold mb-4">Reset Password</h2>
      <form onSubmit={handleReset} className="flex flex-col gap-4 w-80">
        <input
          type="password"
          required
          placeholder="Enter new password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="p-2 rounded"
        />
        <button type="submit" className="bg-purple-600 text-white p-2 rounded">
          Reset Password
        </button>
        {msg && <p className="text-sm text-center">{msg}</p>}
      </form>
    </div>
  );
};

export default ResetPassword;
