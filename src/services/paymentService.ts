import type { PaymentRequest, PaymentResult } from "../types";

export async function pay(request: PaymentRequest): Promise<PaymentResult> {
  if (request.total <= 0) {
    return {
      ok: false,
      method: request.method,
      reason: "訂單金額必須大於 0。"
    };
  }

  await new Promise((resolve) => window.setTimeout(resolve, 120));

  if (request.forceOutcome === "failure") {
    return {
      ok: false,
      method: request.method,
      reason: "付款被取消或失敗，尚未建立訂單。"
    };
  }

  return {
    ok: true,
    method: request.method,
    transactionId: `mock-${request.method}-${Date.now()}`,
    paidAt: new Date().toISOString()
  };
}
