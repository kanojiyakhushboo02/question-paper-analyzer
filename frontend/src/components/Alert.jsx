import { Check, X } from "lucide-react";

export default function Alert({ type = "success", children }) {
  const Icon = type === "success" ? Check : X;

  return (
    <div
      className={`alert alert-${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      <Icon size={18} />
      <span>{children}</span>
    </div>
  );
}