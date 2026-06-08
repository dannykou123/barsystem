import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";

describe("BarSystem app", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  it("lets a customer order drinks, pay, and see staff status updates", async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(
      screen.getByRole("button", { name: /加入 霓虹 Highball/i })
    );
    await user.click(
      screen.getByRole("button", { name: /加入 Tequila Shot/i })
    );
    await user.click(screen.getByRole("button", { name: /LINE Pay 付款/i }));

    expect(await screen.findByText("取酒號 B001")).toBeInTheDocument();
    expect(screen.getByText("排隊中")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "吧台端" }));
    let orderCard = screen.getByTestId("staff-order-B001");
    expect(within(orderCard).getByText("霓虹 Highball x 1")).toBeInTheDocument();
    expect(within(orderCard).getByText("Tequila Shot x 1")).toBeInTheDocument();

    await user.click(within(orderCard).getByRole("button", { name: "開始製作" }));
    orderCard = screen.getByTestId("staff-order-B001");
    await user.click(within(orderCard).getByRole("button", { name: "通知可取" }));

    await user.click(screen.getByRole("button", { name: "顧客端" }));
    expect(screen.getByText("可取酒")).toBeInTheDocument();
    expect(screen.getByText("請前往吧台取酒")).toBeInTheDocument();
  });

  it("keeps failed mock payments from creating an order", async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(
      screen.getByRole("button", { name: /加入 霓虹 Highball/i })
    );
    await user.click(screen.getByLabelText("模擬付款失敗"));
    await user.click(screen.getByRole("button", { name: /Apple Pay 付款/i }));

    expect(
      await screen.findByText("付款被取消或失敗，尚未建立訂單。")
    ).toBeInTheDocument();
    expect(screen.queryByText(/取酒號 B001/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "吧台端" }));
    expect(screen.getByText("目前沒有待處理訂單")).toBeInTheDocument();
  });

  it("switches between dark and bright visual themes", async () => {
    const user = userEvent.setup();

    render(<App />);

    expect(document.documentElement.dataset.theme).toBe("dark");

    await user.click(screen.getByRole("button", { name: "明亮版" }));
    expect(document.documentElement.dataset.theme).toBe("light");

    await user.click(screen.getByRole("button", { name: "暗黑版" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
