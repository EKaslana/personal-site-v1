(() => {
const STORAGE_KEY = "yiran-personal-site-data";
const THEME_KEY = "yiran-personal-site-theme";
const HOME_HANDOFF_KEY = "yiran-personal-site-home-handoff";

const defaultSiteData = {
  meta: {
    brandMark: "✦",
    brandScript: "Yiran",
    location: "杭州，中国",
    email: "hello@yiran.design",
    experience: "6+ 年经验",
    status: "开放合作中",
    quote: "心有山海，静而不争",
    portraitBadge: "设计师",
    portraitImage: "assets/profile-photo.jpeg",
    copyright: "© 2026 Yiran. All rights reserved."
  },
  home: {
    kicker: "首页",
    title: "Yiran.",
    role: "UI/UX 设计师 & 前端开发者",
    lead: "以设计为舟，探索数字世界的诗意与秩序。",
    body: "我把个人品牌站视作一件可以持续维护的作品：既要有清晰的信息结构，也要保留东方留白与情绪氛围，让内容与体验一起生长。",
    primaryLabel: "查看我的作品",
    secondaryLabel: "下载简历",
    featuredTitle: "精选作品",
    featuredLinkLabel: "查看全部",
    introCopy: "独立设计师 & 前端开发者，拥有 6+ 年互联网产品设计与开发经验。擅长以 UI/UX 设计、设计系统搭建与前端实现，追求静治、优雅与实用的平衡。",
    contactTitle: "联系我",
    contactLead: "期待与你一起创造有趣的作品。",
    facts: [
      { label: "坐标", value: "杭州，中国" },
      { label: "经验", value: "6+ 年" },
      { label: "邮箱", value: "hello@yiran.design" },
      { label: "可接项目", value: "设计 / 开发 / 咨询" }
    ],
    featuredWorks: [
      {
        title: "数据可视化平台",
        category: "UI/UX · Dashboard",
        summary: "以信息密度、图表层级与数据可读性为核心的后台可视化界面。",
        tags: ["UI/UX", "数据可视化", "后台系统"],
        image: "assets/project-finance.png",
        date: "2024 / 12"
      },
      {
        title: "云栖文旅官网",
        category: "Web Design",
        summary: "围绕东方山水气质打造的文旅官网，强调品牌氛围与内容节奏。",
        tags: ["Web Design", "响应式", "品牌官网"],
        image: "assets/work-gradient-soft-lilac.jpg",
        date: "2024 / 10"
      },
      {
        title: "清韵 · 诗词 App",
        category: "UI/UX · Mobile",
        summary: "面向沉浸式阅读与轻交互体验的移动端产品概念设计。",
        tags: ["移动端", "UI/UX", "交互设计"],
        image: "assets/project-sudoku.png",
        date: "2024 / 09"
      }
    ]
  },
  about: {
    kicker: "关于我",
    title: "Hi, I'm Yiran.",
    subtitle: "用设计赋能产品，用体验连接人心。",
    body: "我是一名 UI/UX 设计师与前端开发者，专注于把复杂信息与真实需求整理成既好看又好用的数字体验。相信设计不只是视觉表达，更是组织问题、建立秩序与传递情绪的方式。",
    primaryLabel: "查看我的作品",
    secondaryLabel: "下载简历",
    timelineTitle: "成长经历",
    valuesTitle: "设计理念",
    skillsTitle: "技能摘要",
    timeline: [
      {
        range: "2024 - 至今",
        title: "独立设计师 & 开发者",
        description: "专注于数字产品设计与开发，为全球客户提供高保真界面与前端落地。"
      },
      {
        range: "2021 - 2024",
        title: "高级 UI/UX 设计师",
        description: "主导多款互联网产品设计，推动设计系统建设与跨端体验统一。"
      },
      {
        range: "2018 - 2021",
        title: "UI/UX 设计师",
        description: "参与从 0 到 1 的产品探索，完成设计、原型与交互迭代。"
      },
      {
        range: "2016 - 2018",
        title: "视觉设计师",
        description: "聚焦品牌视觉、海报与图形表达，建立审美与信息编排基础。"
      }
    ],
    values: [
      {
        title: "以用户为中心",
        description: "深入理解用户需求与真实场景，用设计创造清晰、安心、可达的体验。"
      },
      {
        title: "简约而不简单",
        description: "克制视觉表达，强化信息层级，让复杂内容被温柔地理解。"
      },
      {
        title: "持续成长",
        description: "保持审美、逻辑与技术并进，在设计与开发之间找到新的边界。"
      }
    ],
    skillGroups: [
      {
        title: "设计能力",
        items: ["UI/UX Design", "Design System", "交互设计", "视觉设计", "原型设计", "用户研究"]
      },
      {
        title: "开发能力",
        items: ["HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Node.js"]
      }
    ],
    tools: ["Figma", "Sketch", "Photoshop", "Illustrator", "Vue.js", "Sass"]
  },
  works: {
    title: "My Works",
    subtitle: "精选作品",
    description: "用设计与代码，探索美与功能的平衡，创造有价值的数字体验。",
    sortOptions: ["最新发布", "项目名称"],
    projects: [
      {
        title: "数据可视化平台",
        category: "数据可视化",
        type: "Dashboard Design",
        summary: "为企业级数据平台设计的可视化看板，提升数据洞察效率与决策体验。",
        tags: ["UI/UX", "数据可视化", "后台系统"],
        date: "2024 / 12",
        image: "assets/project-finance.png"
      },
      {
        title: "云栖文旅官网",
        category: "Web 设计",
        type: "Website Design",
        summary: "文旅品牌官网设计，融合东方文化气质与自然意境，传递品牌故事。",
        tags: ["Web Design", "响应式", "品牌官网"],
        date: "2024 / 10",
        image: "assets/work-gradient-soft-lilac.jpg"
      },
      {
        title: "清韵 · 诗词 App",
        category: "移动端设计",
        type: "Mobile App Design",
        summary: "诗词阅读与创作应用，专注于沉浸式阅读体验与温柔交互。",
        tags: ["UI/UX", "移动端", "交互设计"],
        date: "2024 / 09",
        image: "assets/project-sudoku.png"
      },
      {
        title: "星辰科技官网",
        category: "Web 设计",
        type: "Website Design",
        summary: "科技公司官网设计，强调未来感、可信度与品牌表达。",
        tags: ["Web Design", "品牌官网", "响应式"],
        date: "2024 / 08",
        image: "assets/work-crystal-pastel.jpg"
      },
      {
        title: "云栖茶文化品牌",
        category: "品牌设计",
        type: "Brand Design",
        summary: "围绕茶文化品牌的视觉系统，包含包装方向与官网延展概念。",
        tags: ["品牌设计", "视觉设计", "Web Design"],
        date: "2024 / 07",
        image: "assets/work-brush-lilac.jpg"
      },
      {
        title: "轻语记账 App",
        category: "移动端设计",
        type: "Mobile App Design",
        summary: "面向年轻用户的个人记账应用，强调简洁、平静与高效记录。",
        tags: ["UI/UX", "移动端", "金融理财"],
        date: "2024 / 06",
        image: "assets/work-hydrangea.jpg"
      },
      {
        title: "Product Flow Agent",
        category: "UI/UX 设计",
        type: "AI Product Design",
        summary: "把模糊想法整理成 7 步可执行 PRD 的 AI 产品工作流界面。",
        tags: ["AI 产品", "UI/UX", "流程设计"],
        date: "2024 / 05",
        image: "assets/project-product-flow-agent.png"
      },
      {
        title: "交互练习集",
        category: "UI/UX 设计",
        type: "Interaction Study",
        summary: "围绕东方意境与现代界面语言的多组交互动效与版式实验。",
        tags: ["交互设计", "设计实验", "视觉系统"],
        date: "2024 / 04",
        image: "assets/hero-lavender.jpg"
      }
    ]
  },
  shared: {
    contacts: [
      { label: "邮箱", value: "hello@yiran.design", href: "mailto:hello@yiran.design" },
      { label: "Dribbble", value: "dribbble.com/yiran", href: "https://dribbble.com" },
      { label: "GitHub", value: "github.com/yiran", href: "https://github.com" },
      { label: "位置", value: "杭州，中国", href: "" }
    ],
    socials: [
      { label: "Dribbble", short: "Dr", href: "https://dribbble.com" },
      { label: "GitHub", short: "Gh", href: "https://github.com" },
      { label: "LinkedIn", short: "In", href: "https://linkedin.com" },
      { label: "知乎", short: "知", href: "https://zhihu.com" }
    ],
    footerLinks: [
      { label: "隐私政策", href: "#" },
      { label: "使用条款", href: "#" },
      { label: "网站地图", href: "#" }
    ]
  }
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function resetStateFromUrl() {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get("reset") !== "1") {
      return false;
    }

    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(THEME_KEY);
    window.sessionStorage.removeItem(HOME_HANDOFF_KEY);
    url.searchParams.delete("reset");
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    return true;
  } catch {
    return false;
  }
}

function mergeDefaults(defaultValue, inputValue) {
  if (Array.isArray(defaultValue)) {
    return Array.isArray(inputValue) ? inputValue : clone(defaultValue);
  }

  if (defaultValue && typeof defaultValue === "object") {
    const source = inputValue && typeof inputValue === "object" ? inputValue : {};
    return Object.fromEntries(
      Object.entries(defaultValue).map(([key, value]) => [key, mergeDefaults(value, source[key])])
    );
  }

  return inputValue ?? defaultValue;
}

function loadSiteData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return clone(defaultSiteData);
    }

    return mergeDefaults(defaultSiteData, JSON.parse(raw));
  } catch {
    return clone(defaultSiteData);
  }
}

function saveSiteData(data) {
  const normalized = mergeDefaults(defaultSiteData, data);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized, null, 2));
  return normalized;
}

function resetSiteData() {
  window.localStorage.removeItem(STORAGE_KEY);
  return clone(defaultSiteData);
}

function exportSiteData(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "yiran-personal-site-data.json";
  anchor.click();
  URL.revokeObjectURL(url);
}

async function importSiteData(file) {
  const text = await file.text();
  return mergeDefaults(defaultSiteData, JSON.parse(text));
}

function loadThemePreference() {
  return window.localStorage.getItem(THEME_KEY) || "moon";
}

function saveThemePreference(theme) {
  window.localStorage.setItem(THEME_KEY, theme);
}

resetStateFromUrl();

window.YiranSiteData = {
  defaultSiteData,
  exportSiteData,
  importSiteData,
  loadSiteData,
  loadThemePreference,
  resetSiteData,
  saveSiteData,
  saveThemePreference,
};
})();
