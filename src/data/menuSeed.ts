import type { MenuItem } from "../types";

export const menuSeed: MenuItem[] = [
  {
    id: "neon-highball",
    name: "霓虹 Highball",
    category: "推薦",
    price: 260,
    prepTimeMinutes: 2,
    tags: ["清爽", "快速出杯"],
    available: true
  },
  {
    id: "midnight-gin-tonic",
    name: "午夜 Gin Tonic",
    category: "推薦",
    price: 280,
    prepTimeMinutes: 3,
    tags: ["招牌", "微苦"],
    available: true
  },
  {
    id: "electric-mojito",
    name: "Electric Mojito",
    category: "調酒",
    price: 320,
    prepTimeMinutes: 5,
    tags: ["薄荷", "人氣"],
    available: true
  },
  {
    id: "afterdark-old-fashioned",
    name: "Afterdark Old Fashioned",
    category: "調酒",
    price: 380,
    prepTimeMinutes: 6,
    tags: ["濃烈", "經典"],
    available: true
  },
  {
    id: "tequila-shot",
    name: "Tequila Shot",
    category: "推薦",
    price: 180,
    prepTimeMinutes: 1,
    tags: ["派對", "快速"],
    available: true
  },
  {
    id: "jager-bomb",
    name: "Jager Bomb",
    category: "Shot",
    price: 220,
    prepTimeMinutes: 2,
    tags: ["能量", "熱門"],
    available: true
  },
  {
    id: "draft-lager",
    name: "Draft Lager",
    category: "啤酒",
    price: 190,
    prepTimeMinutes: 1,
    tags: ["生啤", "低等待"],
    available: true
  },
  {
    id: "zero-spark",
    name: "Zero Spark",
    category: "無酒精",
    price: 160,
    prepTimeMinutes: 2,
    tags: ["無酒精", "氣泡"],
    available: true
  },
  {
    id: "soldout-champagne",
    name: "限量香檳杯",
    category: "推薦",
    price: 420,
    prepTimeMinutes: 4,
    tags: ["售完"],
    available: false
  }
];
