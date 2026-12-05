export default function InputField({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  multiline = false,
  rows = 6,
  ...props
}) {
  const inputId = `field-${name}`;
  const Tag = multiline ? "textarea" : "input";
  const tagProps = multiline ? { rows } : { type };

  return (
    <div className={error ? "field field-error" : "field"}>
      <label htmlFor={inputId}>{label}</label>
      <Tag
        id={inputId}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-invalid={error ? "true" : "false"}
        {...tagProps}
        {...props}
      />
      {error && <span className="field-error-text">{error}</span>}
    </div>
  );
}