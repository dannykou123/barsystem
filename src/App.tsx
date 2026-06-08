import {
  BellRing,
  Check,
  ChevronRight,
  Clock3,
  CreditCard,
  GlassWater,
  LayoutDashboard,
  ListRestart,
  Martini,
  Minus,
  Plus,
  QrCode,
  Ticket,
  UserRound
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getAvailableMenuItems, getCategories } from "./services/menuService";
import {
  clearOrders,
  createOrder,
  getOrders,
  updateOrderStatus
} from "./services/orderService";
import { pay } from "./services/paymentService";
import type {
  CartItem,
  MenuCategory,
  MenuItem,
  Order,
  OrderStatus,
  PaymentMethod
} from "./types";

type AppView = "customer" | "staff";
type ThemeMode = "dark" | "light";

const statusMeta: Record<
  OrderStatus,
  { label: string; helper: string; tone: string }
> = {
  queued: {
    label: "排隊中",
    helper: "吧台已收到訂單，先回舞池也沒問題。",
    tone: "cyan"
  },
  making: {
    label: "製作中",
    helper: "正在調製，快輪到你了。",
    tone: "violet"
  },
  ready: {
    label: "可取酒",
    helper: "請前往吧台取酒",
    tone: "green"
  },
  picked_up: {
    label: "已取酒",
    helper: "今晚繼續保持好心情。",
    tone: "slate"
  },
  cancelled: {
    label: "已取消",
    helper: "這筆訂單沒有進入製作流程。",
    tone: "amber"
  }
};

const roadmap = [
  {
    icon: Ticket,
    phase: "Phase 2",
    title: "預售票與 QR 入場",
    text: "活動票種、快速通關、現場驗票。"
  },
  {
    icon: UserRound,
    phase: "Phase 3",
    title: "會員累點與 VIP",
    text: "生日禮、優先取酒、消費紀錄。"
  },
  {
    icon: BellRing,
    phase: "Phase 4",
    title: "LINE 通知與真實金流",
    text: "LINE Pay/Apple Pay、官方帳號、庫存報表。"
  }
];

function App() {
  const [view, setView] = useState<AppView>("customer");
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [orders, setOrders] = useState<Order[]>(() => getOrders());
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>("推薦");
  const [activeOrderId, setActiveOrderId] = useState<string | null>(
    () => getOrders().at(-1)?.id ?? null
  );
  const [paymentError, setPaymentError] = useState("");
  const [forcePaymentFailure, setForcePaymentFailure] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  const categories = useMemo(() => getCategories(), []);
  const menuItems = useMemo(() => getAvailableMenuItems(), []);
  const visibleItems = menuItems.filter(
    (item) => item.category === selectedCategory
  );
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const activeOrder = orders.find((order) => order.id === activeOrderId);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function refreshOrders() {
    setOrders(getOrders());
  }

  function addToCart(item: MenuItem) {
    setPaymentError("");
    setCart((current) => {
      const existing = current.find((cartItem) => cartItem.menuItemId === item.id);
      if (existing) {
        return current.map((cartItem) =>
          cartItem.menuItemId === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }

      return [
        ...current,
        {
          menuItemId: item.id,
          name: item.name,
          price: item.price,
          quantity: 1,
          prepTimeMinutes: item.prepTimeMinutes
        }
      ];
    });
  }

  function decrementCartItem(menuItemId: string) {
    setCart((current) =>
      current
        .map((item) =>
          item.menuItemId === menuItemId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  async function handlePayment(method: PaymentMethod) {
    if (cart.length === 0 || isPaying) {
      return;
    }

    setIsPaying(true);
    setPaymentError("");
    const result = await pay({
      total,
      method,
      forceOutcome: forcePaymentFailure ? "failure" : "success"
    });
    setIsPaying(false);

    if (!result.ok) {
      setPaymentError(result.reason);
      return;
    }

    const order = createOrder({
      items: cart,
      paymentMethod: method,
      paidAt: result.paidAt
    });
    setCart([]);
    setForcePaymentFailure(false);
    setActiveOrderId(order.id);
    refreshOrders();
  }

  function handleStatusChange(orderId: string, status: OrderStatus) {
    updateOrderStatus(orderId, status);
    refreshOrders();
    setActiveOrderId(orderId);
  }

  function resetDemo() {
    clearOrders();
    setOrders([]);
    setActiveOrderId(null);
    setCart([]);
    setPaymentError("");
    setForcePaymentFailure(false);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => setView("customer")}>
          <span className="brand-mark">
            <Martini size={18} aria-hidden="true" />
          </span>
          <span>
            <strong>BarSystem</strong>
            <small>Night order lane</small>
          </span>
        </button>

        <div className="topbar-controls">
          <nav className="theme-switch" aria-label="主題切換">
            <button
              className={theme === "light" ? "active" : ""}
              type="button"
              onClick={() => setTheme("light")}
            >
              明亮版
            </button>
            <button
              className={theme === "dark" ? "active" : ""}
              type="button"
              onClick={() => setTheme("dark")}
            >
              暗黑版
            </button>
          </nav>

          <nav className="view-switch" aria-label="角色切換">
            <button
              className={view === "customer" ? "active" : ""}
              type="button"
              onClick={() => setView("customer")}
            >
              <QrCode size={16} aria-hidden="true" />
              顧客端
            </button>
            <button
              className={view === "staff" ? "active" : ""}
              type="button"
              onClick={() => setView("staff")}
            >
              <LayoutDashboard size={16} aria-hidden="true" />
              吧台端
            </button>
          </nav>
        </div>
      </header>

      {view === "customer" ? (
        <CustomerView
          activeOrder={activeOrder}
          cart={cart}
          categories={categories}
          decrementCartItem={decrementCartItem}
          forcePaymentFailure={forcePaymentFailure}
          isPaying={isPaying}
          menuItems={visibleItems}
          onAdd={addToCart}
          onPay={handlePayment}
          paymentError={paymentError}
          selectedCategory={selectedCategory}
          setForcePaymentFailure={setForcePaymentFailure}
          setSelectedCategory={setSelectedCategory}
          total={total}
        />
      ) : (
        <StaffView
          orders={orders}
          onReset={resetDemo}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}

interface CustomerViewProps {
  activeOrder: Order | undefined;
  cart: CartItem[];
  categories: MenuCategory[];
  decrementCartItem: (menuItemId: string) => void;
  forcePaymentFailure: boolean;
  isPaying: boolean;
  menuItems: MenuItem[];
  onAdd: (item: MenuItem) => void;
  onPay: (method: PaymentMethod) => Promise<void>;
  paymentError: string;
  selectedCategory: MenuCategory;
  setForcePaymentFailure: (value: boolean) => void;
  setSelectedCategory: (category: MenuCategory) => void;
  total: number;
}

function CustomerView({
  activeOrder,
  cart,
  categories,
  decrementCartItem,
  forcePaymentFailure,
  isPaying,
  menuItems,
  onAdd,
  onPay,
  paymentError,
  selectedCategory,
  setForcePaymentFailure,
  setSelectedCategory,
  total
}: CustomerViewProps) {
  return (
    <main className="customer-layout">
      <section className="hero-panel">
        <div className="hero-copy">
          <h1>掃碼點酒，快到再去吧台。</h1>
          <p>
            手機選酒、模擬 Apple Pay / LINE Pay 付款，拿到取酒號後直接看進度。
          </p>
        </div>
        <div className="live-ticket" aria-label="目前取酒進度">
          {activeOrder ? (
            <OrderProgress order={activeOrder} />
          ) : (
            <div className="empty-ticket">
              <GlassWater size={34} aria-hidden="true" />
              <strong>今晚第一杯還沒送出</strong>
              <span>加入酒品後即可模擬付款與取酒叫號。</span>
            </div>
          )}
        </div>
      </section>

      <section className="customer-grid">
        <div className="menu-panel">
          <div className="section-heading">
            <span>MENU</span>
            <h2>快速酒單</h2>
          </div>

          <div className="category-tabs" aria-label="酒單分類">
            {categories.map((category) => (
              <button
                className={selectedCategory === category ? "active" : ""}
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="drink-list">
            {menuItems.map((item) => (
              <article className="drink-card" key={item.id}>
                <div>
                  <div className="drink-title-row">
                    <h3>{item.name}</h3>
                    <strong>{formatCurrency(item.price)}</strong>
                  </div>
                  <p>{item.tags.join(" · ")}</p>
                  <span className="prep-time">
                    <Clock3 size={14} aria-hidden="true" />
                    約 {item.prepTimeMinutes} 分鐘
                  </span>
                </div>
                <button
                  className="icon-action"
                  type="button"
                  onClick={() => onAdd(item)}
                  aria-label={`加入 ${item.name}`}
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </div>

        <CartPanel
          cart={cart}
          decrementCartItem={decrementCartItem}
          forcePaymentFailure={forcePaymentFailure}
          isPaying={isPaying}
          onPay={onPay}
          paymentError={paymentError}
          setForcePaymentFailure={setForcePaymentFailure}
          total={total}
        />
      </section>

      <RoadmapStrip />
    </main>
  );
}

interface CartPanelProps {
  cart: CartItem[];
  decrementCartItem: (menuItemId: string) => void;
  forcePaymentFailure: boolean;
  isPaying: boolean;
  onPay: (method: PaymentMethod) => Promise<void>;
  paymentError: string;
  setForcePaymentFailure: (value: boolean) => void;
  total: number;
}

function CartPanel({
  cart,
  decrementCartItem,
  forcePaymentFailure,
  isPaying,
  onPay,
  paymentError,
  setForcePaymentFailure,
  total
}: CartPanelProps) {
  return (
    <aside className="cart-panel">
      <div className="section-heading">
        <span>CART</span>
        <h2>今晚訂單</h2>
      </div>

      {cart.length === 0 ? (
        <p className="cart-empty">先從左側加入酒品，這裡會顯示付款明細。</p>
      ) : (
        <div className="cart-list">
          {cart.map((item) => (
            <div className="cart-row" key={item.menuItemId}>
              <div>
                <strong>{item.name}</strong>
                <span>
                  {formatCurrency(item.price)} x {item.quantity}
                </span>
              </div>
              <button
                className="quantity-button"
                type="button"
                onClick={() => decrementCartItem(item.menuItemId)}
                aria-label={`減少 ${item.name}`}
              >
                <Minus size={16} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="total-row">
        <span>合計</span>
        <strong>{formatCurrency(total)}</strong>
      </div>

      <label className="failure-toggle">
        <input
          checked={forcePaymentFailure}
          type="checkbox"
          onChange={(event) => setForcePaymentFailure(event.target.checked)}
        />
        模擬付款失敗
      </label>

      {paymentError ? <div className="payment-error">{paymentError}</div> : null}

      <div className="payment-actions">
        <button
          className="pay-button apple"
          disabled={cart.length === 0 || isPaying}
          type="button"
          onClick={() => void onPay("apple_pay")}
        >
          <CreditCard size={18} aria-hidden="true" />
          {isPaying ? "處理中" : "Apple Pay 付款"}
        </button>
        <button
          className="pay-button line"
          disabled={cart.length === 0 || isPaying}
          type="button"
          onClick={() => void onPay("line_pay")}
        >
          <CreditCard size={18} aria-hidden="true" />
          {isPaying ? "處理中" : "LINE Pay 付款"}
        </button>
      </div>
    </aside>
  );
}

function OrderProgress({ order }: { order: Order }) {
  const meta = statusMeta[order.status];
  const steps: OrderStatus[] = ["queued", "making", "ready"];
  const activeIndex = Math.max(0, steps.indexOf(order.status));

  return (
    <div className={`order-progress tone-${meta.tone}`}>
      <span className="pickup-label">取酒號</span>
      <strong className="pickup-code">取酒號 {order.pickupCode}</strong>
      <span className="status-pill">{meta.label}</span>
      <p>{meta.helper}</p>
      <div className="progress-rail" aria-label="訂單進度">
        {steps.map((step, index) => (
          <span
            className={index <= activeIndex ? "complete" : ""}
            key={step}
            title={statusMeta[step].label}
          />
        ))}
      </div>
      <div className="order-meta">
        <span>{order.items.reduce((sum, item) => sum + item.quantity, 0)} 杯</span>
        <span>預估 {formatTime(order.estimatedReadyAt)}</span>
      </div>
    </div>
  );
}

interface StaffViewProps {
  orders: Order[];
  onReset: () => void;
  onStatusChange: (orderId: string, status: OrderStatus) => void;
}

function StaffView({ orders, onReset, onStatusChange }: StaffViewProps) {
  const activeOrders = orders.filter((order) => order.status !== "picked_up");
  const grouped = {
    queued: activeOrders.filter((order) => order.status === "queued"),
    making: activeOrders.filter((order) => order.status === "making"),
    ready: activeOrders.filter((order) => order.status === "ready")
  };

  return (
    <main className="staff-layout">
      <section className="staff-header">
        <div>
          <span>BAR OPS</span>
          <h1>吧台接單看板</h1>
          <p>把訂單從待做推到可取酒，顧客手機上的進度會同步更新。</p>
        </div>
        <button className="reset-button" type="button" onClick={onReset}>
          <ListRestart size={16} aria-hidden="true" />
          重置 Demo
        </button>
      </section>

      {orders.length === 0 ? (
        <div className="empty-board">目前沒有待處理訂單</div>
      ) : (
        <section className="kanban" aria-label="吧台訂單狀態">
          <StaffColumn
            actionLabel="開始製作"
            emptyText="待做區是空的"
            nextStatus="making"
            orders={grouped.queued}
            title="待做"
            onStatusChange={onStatusChange}
          />
          <StaffColumn
            actionLabel="通知可取"
            emptyText="目前沒有製作中訂單"
            nextStatus="ready"
            orders={grouped.making}
            title="製作中"
            onStatusChange={onStatusChange}
          />
          <StaffColumn
            actionLabel="完成取酒"
            emptyText="沒有等待取酒的訂單"
            nextStatus="picked_up"
            orders={grouped.ready}
            title="可取酒"
            onStatusChange={onStatusChange}
          />
        </section>
      )}
    </main>
  );
}

interface StaffColumnProps {
  actionLabel: string;
  emptyText: string;
  nextStatus: OrderStatus;
  orders: Order[];
  title: string;
  onStatusChange: (orderId: string, status: OrderStatus) => void;
}

function StaffColumn({
  actionLabel,
  emptyText,
  nextStatus,
  orders,
  title,
  onStatusChange
}: StaffColumnProps) {
  return (
    <div className="staff-column">
      <div className="column-title">
        <h2>{title}</h2>
        <span>{orders.length}</span>
      </div>
      {orders.length === 0 ? (
        <p className="column-empty">{emptyText}</p>
      ) : (
        orders.map((order) => (
          <article
            className="staff-order"
            data-testid={`staff-order-${order.pickupCode}`}
            key={order.id}
          >
            <div className="staff-order-head">
              <strong>{order.pickupCode}</strong>
              <span>{formatCurrency(order.total)}</span>
            </div>
            <div className="staff-order-items">
              {order.items.map((item) => (
                <span key={item.menuItemId}>
                  {item.name} x {item.quantity}
                </span>
              ))}
            </div>
            <button
              className="staff-action"
              type="button"
              onClick={() => onStatusChange(order.id, nextStatus)}
            >
              {nextStatus === "picked_up" ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <ChevronRight size={16} aria-hidden="true" />
              )}
              {actionLabel}
            </button>
          </article>
        ))
      )}
    </div>
  );
}

function RoadmapStrip() {
  return (
    <section className="roadmap-strip" aria-label="後續路線圖">
      {roadmap.map((item) => {
        const Icon = item.icon;
        return (
          <article key={item.phase}>
            <Icon size={18} aria-hidden="true" />
            <span>{item.phase}</span>
            <strong>{item.title}</strong>
            <p>{item.text}</p>
          </article>
        );
      })}
    </section>
  );
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("zh-TW", {
    style: "currency",
    currency: "TWD",
    maximumFractionDigits: 0
  }).format(value);
}

function formatTime(value: string): string {
  return new Intl.DateTimeFormat("zh-TW", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(new Date(value));
}

export default App;
