export type MenuCategory = "推薦" | "調酒" | "Shot" | "啤酒" | "無酒精";

export type PaymentMethod = "apple_pay" | "line_pay";

export type OrderStatus =
  | "queued"
  | "making"
  | "ready"
  | "picked_up"
  | "cancelled";

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  prepTimeMinutes: number;
  tags: string[];
  available: boolean;
}

export interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  prepTimeMinutes: number;
}

export interface Order {
  id: string;
  pickupCode: string;
  items: CartItem[];
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
  estimatedReadyAt: string;
  paidAt: string;
}

export interface OrderDraft {
  items: CartItem[];
  total: number;
}

export interface PaymentRequest {
  total: number;
  method: PaymentMethod;
  forceOutcome?: "success" | "failure";
}

export type PaymentResult =
  | {
      ok: true;
      method: PaymentMethod;
      transactionId: string;
      paidAt: string;
    }
  | {
      ok: false;
      method: PaymentMethod;
      reason: string;
    };
