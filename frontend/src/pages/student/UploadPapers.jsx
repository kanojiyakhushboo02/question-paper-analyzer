import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Upload } from "lucide-react";
import { uploadPaper } from "../../services/paperService.js";
import FileUpload from "../../components/FileUpload.jsx";
import InputField from "../../components/InputField.jsx";
import SelectField from "../../components/SelectField.jsx";
import Button from "../../components/Button.jsx";
import Alert from "../../components/Alert.jsx";

const semesterOptions = Array.from({ length: 8 }, (_, i) => ({
  value: String(i + 1),
  label: `Semester ${i + 1}`,
}));

export default function UploadPapers() {
  const [file, setFile] = useState(null);
  const [subject, setSubject] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [semester, setSemester] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [fileError, setFileError] = useState("");
  const [serverError, setServerError] = useState("");
  const [successInfo, setSuccessInfo] = useState(null);
  const [uploading, setUploading] = useState(false);

  const validate = () => {
    const errors = {};
    if (!subject.trim() || subject.trim().length < 2) {
      errors.subject = "Subject name is required (at least 2 characters).";
    }
    const yr = Number(year);
    if (!year.trim() || !Number.isInteger(yr) || yr < 1990 || yr > 2100) {
      errors.year = "Enter a valid 4-digit academic year (1990–2100).";
    }
    if (!file) {
      setFileError("Please select a PDF file to upload.");
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    setSuccessInfo(null);

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0 || !file) {
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("subject", subject.trim());
    formData.append("year", year.trim());
    if (semester) {
      formData.append("semester", semester);
    }

    setUploading(true);
    try {
      const data = await uploadPaper(formData);
      setSuccessInfo(data);
      setFile(null);
      setSubject("");
      setSemester("");
      setFieldErrors({});
      setFileError("");
    } catch (err) {
      setServerError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <h1>Upload Question Paper</h1>
        <p>
          Upload text-based PDF question papers. Questions are extracted
          automatically for repeated-question analysis.
        </p>
      </div>

      {serverError && <Alert type="error">{serverError}</Alert>}
      {fileError && !serverError && <Alert type="error">{fileError}</Alert>}
      {successInfo && (
        <Alert type="success">
          <span>
            {successInfo.message}{" "}
            <Link to="/papers" style={{ fontWeight: 700, textDecoration: "underline" }}>
              View Uploaded Papers
            </Link>
          </span>
        </Alert>
      )}

      <div className="upload-grid">
        <div className="card">
          <form onSubmit={handleSubmit} noValidate>
            <div style={{ marginBottom: "20px" }}>
              <FileUpload
                file={file}
                onFileSelect={(picked) => {
                  setFile(picked);
                  setFileError("");
                  setServerError("");
                  setSuccessInfo(null);
                }}
                onClearFile={() => {
                  setFile(null);
                  setFileError("");
                }}
                onError={(msg) => setFileError(msg)}
                maxSizeMb={10}
                disabled={uploading}
              />
            </div>

            <InputField
              label="Subject Name"
              name="subject"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (fieldErrors.subject) {
                  setFieldErrors({ ...fieldErrors, subject: "" });
                }
              }}
              placeholder="e.g. Database Management Systems"
              error={fieldErrors.subject}
            />

            <div className="form-row">
              <InputField
                label="Academic Year"
                name="year"
                type="number"
                min="1990"
                max="2100"
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  if (fieldErrors.year) {
                    setFieldErrors({ ...fieldErrors, year: "" });
                  }
                }}
                placeholder="e.g. 2024"
                error={fieldErrors.year}
              />

              <SelectField
                label="Semester (Optional)"
                name="semester"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                options={semesterOptions}
                placeholder="Select semester"
              />
            </div>

            <Button type="submit" disabled={uploading} fullWidth>
              <Upload size={17} />
              {uploading ? "Uploading & Extracting Questions..." : "Upload Paper"}
            </Button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ fontSize: "1.1rem", marginBottom: "12px" }}>
            Upload Guidelines
          </h2>
          <ul className="bullet-list" style={{ marginBottom: "18px" }}>
            <li>Only text-based PDF files (.pdf) up to 10 MB are accepted.</li>
            <li>
              Scanned image-only PDFs are detected and rejected because OCR is
              not available.
            </li>
            <li>
              Use consistent subject names (e.g. &ldquo;DBMS&rdquo;) across
              years to filter and compare papers easily.
            </li>
            <li>
              Uploaded files are private to your account and never shared with
              other students.
            </li>
          </ul>

          {successInfo?.questions?.length > 0 && (
            <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: "16px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontWeight: 700,
                  color: "var(--color-success)",
                  marginBottom: "10px",
                }}
              >
                <CheckCircle2 size={18} />
                Extracted Questions Preview ({successInfo.questions.length})
              </div>
              <div className="extracted-q-list" style={{ maxHeight: "260px", overflowY: "auto" }}>
                {successInfo.questions.map((q, idx) => (
                  <div key={q.id || idx} className="extracted-q-item">
                    <strong>{q.questionNumber ? `Q${q.questionNumber}. ` : `${idx + 1}. `}</strong>
                    {q.questionText}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
