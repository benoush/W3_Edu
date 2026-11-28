import {
  PublicKey,
  type MessageCompiledInstruction,
  type VersionedTransactionResponse,
} from "@solana/web3.js";
import bs58 from "bs58";

export const BOOK_MEMO_PROGRAM_ID = new PublicKey(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"
);

export interface BookPaymentInspection {
  received: number;
  memos: string[];
}

/**
 * getTransaction renvoie deux vues des instructions : `instructions` avec data
 * en base58 et `compiledInstructions` avec data en octets. Les deux sont
 * acceptées ici, et l'ID du programme est résolu via `programIdIndex`.
 */
export function inspectBookPayment(
  transaction: VersionedTransactionResponse,
  treasury: PublicKey
): BookPaymentInspection {
  const message = transaction.transaction.message;
  const accountKeys = message.getAccountKeys().staticAccountKeys;
  const treasuryIndex = accountKeys.findIndex(
    (key) => key?.equals?.(treasury) === true
  );
  const received =
    treasuryIndex < 0
      ? 0
      : (transaction.meta?.postBalances?.[treasuryIndex] ?? 0) -
        (transaction.meta?.preBalances?.[treasuryIndex] ?? 0);

  const instructionGroups = message as unknown as {
    instructions?: MessageCompiledInstruction[];
    compiledInstructions?: MessageCompiledInstruction[];
  };
  const instructions = [
    ...(instructionGroups.instructions ?? []),
    ...(instructionGroups.compiledInstructions ?? []),
  ];
  const decoder = new TextDecoder();
  const decodeData = (data: unknown): string => {
    if (typeof data === "string") return decoder.decode(bs58.decode(data));
    return decoder.decode(Uint8Array.from(data as ArrayLike<number>));
  };

  const memos = instructions
    .filter((instruction) => {
      const programId =
        (instruction as { programId?: PublicKey }).programId ??
        accountKeys[instruction.programIdIndex];
      return programId?.equals?.(BOOK_MEMO_PROGRAM_ID) === true;
    })
    .map((instruction) => decodeData(instruction.data));

  return { received, memos };
}
