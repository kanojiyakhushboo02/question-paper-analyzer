import bcrypt from "bcryptjs";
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

export async function getProfile(req, res) {
  res.json({ student: sanitizeStudent(req.student) });
}

export async function updateProfile(req, res, next) {
  try {
    const {
      name,
      college,
      course,
      semester,
      currentPassword,
      newPassword,
    } = req.body;

    const student = await Student.findById(req.student._id).select("+password");
    if (!student) {
      return res.status(404).json({ message: "Student profile not found." });
    }

    if (name !== undefined) {
      if (!name.trim() || name.trim().length < 2) {
        return res.status(400).json({ message: "Full name must be at least 2 characters." });
      }
      student.name = name.trim();
    }

    if (college !== undefined) {
      student.college = String(college).trim();
    }
    if (course !== undefined) {
      student.course = String(course).trim();
    }
    if (semester !== undefined) {
      student.semester = String(semester).trim();
    }

    let passwordUpdated = false;
    if (newPassword !== undefined && newPassword !== "") {
      if (!currentPassword) {
        return res.status(400).json({
          message: "Current password is required to set a new password.",
        });
      }

      const isCurrentValid = await bcrypt.compare(currentPassword, student.password);
      if (!isCurrentValid) {
        return res.status(400).json({ message: "Current password is incorrect." });
      }

      if (
        newPassword.length < 8 ||
        !/[A-Za-z]/.test(newPassword) ||
        !/\d/.test(newPassword)
      ) {
        return res.status(400).json({
          message:
            "New password must be at least 8 characters and contain at least one letter and one number.",
        });
      }

      student.password = await bcrypt.hash(newPassword, 10);
      passwordUpdated = true;
    }

    await student.save();

    res.json({
      message: passwordUpdated
        ? "Password updated successfully."
        : "Profile updated successfully.",
      student: sanitizeStudent(student),
    });
  } catch (err) {
    next(err);
  }
}
