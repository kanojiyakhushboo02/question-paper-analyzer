import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Save, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { updateProfile } from "../../services/authService.js";
import InputField from "../../components/InputField.jsx";
import PasswordField from "../../components/PasswordField.jsx";
import SelectField from "../../components/SelectField.jsx";
import Button from "../../components/Button.jsx";
import Alert from "../../components/Alert.jsx";

const semesterOptions = Array.from({ length: 8 }, (_, i) => ({
  value: String(i + 1),
  label: `Semester ${i + 1}`,
}));

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [profileValues, setProfileValues] = useState({
    name: user?.name || "",
    college: user?.college || "",
    course: user?.course || "",
    semester: user?.semester || "",
  });
  const [profileStatus, setProfileStatus] = useState({ type: "", message: "" });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordValues, setPasswordValues] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordStatus, setPasswordStatus] = useState({ type: "", message: "" });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileStatus({ type: "", message: "" });

    if (!profileValues.name.trim() || profileValues.name.trim().length < 2) {
      setProfileStatus({
        type: "error",
        message: "Full name must be at least 2 characters.",
      });
      return;
    }

    setSavingProfile(true);
    try {
      const data = await updateProfile({
        name: profileValues.name.trim(),
        college: profileValues.college.trim(),
        course: profileValues.course.trim(),
        semester: profileValues.semester,
      });
      updateUser(data.student);
      setProfileStatus({ type: "success", message: data.message });
    } catch (err) {
      setProfileStatus({ type: "error", message: err.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordStatus({ type: "", message: "" });

    if (!passwordValues.currentPassword) {
      setPasswordStatus({
        type: "error",
        message: "Please enter your current password.",
      });
      return;
    }
    if (
      passwordValues.newPassword.length < 8 ||
      !/[A-Za-z]/.test(passwordValues.newPassword) ||
      !/\d/.test(passwordValues.newPassword)
    ) {
      setPasswordStatus({
        type: "error",
        message:
          "New password must be at least 8 characters and include a letter and a number.",
      });
      return;
    }
    if (passwordValues.newPassword !== passwordValues.confirmPassword) {
      setPasswordStatus({
        type: "error",
        message: "New passwords do not match.",
      });
      return;
    }

    setSavingPassword(true);
    try {
      const data = await updateProfile({
        currentPassword: passwordValues.currentPassword,
        newPassword: passwordValues.newPassword,
      });
      setPasswordValues({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordStatus({ type: "success", message: data.message });
    } catch (err) {
      setPasswordStatus({ type: "error", message: err.message });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <>
      <div
        className="page-head"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h1>Student Profile</h1>
          <p>Manage your account information and password.</p>
        </div>

        <Button variant="danger" onClick={handleLogout}>
          <LogOut size={16} />
          Logout
        </Button>
      </div>

      <div className="profile-grid">
        <div className="card">
          <h2 style={{ fontSize: "1.15rem", marginBottom: "16px" }}>
            Edit Profile
          </h2>

          {profileStatus.message && (
            <Alert type={profileStatus.type}>{profileStatus.message}</Alert>
          )}

          <form onSubmit={handleProfileSubmit} noValidate>
            <InputField
              label="Full Name"
              name="name"
              value={profileValues.name}
              onChange={(e) =>
                setProfileValues({ ...profileValues, name: e.target.value })
              }
            />

            <InputField
              label="Email Address"
              name="email"
              type="email"
              value={user?.email || ""}
              disabled
              readOnly
            />

            <InputField
              label="College Name"
              name="college"
              value={profileValues.college}
              onChange={(e) =>
                setProfileValues({ ...profileValues, college: e.target.value })
              }
              placeholder="Your college name"
            />

            <div className="form-row">
              <InputField
                label="Course"
                name="course"
                value={profileValues.course}
                onChange={(e) =>
                  setProfileValues({ ...profileValues, course: e.target.value })
                }
                placeholder="e.g. MCA"
              />

              <SelectField
                label="Semester"
                name="semester"
                value={profileValues.semester}
                onChange={(e) =>
                  setProfileValues({
                    ...profileValues,
                    semester: e.target.value,
                  })
                }
                options={semesterOptions}
                placeholder="Select semester"
              />
            </div>

            <Button type="submit" disabled={savingProfile}>
              <Save size={16} />
              {savingProfile ? "Saving Changes..." : "Save Profile"}
            </Button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ fontSize: "1.15rem", marginBottom: "16px" }}>
            Change Password
          </h2>

          {passwordStatus.message && (
            <Alert type={passwordStatus.type}>{passwordStatus.message}</Alert>
          )}

          <form onSubmit={handlePasswordSubmit} noValidate>
            <PasswordField
              label="Current Password"
              name="currentPassword"
              value={passwordValues.currentPassword}
              onChange={(e) =>
                setPasswordValues({
                  ...passwordValues,
                  currentPassword: e.target.value,
                })
              }
              placeholder="Enter current password"
              autoComplete="current-password"
            />

            <PasswordField
              label="New Password"
              name="newPassword"
              value={passwordValues.newPassword}
              onChange={(e) =>
                setPasswordValues({
                  ...passwordValues,
                  newPassword: e.target.value,
                })
              }
              placeholder="Enter new password"
              hint="At least 8 characters, with a letter and a number."
              autoComplete="new-password"
            />

            <PasswordField
              label="Confirm New Password"
              name="confirmPassword"
              value={passwordValues.confirmPassword}
              onChange={(e) =>
                setPasswordValues({
                  ...passwordValues,
                  confirmPassword: e.target.value,
                })
              }
              placeholder="Re-enter new password"
              autoComplete="new-password"
            />

            <Button type="submit" disabled={savingPassword}>
              <ShieldCheck size={16} />
              {savingPassword ? "Updating Password..." : "Update Password"}
            </Button>
          </form>
        </div>
      </div>
    </>
  );
}
