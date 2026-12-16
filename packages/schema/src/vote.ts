import type { VoteAttestation, VoteChoice } from "./types.js";

/** Signed-message scheme the Nozy extension returns from `personal_sign`. */
export const VOTE_SCHEME = "nozy-sm-v1";

/**
 * Canonical vote string. The extension signs this exact text.
 * Shape check only: RedPallas verification stays in the wallet.
 */
export function voteMessage(
  proposalId: string,
  choice: VoteChoice,
  memberId: string,
): string {
  return `zcashorg-vote-v1:${proposalId}:${choice}:${memberId}`;
}

const NOZY_SIGNATURE =
  /^nozy-sm-v1:[0-9a-fA-F]{64}:[0-9a-fA-F]{128}$/;

export function assertNozyVoteAttestation(input: {
  proposalId: string;
  memberId: string;
  choice: VoteChoice;
  shieldedUa: string;
  attestation?: VoteAttestation;
}): void {
  const attestation = input.attestation;
  if (!attestation) {
    throw new Error("vote requires a Nozy signature");
  }
  if (attestation.scheme !== VOTE_SCHEME) {
    throw new Error("vote signature scheme must be nozy-sm-v1");
  }
  const expected = voteMessage(input.proposalId, input.choice, input.memberId);
  if (attestation.message !== expected) {
    throw new Error("vote message does not match the proposal");
  }
  if (attestation.address !== input.shieldedUa) {
    throw new Error("vote signature address does not match the member");
  }
  if (!NOZY_SIGNATURE.test(attestation.signature)) {
    throw new Error("vote signature is not a nozy-sm-v1 signature");
  }
}
