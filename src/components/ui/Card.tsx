import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-stone bg-paper p-6 ${
        hover
          ? "transition duration-150 hover:border-ink hover:shadow-[0_4px_16px_rgba(16,26,20,0.06)]"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
