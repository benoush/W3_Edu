"use client";

import { createContext, useContext } from "react";

interface WalletUiValue {
  openWallet: () => void;
  openGuide: () => void;
}

const WalletUiContext = createContext<WalletUiValue>({
  openWallet: () => {},
  openGuide: () => {},
});

export function WalletUiProvider({
  value,
  children,
}: {
  value: WalletUiValue;
  children: React.ReactNode;
}) {
  return (
    <WalletUiContext.Provider value={value}>{children}</WalletUiContext.Provider>
  );
}

export function useWalletUi() {
  return useContext(WalletUiContext);
}
