import type { CartItem, Order, OrderStatus, PaymentMethod } from "../types";

const ORDERS_KEY = "barsystem.orders.v1";

export interface CreateOrderInput {
  items: CartItem[];
  paymentMethod: PaymentMethod;
  paidAt?: string;
  now?: () => Date;
}

export function getOrders(): Order[] {
  const raw = localStorage.getItem(ORDERS_KEY);

  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function createOrder(input: CreateOrderInput): Order {
  const now = input.now?.() ?? new Date();
  const orders = getOrders();
  const total = input.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const prepMinutes = input.items.reduce(
    (sum, item) => sum + item.prepTimeMinutes * item.quantity,
    0
  );
  const estimatedMinutes = Math.max(2, Math.ceil(prepMinutes / 2));
  const estimatedReadyAt = new Date(
    now.getTime() + estimatedMinutes * 60_000
  ).toISOString();

  const order: Order = {
    id: crypto.randomUUID(),
    pickupCode: nextPickupCode(orders),
    items: input.items,
    total,
    paymentMethod: input.paymentMethod,
    status: "queued",
    createdAt: now.toISOString(),
    estimatedReadyAt,
    paidAt: input.paidAt ?? now.toISOString()
  };

  saveOrders([...orders, order]);
  return order;
}

export function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Order | undefined {
  const orders = getOrders();
  let updatedOrder: Order | undefined;
  const nextOrders = orders.map((order) => {
    if (order.id !== orderId) {
      return order;
    }

    updatedOrder = { ...order, status };
    return updatedOrder;
  });

  saveOrders(nextOrders);
  return updatedOrder;
}

export function clearOrders(): void {
  localStorage.removeItem(ORDERS_KEY);
}

function saveOrders(orders: Order[]): void {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function nextPickupCode(orders: Order[]): string {
  const usedCodes = new Set(orders.map((order) => order.pickupCode));

  for (let index = 1; index <= 999; index += 1) {
    const code = `B${String(index).padStart(3, "0")}`;
    if (!usedCodes.has(code)) {
      return code;
    }
  }

  return `B${String(Math.floor(Math.random() * 900) + 100)}`;
}
