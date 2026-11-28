type Tone = "valid" | "revoked" | "missing" | "neutral";

const TONES: Record<Tone, string> = {
  valid: "bg-sage text-ink",
  revoked: "bg-revoked-soft text-revoked",
  missing: "bg-stone text-ink",
  neutral: "bg-stone text-ink",
};

export function Badge({
  tone,
  children,
}: {
  tone: Tone;
  children: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[13px] font-medium ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
