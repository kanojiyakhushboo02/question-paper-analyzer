import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Student from "../models/Student.js";

function sanitizeStudent(student) {
  return {
    id: student._id,
    name: student.name,
    email: student.email,
    college: student.college || "",
    course: student.course || "",
    semester: student.semester || "",
    createdAt: student.createdAt,
  };
}

function signToken(studentId, remember = false) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not configured.");
  }
  return jwt.sign({ id: studentId }, secret, {
    expiresIn: remember ? "30d" : "7d",
  });
}

export async function register(req, res, next) {
  try {
    const { name, email, password, college = "", course = "", semester = "" } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ message: "Full name must be at least 2 characters." });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: "Please provide a valid email address." });
    }
    if (!password || password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return res.status(400).json({
        message: "Password must be at least 8 characters and include a letter and a number.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await Student.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        message: "This email is already registered. Please log in.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const student = await Student.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      college: String(college).trim(),
      course: String(course).trim(),
      semester: String(semester).trim(),
    });

    res.status(201).json({
      message: "Account created successfully.",
      student: sanitizeStudent(student),
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password, remember = false } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const student = await Student.findOne({ email: normalizedEmail }).select("+password");
    if (!student) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = signToken(student._id, Boolean(remember));
    res.json({
      message: "Login successful.",
      token,
      student: sanitizeStudent(student),
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  res.json({ student: sanitizeStudent(req.student) });
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: "Please provide a valid email address." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const student = await Student.findOne({ email: normalizedEmail });

    if (student) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      student.resetPasswordTokenHash = tokenHash;
      student.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
      await student.save();

      if (process.env.NODE_ENV !== "production") {
        console.info(
          `[Auth] Password reset token generated for ${normalizedEmail} (expires in 15 min).`
        );
      }
    }

    res.json({
      message:
        "If an account with that email exists, a password reset request has been recorded. Email delivery requires SMTP configuration.",
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ message: "Reset token and new password are required." });
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      return res.status(400).json({
        message: "Password must be at least 8 characters and include a letter and a number.",
      });
    }

    const tokenHash = crypto.createHash("sha256").update(String(token)).digest("hex");
    const student = await Student.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    }).select("+password +resetPasswordTokenHash +resetPasswordExpires");

    if (!student) {
      return res.status(400).json({ message: "Reset token is invalid or has expired." });
    }

    student.password = await bcrypt.hash(newPassword, 10);
    student.resetPasswordTokenHash = undefined;
    student.resetPasswordExpires = undefined;
    await student.save();

    res.json({ message: "Password has been reset successfully. You can now log in." });
  } catch (err) {
    next(err);
  }
}
