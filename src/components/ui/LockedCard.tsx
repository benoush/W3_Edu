"use client";

import { Lock } from "lucide-react";
import { Button } from "./Button";
import { useWalletUi } from "../shell/wallet-ui";

export function LockedCard({ sentence }: { sentence: string }) {
  const { openWallet } = useWalletUi();
  return (
    <div className="mx-auto max-w-[680px] rounded-2xl border border-stone bg-stone/40 p-8">
      <Lock className="mb-4 h-6 w-6" aria-hidden />
      <p className="mb-6 max-w-[42ch]">{sentence}</p>
      <Button onClick={openWallet}>Entrer</Button>
    </div>
  );
}
