import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../../services/authService.js";
import InputField from "../../components/InputField.jsx";
import PasswordField from "../../components/PasswordField.jsx";
import SelectField from "../../components/SelectField.jsx";
import Button from "../../components/Button.jsx";
import Alert from "../../components/Alert.jsx";

const emptyForm = {
  name: "",
  email: "",
  college: "",
  course: "",
  semester: "",
  password: "",
  confirmPassword: "",
};

// Semester 1 to 8
const semesterOptions = Array.from({ length: 8 }, (_, i) => ({
  value: String(i + 1),
  label: `Semester ${i + 1}`,
}));

function validate(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = "Full name is required.";
  } else if (values.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.college.trim()) {
    errors.college = "College name is required.";
  }

  if (!values.course.trim()) {
    errors.course = "Course is required.";
  }

  if (!values.semester) {
    errors.semester = "Please select your semester.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
    errors.password = "Password must contain at least one letter and one number.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

export default function Signup() {
  const navigate = useNavigate();

  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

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
      // Send only what the backend needs (not confirmPassword)
      await signup({
        name: values.name.trim(),
        email: values.email.trim(),
        college: values.college.trim(),
        course: values.course.trim(),
        semester: values.semester,
        password: values.password,
      });
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setServerError(err.message);
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="auth-title">Create your account</h1>
      <p className="auth-subtitle">
        Sign up to upload and analyze your question papers.
      </p>

      {serverError && <Alert type="error">{serverError}</Alert>}

      <form onSubmit={handleSubmit} noValidate>
        <InputField
          label="Full Name"
          name="name"
          value={values.name}
          onChange={handleChange}
          placeholder="Your full name"
          error={errors.name}
          autoComplete="name"
        />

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

        <InputField
          label="College Name"
          name="college"
          value={values.college}
          onChange={handleChange}
          placeholder="Your college name"
          error={errors.college}
        />

        <div className="form-row">
          <InputField
            label="Course"
            name="course"
            value={values.course}
            onChange={handleChange}
            placeholder="e.g. MCA"
            error={errors.course}
          />
          <SelectField
            label="Semester"
            name="semester"
            value={values.semester}
            onChange={handleChange}
            options={semesterOptions}
            placeholder="Select semester"
            error={errors.semester}
          />
        </div>

        <div className="form-row">
          <PasswordField
            label="Password"
            name="password"
            value={values.password}
            onChange={handleChange}
            placeholder="Create a password"
            hint="At least 8 characters, with a letter and a number."
            error={errors.password}
            autoComplete="new-password"
          />
          <PasswordField
            label="Confirm Password"
            name="confirmPassword"
            value={values.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your password"
            error={errors.confirmPassword}
            autoComplete="new-password"
          />
        </div>

        <Button type="submit" fullWidth disabled={loading}>
          {loading ? "Creating account..." : "Sign Up"}
        </Button>
      </form>

      <p className="auth-footer-text">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </>
  );
}