import React, { useState } from "react";
import axios from "axios";
import { Button, Form } from "react-bootstrap";
import { loginAPI, verifyEmailAPI } from "../utils/ApiRequest";

// Last step of registration. The password stays in memory only, because the
// server needs it together with the emailed code.
const VerifyEmail = ({ email, password, onVerified }) => {
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState(`Enter the 6-digit code we sent to ${email}`);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await axios.post(verifyEmailAPI, { email, password, otp: otp.trim() });
      onVerified(data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  // Logging in to an unverified account emails a new code
  const handleResend = async () => {
    setBusy(true);
    try {
      const { data } = await axios.post(loginAPI, { email, password });
      onVerified(data); // already verified, for example in another tab
    } catch (error) {
      setMessage(
        error.response?.data?.needsVerification
          ? "Check your email for the latest code. A new one can be sent once a minute."
          : error.response?.data?.message || "Something went wrong. Please try again."
      );
      setBusy(false);
    }
  };

  return (
    <Form className="auth-form" onSubmit={handleSubmit}>
      <Form.Group controlId="formEmailCode" className="mt-3">
        <Form.Label className="text-white text-break">{message}</Form.Label>
        <Form.Control
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="6-digit code"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          required
        />
      </Form.Group>
      <div className="mt-4 d-flex flex-column align-items-center">
        <Button type="submit" disabled={busy}>Verify email</Button>
        <Button variant="link" className="text-white mt-2" onClick={handleResend} disabled={busy}>
          Resend code
        </Button>
      </div>
    </Form>
  );
};

export default VerifyEmail;
