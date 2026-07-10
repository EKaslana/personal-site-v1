import { describe, expect, it } from "vitest";
import { datedReadableFileName, humanReadableTitleFromText, plainReadableFileName } from "./naming.js";

describe("humanReadableTitleFromText", () => {
  it("prefers a natural sentence instead of an opaque id", () => {
    const title = humanReadableTitleFromText(
      "我想整理一个关于 AI 产品方向的阶段性判断，并且保留长期复用价值。",
      "默认标题"
    );

    expect(title).toContain("AI 产品方向");
  });

  it("builds a readable plain file name", () => {
    expect(plainReadableFileName("AI 产品方向的阶段性判断")).toBe("AI-产品方向的阶段性判断.md");
  });

  it("adds a date prefix for session-style file names", () => {
    const fileName = datedReadableFileName("怎么快速理解期权基础", new Date("2026-07-09T00:00:00.000Z"));
    expect(fileName).toBe("2026-07-09-怎么快速理解期权基础.md");
  });
});
