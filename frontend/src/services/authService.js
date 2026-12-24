import api, { getApiErrorMessage } from "./api.js";

export async function signup(studentData) {
  try {
    const response = await api.post("/api/auth/register", studentData);
    return response.data;
  } catch (err) {
    throw new Error(getApiErrorMessage(err, "Registration failed."), {
      cause: err,
    });
  }
}

export async function login({ email, password, remember = false }) {
  try {
    const response = await api.post("/api/auth/login", {
      email,
      password,
      remember,
    });
    return response.data;
  } catch (err) {
    throw new Error(getApiErrorMessage(err, "Login failed."), { cause: err });
  }
}

export async function fetchCurrentStudent() {
  try {
    const response = await api.get("/api/auth/me");
    return response.data.student;
  } catch (err) {
    throw new Error(getApiErrorMessage(err, "Session expired."), {
      cause: err,
    });
  }
}

export async function forgotPassword(email) {
  try {
    const response = await api.post("/api/auth/forgot-password", { email });
    return response.data;
  } catch (err) {
    throw new Error(getApiErrorMessage(err, "Request failed."), { cause: err });
  }
}

export async function resetPassword({ token, newPassword }) {
  try {
    const response = await api.post("/api/auth/reset-password", {
      token,
      newPassword,
    });
    return response.data;
  } catch (err) {
    throw new Error(getApiErrorMessage(err, "Failed to reset password."), {
      cause: err,
    });
  }
}

export async function getProfile() {
  try {
    const response = await api.get("/api/profile");
    return response.data.student;
  } catch (err) {
    throw new Error(getApiErrorMessage(err, "Failed to load profile."), {
      cause: err,
    });
  }
}

export async function updateProfile(payload) {
  try {
    const response = await api.put("/api/profile", payload);
    return response.data;
  } catch (err) {
    throw new Error(getApiErrorMessage(err, "Failed to update profile."), {
      cause: err,
    });
  }
}
