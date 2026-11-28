import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "accent" | "secondary" | "text";

const VARIANTS: Record<Variant, string> = {
  primary:
    "border border-sage bg-sage text-ink hover:bg-sage-deep hover:border-sage-deep",
  accent:
    "border border-amber bg-amber text-ink hover:bg-amber-deep hover:border-amber-deep",
  secondary:
    "border border-ink bg-transparent text-ink hover:bg-stone",
  text: "border border-transparent bg-transparent text-ink underline-offset-4 hover:underline h-auto px-0",
};

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 text-[15px] font-medium transition duration-150 disabled:pointer-events-none disabled:border-stone disabled:bg-stone disabled:text-ink";

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  const height = variant === "text" ? "" : "h-12";
  return (
    <button
      type={type}
      className={`${BASE} ${height} ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  className = "",
  children,
}: {
  href: string;
  variant?: Variant;
  className?: string;
  children: ReactNode;
}) {
  const height = variant === "text" ? "" : "h-12";
  return (
    <Link
      href={href}
      className={`${BASE} ${height} ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
