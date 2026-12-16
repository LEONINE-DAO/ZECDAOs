import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildNozySendTx } from "./shielded-send.js";
import { assertNozyVoteAttestation, voteMessage } from "./vote.js";

const proposalId = "01PROPOSAL";
const memberId = "01MEMBER";
const shieldedUa = "u1exampleaddress";
const signature = `nozy-sm-v1:${"ab".repeat(32)}:${"cd".repeat(64)}`;

function attestation(overrides: Record<string, string> = {}) {
  return {
    scheme: "nozy-sm-v1",
    message: voteMessage(proposalId, "yes", memberId),
    signature,
    address: shieldedUa,
    ...overrides,
  };
}

describe("vote attestation", () => {
  it("accepts a bound nozy-sm-v1 signature", () => {
    assert.doesNotThrow(() =>
      assertNozyVoteAttestation({
        proposalId,
        memberId,
        choice: "yes",
        shieldedUa,
        attestation: attestation(),
      }),
    );
  });

  it("rejects a missing signature", () => {
    assert.throws(
      () =>
        assertNozyVoteAttestation({
          proposalId,
          memberId,
          choice: "yes",
          shieldedUa,
        }),
      /requires a Nozy signature/,
    );
  });

  it("rejects a message that does not match the choice", () => {
    assert.throws(
      () =>
        assertNozyVoteAttestation({
          proposalId,
          memberId,
          choice: "no",
          shieldedUa,
          attestation: attestation(),
        }),
      /does not match the proposal/,
    );
  });

  it("rejects a signature from a different address", () => {
    assert.throws(
      () =>
        assertNozyVoteAttestation({
          proposalId,
          memberId,
          choice: "yes",
          shieldedUa: "u1other",
          attestation: attestation(),
        }),
      /does not match the member/,
    );
  });

  it("rejects a signature that is not nozy-sm-v1", () => {
    assert.throws(
      () =>
        assertNozyVoteAttestation({
          proposalId,
          memberId,
          choice: "yes",
          shieldedUa,
          attestation: attestation({ signature: "0xdeadbeef" }),
        }),
      /not a nozy-sm-v1 signature/,
    );
  });
});

describe("shielded send payload", () => {
  it("sends the memo as text and the amount as hex zatoshis", () => {
    const tx = buildNozySendTx({
      to: "u1recipient",
      amountZatoshis: 100_000,
      memo: "payroll",
    });
    assert.deepEqual(tx, {
      to: "u1recipient",
      value: "0x186a0",
      memo: "payroll",
    });
    assert.equal("data" in tx, false);
  });

  it("omits an empty memo", () => {
    const tx = buildNozySendTx({
      to: "utest1recipient",
      amountZatoshis: 1,
    });
    assert.deepEqual(tx, { to: "utest1recipient", value: "0x1" });
  });

  it("rejects a transparent address", () => {
    assert.throws(
      () =>
        buildNozySendTx({
          to: "t1abc",
          amountZatoshis: 1,
        }),
      /unified shielded address/,
    );
  });
});
