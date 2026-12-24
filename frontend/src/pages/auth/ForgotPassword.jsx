import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../../services/authService.js";
import InputField from "../../components/InputField.jsx";
import Button from "../../components/Button.jsx";
import Alert from "../../components/Alert.jsx";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [serverMessage, setServerMessage] = useState("");

  const handleChange = (e) => {
    setEmail(e.target.value);
    setError("");
    if (status === "success" || status === "error") {
      setStatus("idle");
      setServerMessage("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setError("Email is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setStatus("sending");
    try {
      const data = await forgotPassword(email.trim());
      setEmail("");
      setServerMessage(data.message);
      setStatus("success");
    } catch (err) {
      setServerMessage(err.message || "Something went wrong. Please try again later.");
      setStatus("error");
    }
  };

  return (
    <>
      <h1 className="auth-title">Forgot password?</h1>
      <p className="auth-subtitle">
        Enter your registered email to request a password reset.
      </p>

      {status === "success" && (
        <Alert type="success">
          {serverMessage ||
            "If this email is registered, a password reset request has been recorded."}
        </Alert>
      )}
      {status === "error" && (
        <Alert type="error">
          {serverMessage || "Something went wrong. Please try again later."}
        </Alert>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <InputField
          label="Registered Email"
          name="email"
          type="email"
          value={email}
          onChange={handleChange}
          placeholder="you@example.com"
          error={error}
          autoComplete="email"
        />

        <Button type="submit" fullWidth disabled={status === "sending"}>
          {status === "sending" ? "Submitting..." : "Request Password Reset"}
        </Button>
      </form>

      <p className="auth-footer-text">
        <Link to="/login">&larr; Back to Login</Link>
      </p>
    </>
  );
}
