import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

const CONTROL =
  "h-[52px] w-full rounded-full border border-stone bg-paper px-5 text-ink transition duration-150 placeholder:text-ink/45 focus:border-ink";

export function Field({
  label,
  hint,
  error,
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
}) {
  const described = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <label className="block space-y-2" htmlFor={id}>
      <span className="text-[15px]">{label}</span>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={described}
        className={CONTROL}
        {...props}
      />
      {hint && !error && (
        <span id={`${id}-hint`} className="block text-[13px] text-ink/70">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-error`} className="block text-[13px] text-revoked">
          {error}
        </span>
      )}
    </label>
  );
}

export function TextArea({
  label,
  id,
  error,
  footer,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  footer?: ReactNode;
}) {
  return (
    <label className="block space-y-2" htmlFor={id}>
      <span className="text-[15px]">{label}</span>
      <textarea
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="min-h-36 w-full rounded-2xl border border-stone bg-paper p-4 text-ink focus:border-ink"
        {...props}
      />
      <div className="flex items-start justify-between gap-3 text-[13px]">
        {error ? (
          <span id={`${id}-error`} className="text-revoked">
            {error}
          </span>
        ) : (
          <span />
        )}
        {footer}
      </div>
    </label>
  );
}
