import { AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";

export function Callout({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-stone bg-paper p-4 text-ink">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div className="text-[15px] leading-relaxed">{children}</div>
    </div>
  );
}
