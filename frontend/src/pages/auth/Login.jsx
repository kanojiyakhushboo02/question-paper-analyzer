import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { login as loginRequest } from "../../services/authService.js";
import InputField from "../../components/InputField.jsx";
import PasswordField from "../../components/PasswordField.jsx";
import Button from "../../components/Button.jsx";
import Alert from "../../components/Alert.jsx";

function validate(values) {
  const errors = {};

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  }

  return errors;
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState({ email: "", password: "" });
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  // Where to go after login: the page the student tried to open, or the dashboard
  const redirectTo = location.state?.from?.pathname || "/dashboard";
  // True when the student has just come from the Sign Up page
  const justRegistered = location.state?.registered;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
    if (serverError) {
      setServerError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);
    setServerError("");
    try {
      const student = await loginRequest({
        email: values.email,
        password: values.password,
        remember,
      });
      login(student); // save the student in AuthContext
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(err.message);
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="auth-title">Welcome back</h1>
      <p className="auth-subtitle">Log in to continue to your dashboard.</p>

      {justRegistered && !serverError && (
        <Alert type="success">Account created! Please log in.</Alert>
      )}
      {serverError && <Alert type="error">{serverError}</Alert>}

      <form onSubmit={handleSubmit} noValidate>
        <InputField
          label="Email"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          placeholder="you@example.com"
          error={errors.email}
          autoComplete="email"
        />

        <PasswordField
          label="Password"
          name="password"
          value={values.password}
          onChange={handleChange}
          placeholder="Enter your password"
          error={errors.password}
          autoComplete="current-password"
        />

        <div className="auth-row">
          <label className="checkbox">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Remember me
          </label>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        <Button type="submit" fullWidth disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </Button>
      </form>

      <p className="auth-footer-text">
        Don&apos;t have an account? <Link to="/signup">Sign Up</Link>
      </p>

      {/* TEMPORARY: remove in Phase 6 when the real backend exists */}
      <div className="note-box auth-demo">
        <strong>Demo account (temporary):</strong>
        <br />
        demo@student.com / Demo@1234
      </div>
    </>
  );
}