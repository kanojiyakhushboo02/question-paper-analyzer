export default function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  placeholder = "Select an option",
  error,
  ...props
}) {
  const selectId = `field-${name}`;

  return (
    <div className={error ? "field field-error" : "field"}>
      <label htmlFor={selectId}>{label}</label>
      <select
        id={selectId}
        name={name}
        value={value}
        onChange={onChange}
        aria-invalid={error ? "true" : "false"}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className="field-error-text">{error}</span>}
    </div>
  );
}