import { menuSeed } from "../data/menuSeed";
import type { MenuCategory, MenuItem } from "../types";

export function getMenuItems(): MenuItem[] {
  return menuSeed;
}

export function getAvailableMenuItems(): MenuItem[] {
  return menuSeed.filter((item) => item.available);
}

export function getCategories(): MenuCategory[] {
  return Array.from(new Set(menuSeed.map((item) => item.category)));
}
