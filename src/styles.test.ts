import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("visual palette", () => {
  it("does not use blue or cyan accent colors for the nightclub theme", () => {
    const css = readFileSync("src/styles.css", "utf8");

    expect(css).not.toMatch(/#22d3ee|34,\s*211,\s*238|cyan|blue/i);
  });
});
