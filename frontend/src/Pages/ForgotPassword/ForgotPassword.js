import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import { Container } from "react-bootstrap";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSent, setIsSent] = useState(false); // 👈 NEW: Track if OTP sent successfully
  const navigate = useNavigate();

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post("https://spendwise-8rk4.onrender.com/api/auth/send-otp", { email });
      setMsg("OTP sent! Check your email.");
      localStorage.setItem("resetEmail", email);
      sessionStorage.setItem("canAccessOtp", "true");
      setIsSent(true); // 👈 Disable button permanently after success
      setTimeout(() => navigate("/verify-otp"), 1000);
    } catch (error) {
      setMsg(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <Container style={{ position: "relative", zIndex: "2" }}>
        <div className="d-flex justify-content-center align-items-center centered-page">
          <div className="bg-white p-4 shadow rounded w-100" style={{ maxWidth: "400px" }}>
            <h2 className="text-center mb-4">Forgot Password</h2>
            <form onSubmit={handleSendOTP} className="d-flex flex-column gap-3">
              <input
                type="email"
                required
                placeholder="Enter your registered email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSent} // Optional: also disable email field after success
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || isSent} // 👈 Disabled on load or after success
              >
                {loading ? "Sending OTP..." : isSent ? "OTP Sent" : "Send OTP"}
              </button>
              {msg && <p className="text-sm text-center mt-2">{msg}</p>}
            </form>
          </div>
        </div>
      </Container>
    </>
  );
};

export default ForgotPassword;
