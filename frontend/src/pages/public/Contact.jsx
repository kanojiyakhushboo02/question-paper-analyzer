import { useState } from "react";
import api, { getApiErrorMessage } from "../../services/api.js";
import InputField from "../../components/InputField.jsx";
import Button from "../../components/Button.jsx";
import Alert from "../../components/Alert.jsx";

const emptyForm = { name: "", email: "", subject: "", message: "" };

// Checks every field and returns an object like { email: "Email is required." }
function validate(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = "Name is required.";
  } else if (values.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.subject.trim()) {
    errors.subject = "Subject is required.";
  }

  if (!values.message.trim()) {
    errors.message = "Message is required.";
  } else if (values.message.trim().length < 10) {
    errors.message = "Message must be at least 10 characters.";
  }

  return errors;
}

export default function Contact() {
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
    // Remove the error for this field as soon as the student edits it
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
    if (status === "success" || status === "error") {
      setStatus("idle");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return; // stop here, the errors are shown under the fields
    }

    setStatus("sending");
    try {
      await api.post("/api/contact", {
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      });

      setValues(emptyForm);
      setStatus("success");
    } catch (err) {
      setStatus(getApiErrorMessage(err, "Something went wrong. Please try again later."));
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1>Contact Us</h1>
          <p>
            Have a question or feedback about PaperAnalyzer? Send us a message.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container contact-wrap">
          <div className="card">
            {status === "success" && (
              <Alert type="success">
                Thank you! Your message has been submitted.
              </Alert>
            )}
            {status !== "idle" && status !== "sending" && status !== "success" && (
              <Alert type="error">{status}</Alert>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <InputField
                label="Name"
                name="name"
                value={values.name}
                onChange={handleChange}
                placeholder="Your full name"
                error={errors.name}
              />
              <InputField
                label="Email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                placeholder="you@example.com"
                error={errors.email}
              />
              <InputField
                label="Subject"
                name="subject"
                value={values.subject}
                onChange={handleChange}
                placeholder="What is this about?"
                error={errors.subject}
              />
              <InputField
                label="Message"
                name="message"
                multiline
                value={values.message}
                onChange={handleChange}
                placeholder="Write your message here"
                error={errors.message}
              />

              <Button type="submit" disabled={status === "sending"}>
                {status === "sending" ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}