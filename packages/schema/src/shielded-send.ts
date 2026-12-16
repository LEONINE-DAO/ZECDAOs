export interface NozySendTx {
  to: string;
  value: string;
  memo?: string;
}

/**
 * Provider payload for `eth_sendTransaction`.
 * `memo` is the memo text. The extension treats `data` as that text too,
 * so a hex blob in `data` would be stored as the memo.
 */
export function buildNozySendTx(params: {
  to: string;
  amountZatoshis: number;
  memo?: string;
}): NozySendTx {
  const to = params.to.trim();
  const lower = to.toLowerCase();
  if (!(lower.startsWith("utest1") || lower.startsWith("u1"))) {
    throw new Error(
      "Treasury payments require a unified shielded address (u1 or utest1)",
    );
  }
  if (
    !Number.isSafeInteger(params.amountZatoshis) ||
    params.amountZatoshis <= 0
  ) {
    throw new Error("amount must be a positive whole number of zatoshis");
  }
  const tx: NozySendTx = {
    to,
    value: `0x${params.amountZatoshis.toString(16)}`,
  };
  if (params.memo) tx.memo = params.memo;
  return tx;
}
