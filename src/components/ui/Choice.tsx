export function Choice({
  checked,
  name,
  value,
  label,
  type = "radio",
  onChange,
  disabled = false,
}: {
  checked: boolean;
  name: string;
  value: string;
  label: string;
  type?: "radio" | "checkbox";
  onChange: () => void;
  disabled?: boolean;
}) {
  return (
    <label
      className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition duration-150 ${
        checked ? "border-2 border-sage bg-paper" : "border-stone hover:border-ink"
      } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
    >
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="h-[18px] w-[18px] shrink-0 accent-sage"
      />
      <span className="text-[17px] leading-snug">{label}</span>
    </label>
  );
}
