import { Link } from "react-router-dom";

export default function Button({
  children,
  variant = "primary", // "primary" | "secondary" | "ghost"
  size = "md", // "md" | "lg"
  fullWidth = false,
  to,
  type = "button",
  ...props
}) {
  const classes = [
    "btn",
    `btn-${variant}`,
    size === "lg" && "btn-lg",
    fullWidth && "btn-block",
  ]
    .filter(Boolean)
    .join(" ");

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}