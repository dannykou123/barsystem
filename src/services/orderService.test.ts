import { beforeEach, describe, expect, it } from "vitest";
import type { CartItem } from "../types";
import {
  clearOrders,
  createOrder,
  getOrders,
  updateOrderStatus
} from "./orderService";

const cart: CartItem[] = [
  {
    menuItemId: "highball",
    name: "招牌 Highball",
    price: 260,
    quantity: 2,
    prepTimeMinutes: 2
  },
  {
    menuItemId: "tequila",
    name: "Tequila Shot",
    price: 180,
    quantity: 1,
    prepTimeMinutes: 1
  }
];

describe("orderService", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("creates a paid order with total, pickup code, queued status, and persistence", () => {
    const order = createOrder({
      items: cart,
      paymentMethod: "line_pay",
      paidAt: "2026-06-08T12:00:00.000Z",
      now: () => new Date("2026-06-08T12:00:00.000Z")
    });

    expect(order.total).toBe(700);
    expect(order.pickupCode).toMatch(/^B\d{3}$/);
    expect(order.status).toBe("queued");
    expect(order.items).toHaveLength(2);
    expect(new Date(order.estimatedReadyAt).getTime()).toBeGreaterThan(
      new Date(order.createdAt).getTime()
    );
    expect(getOrders()).toEqual([order]);
  });

  it("generates unique pickup codes for multiple orders in the same browser session", () => {
    const first = createOrder({ items: cart, paymentMethod: "apple_pay" });
    const second = createOrder({ items: cart, paymentMethod: "line_pay" });

    expect(first.pickupCode).not.toBe(second.pickupCode);
    expect(getOrders().map((order) => order.pickupCode)).toEqual([
      first.pickupCode,
      second.pickupCode
    ]);
  });

  it("updates order status without dropping existing order details", () => {
    const order = createOrder({ items: cart, paymentMethod: "apple_pay" });

    const updated = updateOrderStatus(order.id, "ready");

    expect(updated?.status).toBe("ready");
    expect(updated?.pickupCode).toBe(order.pickupCode);
    expect(getOrders()[0].status).toBe("ready");
  });

  it("can clear local orders for demo reset", () => {
    createOrder({ items: cart, paymentMethod: "apple_pay" });

    clearOrders();

    expect(getOrders()).toEqual([]);
  });
});
