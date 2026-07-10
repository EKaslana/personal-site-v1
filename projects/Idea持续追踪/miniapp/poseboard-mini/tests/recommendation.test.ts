import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const { rankTemplates } = require("../shared/recommendation.cjs");
const curatedTemplates = require("../shared/curated-templates.cjs");

describe("poseboard mini recommendation", () => {
  it("ranks saved templates ahead of curated ones when style, scene, and outfit all match", () => {
    const savedTemplates = [
      {
        id: "saved-1",
        sourceType: "album",
        title: "我的咖啡店韩系参考",
        styleTags: ["韩系"],
        sceneTags: ["咖啡店"],
        outfitTags: ["衬衫", "浅色系"],
        poseTags: ["侧身"],
        favoriteReasonTags: ["自然"],
        isFavorite: true,
        createdAt: Date.now()
      }
    ];

    const profile = {
      preferredStyles: ["韩系"],
      frequentScenes: ["咖啡店"],
      outfitKeywords: ["衬衫", "浅色系"],
      posePreferences: ["侧身"]
    };

    const results = rankTemplates(savedTemplates, curatedTemplates, profile, {
      scene: "咖啡店",
      targetStyle: "韩系",
      outfitText: "浅色衬衫"
    });

    expect(results[0].template.id).toBe("saved-1");
    expect(results[0].reason).toContain("来自你的已存模板");
  });

  it("falls back to curated inspiration when there are no saved templates", () => {
    const results = rankTemplates([], curatedTemplates, null, {
      scene: "室内镜前",
      targetStyle: "极简",
      outfitText: "正式衬衫"
    });

    expect(results.length).toBeGreaterThan(0);
    expect(results[0].template.sourceType).toBe("curated");
    expect(results[0].reason).toContain("补充灵感");
  });
});
