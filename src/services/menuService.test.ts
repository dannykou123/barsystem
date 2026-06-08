import { describe, expect, it } from "vitest";
import { getAvailableMenuItems, getCategories, getMenuItems } from "./menuService";

describe("menuService", () => {
  it("provides seeded menu items with categories for the MVP demo", () => {
    const items = getMenuItems();
    const categories = getCategories();

    expect(items.length).toBeGreaterThanOrEqual(8);
    expect(categories).toContain("推薦");
    expect(categories).toContain("Shot");
    expect(items.every((item) => item.price > 0)).toBe(true);
  });

  it("filters unavailable items out of the customer menu", () => {
    const available = getAvailableMenuItems();

    expect(available.every((item) => item.available)).toBe(true);
  });
});
