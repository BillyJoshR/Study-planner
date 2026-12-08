import type { ReactNode } from "react";

interface Props {
  type: "success" | "error" | "info";
  children: ReactNode;
}

export default function Alert({ type, children }: Props) {
  return (
    <div className={`alert alert-${type}`} role={type === "error" ? "alert" : "status"}>
      {children}
    </div>
  );
}
