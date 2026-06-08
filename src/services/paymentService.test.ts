import { describe, expect, it } from "vitest";
import { pay } from "./paymentService";

describe("paymentService", () => {
  it("returns a mock successful payment for Apple Pay and LINE Pay", async () => {
    await expect(
      pay({ total: 700, method: "apple_pay", forceOutcome: "success" })
    ).resolves.toMatchObject({
      ok: true,
      method: "apple_pay"
    });

    await expect(
      pay({ total: 520, method: "line_pay", forceOutcome: "success" })
    ).resolves.toMatchObject({
      ok: true,
      method: "line_pay"
    });
  });

  it("returns a failed mock payment without throwing when failure is requested", async () => {
    await expect(
      pay({ total: 700, method: "line_pay", forceOutcome: "failure" })
    ).resolves.toMatchObject({
      ok: false,
      reason: "付款被取消或失敗，尚未建立訂單。"
    });
  });

  it("rejects empty totals as invalid payment attempts", async () => {
    await expect(
      pay({ total: 0, method: "apple_pay", forceOutcome: "success" })
    ).resolves.toMatchObject({
      ok: false,
      reason: "訂單金額必須大於 0。"
    });
  });
});
