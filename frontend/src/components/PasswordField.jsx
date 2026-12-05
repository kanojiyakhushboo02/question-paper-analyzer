import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function PasswordField({
  label,
  name,
  value,
  onChange,
  placeholder,
  error,
  hint,
  ...props
}) {
  const [show, setShow] = useState(false);
  const inputId = `field-${name}`;

  return (
    <div className={error ? "field field-error" : "field"}>
      <label htmlFor={inputId}>{label}</label>

      <div className="password-wrap">
        <input
          id={inputId}
          name={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          aria-invalid={error ? "true" : "false"}
          {...props}
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setShow(!show)}
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {error ? (
        <span className="field-error-text">{error}</span>
      ) : (
        hint && <span className="field-hint">{hint}</span>
      )}
    </div>
  );
}