function includesAny(list, targetList) {
  return (list || []).some((item) => (targetList || []).includes(item));
}

function outfitScore(template, outfitText) {
  const value = String(outfitText || "").toLowerCase();
  const mappings = [
    { tag: "衬衫", terms: ["衬衫", "shirt"] },
    { tag: "裙装", terms: ["裙", "skirt", "连衣"] },
    { tag: "裤装", terms: ["裤", "pants", "牛仔"] },
    { tag: "浅色系", terms: ["白", "浅", "奶油", "light"] },
    { tag: "深色系", terms: ["黑", "深", "dark"] },
    { tag: "休闲", terms: ["休闲", "casual", "牛仔"] },
    { tag: "正式", terms: ["西装", "通勤", "正装", "formal"] }
  ];

  return mappings.reduce((sum, item) => {
    if (!(template.outfitTags || []).includes(item.tag)) {
      return sum;
    }
    return sum + (item.terms.some((term) => value.includes(term)) ? 18 : 0);
  }, 0);
}

function scoreTemplate(template, profile, input, sourceBias) {
  let score = sourceBias;
  const reasons = [];

  if ((template.styleTags || []).includes(input.targetStyle)) {
    score += 60;
    reasons.push("匹配目标风格");
  } else if (includesAny(template.styleTags, profile.preferredStyles || [])) {
    score += 24;
    reasons.push("接近你的常用风格");
  }

  if ((template.sceneTags || []).includes(input.scene)) {
    score += 40;
    reasons.push("匹配当前场景");
  }

  const lookScore = outfitScore(template, input.outfitText);
  if (lookScore > 0) {
    score += lookScore;
    reasons.push("穿搭关键词相关");
  }

  if (includesAny(template.poseTags, profile.posePreferences || [])) {
    score += 12;
    reasons.push("符合你的常拍姿势");
  }

  if (template.isFavorite) {
    score += 10;
    reasons.push("你已收藏");
  }

  if (template.lastUsedAt && (Date.now() - template.lastUsedAt) < 72 * 3600 * 1000) {
    score += 6;
    reasons.push("最近用过");
  }

  return {
    template,
    score,
    reason: `${template.sourceType === "curated" ? "补充灵感" : "来自你的已存模板"}${reasons.length ? " · " + reasons.join(" · ") : ""}`
  };
}

function rankTemplates(savedTemplates, curatedTemplates, profile, input) {
  const safeProfile = profile || {
    preferredStyles: [],
    frequentScenes: [],
    outfitKeywords: [],
    posePreferences: []
  };

  const saved = (savedTemplates || []).map((template) => scoreTemplate(template, safeProfile, input, 200));
  const curated = (curatedTemplates || []).map((template) => scoreTemplate(template, safeProfile, input, 0));

  return saved.concat(curated).sort((left, right) => {
    if (right.score === left.score) {
      return (right.template.createdAt || 0) - (left.template.createdAt || 0);
    }
    return right.score - left.score;
  });
}

module.exports = {
  rankTemplates
};
