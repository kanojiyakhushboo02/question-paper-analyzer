import { useRef, useState } from "react";
import { FileText, UploadCloud, X } from "lucide-react";
import Button from "./Button.jsx";

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function FileUpload({
  file,
  onFileSelect,
  onClearFile,
  onError,
  maxSizeMb = 10,
  disabled = false,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const validateAndPick = (picked) => {
    if (!picked) return;
    const isPdf =
      picked.type === "application/pdf" ||
      picked.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      onError?.("Only PDF files (.pdf) are supported.");
      return;
    }

    const maxBytes = maxSizeMb * 1024 * 1024;
    if (picked.size > maxBytes) {
      onError?.(`File exceeds the ${maxSizeMb} MB size limit.`);
      return;
    }

    onError?.("");
    onFileSelect(picked);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const droppedFile = e.dataTransfer?.files?.[0];
    validateAndPick(droppedFile);
  };

  const handleInputChange = (e) => {
    const picked = e.target.files?.[0];
    validateAndPick(picked);
    e.target.value = "";
  };

  return (
    <div>
      <div
        className={dragging ? "dropzone dragging" : "dropzone"}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleInputChange}
          hidden
          disabled={disabled}
        />

        <div className="dropzone-icon" aria-hidden="true">
          <UploadCloud size={24} />
        </div>
        <h3>Drag & drop your question paper PDF here</h3>
        <p>Only text-based PDF files up to {maxSizeMb} MB are supported.</p>

        <Button
          type="button"
          variant="secondary"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
        >
          Browse Files
        </Button>
      </div>

      {file && (
        <div className="selected-file-box">
          <div className="selected-file-info">
            <FileText size={20} color="var(--color-primary)" />
            <div>
              <div className="selected-file-name">{file.name}</div>
              <div className="selected-file-size">
                {formatFileSize(file.size)}
              </div>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearFile}
            disabled={disabled}
            aria-label="Remove selected file"
          >
            <X size={16} />
            Remove
          </Button>
        </div>
      )}
    </div>
  );
}
