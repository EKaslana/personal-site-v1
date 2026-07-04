const {
  defaultSiteData,
  exportSiteData,
  importSiteData,
  loadSiteData,
  resetSiteData,
  saveSiteData,
} = window.YiranSiteData;

let state = loadSiteData();

const statusNode = document.getElementById("admin-status");
const previewFrame = document.getElementById("preview-frame");
const previewButtons = Array.from(document.querySelectorAll("[data-preview-page]"));
const exportButton = document.getElementById("export-json-button");
const importInput = document.getElementById("import-json-input");
const resetButton = document.getElementById("reset-data-button");

let previewReloadTimer = 0;

const simpleSections = [
  {
    containerId: "editor-brand-fields",
    fields: [
      { path: "meta.brandMark", label: "品牌符号" },
      { path: "meta.brandScript", label: "品牌签名" },
      { path: "meta.location", label: "位置" },
      { path: "meta.email", label: "邮箱" },
      { path: "meta.experience", label: "经验" },
      { path: "meta.status", label: "状态" },
      { path: "meta.quote", label: "题字", multiline: true },
      { path: "meta.portraitBadge", label: "头像角标" },
      { path: "meta.portraitImage", label: "头像图片路径" },
      { path: "meta.copyright", label: "版权文案" },
    ],
  },
  {
    containerId: "editor-home-fields",
    fields: [
      { path: "home.kicker", label: "首页眉标" },
      { path: "home.title", label: "首页主标题" },
      { path: "home.role", label: "首页角色" },
      { path: "home.lead", label: "首页短句", multiline: true },
      { path: "home.body", label: "首页正文", multiline: true },
      { path: "home.primaryLabel", label: "首页主按钮" },
      { path: "home.secondaryLabel", label: "首页次按钮" },
      { path: "home.featuredTitle", label: "精选作品标题" },
      { path: "home.featuredLinkLabel", label: "精选作品链接文案" },
      { path: "home.introCopy", label: "首页关于我简介", multiline: true },
      { path: "home.contactTitle", label: "联系区标题" },
      { path: "home.contactLead", label: "联系区引导语", multiline: true },
    ],
  },
  {
    containerId: "editor-about-fields",
    fields: [
      { path: "about.kicker", label: "关于我眉标" },
      { path: "about.title", label: "关于我主标题" },
      { path: "about.subtitle", label: "关于我副标题", multiline: true },
      { path: "about.body", label: "关于我正文", multiline: true },
      { path: "about.primaryLabel", label: "关于我主按钮" },
      { path: "about.secondaryLabel", label: "关于我次按钮" },
      { path: "about.timelineTitle", label: "经历区标题" },
      { path: "about.valuesTitle", label: "理念区标题" },
      { path: "about.skillsTitle", label: "技能区标题" },
    ],
  },
  {
    containerId: "editor-works-fields",
    fields: [
      { path: "works.title", label: "作品页英文标题" },
      { path: "works.subtitle", label: "作品页中文标题" },
      { path: "works.description", label: "作品页简介", multiline: true },
      { path: "works.sortOptions.0", label: "排序选项 1" },
      { path: "works.sortOptions.1", label: "排序选项 2" },
    ],
  },
  {
    containerId: "editor-contact-fields",
    fields: [
      { path: "home.contactTitle", label: "联系标题" },
      { path: "home.contactLead", label: "联系引导语", multiline: true },
    ],
  },
];

const repeaterSections = [
  {
    containerId: "editor-home-featured",
    title: "首页精选作品",
    path: "home.featuredWorks",
    addLabel: "新增精选作品",
    defaults: {
      title: "新作品",
      category: "UI/UX",
      summary: "请输入作品简介。",
      tags: ["UI/UX", "案例"],
      image: "assets/project-finance.png",
      date: "2024 / 01",
    },
    fields: [
      { key: "title", label: "标题" },
      { key: "category", label: "分类" },
      { key: "summary", label: "简介", multiline: true },
      { key: "tags", label: "标签（逗号分隔）", isList: true },
      { key: "image", label: "图片路径" },
      { key: "date", label: "日期" },
    ],
  },
  {
    containerId: "editor-home-skills",
    title: "首页与关于我技能分组",
    path: "about.skillGroups",
    addLabel: "新增技能分组",
    defaults: {
      title: "新分组",
      items: ["技能 1", "技能 2"],
    },
    fields: [
      { key: "title", label: "分组标题" },
      { key: "items", label: "标签（逗号分隔）", isList: true, multiline: true },
    ],
  },
  {
    containerId: "editor-about-timeline",
    title: "关于我时间轴",
    path: "about.timeline",
    addLabel: "新增经历",
    defaults: {
      range: "2024 - 至今",
      title: "新经历",
      description: "请输入经历说明。",
    },
    fields: [
      { key: "range", label: "时间范围" },
      { key: "title", label: "职位 / 身份" },
      { key: "description", label: "说明", multiline: true },
    ],
  },
  {
    containerId: "editor-about-values",
    title: "关于我设计理念",
    path: "about.values",
    addLabel: "新增理念",
    defaults: {
      title: "新理念",
      description: "请输入理念说明。",
    },
    fields: [
      { key: "title", label: "标题" },
      { key: "description", label: "说明", multiline: true },
    ],
  },
  {
    containerId: "editor-about-skills",
    title: "关于我工具栈",
    path: "about.tools",
    addLabel: "新增工具",
    defaults: "New Tool",
    primitive: true,
    primitiveLabel: "工具名"
  },
  {
    containerId: "editor-works-projects",
    title: "作品列表",
    path: "works.projects",
    addLabel: "新增作品",
    defaults: {
      title: "新作品",
      category: "UI/UX 设计",
      type: "Project Type",
      summary: "请输入作品说明。",
      tags: ["UI/UX", "案例"],
      date: "2024 / 01",
      image: "assets/project-finance.png",
    },
    fields: [
      { key: "title", label: "标题" },
      { key: "category", label: "分类" },
      { key: "type", label: "类型" },
      { key: "summary", label: "简介", multiline: true },
      { key: "tags", label: "标签（逗号分隔）", isList: true },
      { key: "date", label: "日期" },
      { key: "image", label: "图片路径" },
    ],
  },
  {
    containerId: "editor-shared-contacts",
    title: "联系方式列表",
    path: "shared.contacts",
    addLabel: "新增联系方式",
    defaults: {
      label: "渠道",
      value: "内容",
      href: "",
    },
    fields: [
      { key: "label", label: "标签" },
      { key: "value", label: "内容" },
      { key: "href", label: "链接（可留空）" },
    ],
  },
  {
    containerId: "editor-shared-socials",
    title: "社交入口",
    path: "shared.socials",
    addLabel: "新增社交入口",
    defaults: {
      label: "平台",
      short: "PL",
      href: "https://example.com",
    },
    fields: [
      { key: "label", label: "平台名称" },
      { key: "short", label: "短字符" },
      { key: "href", label: "链接" },
    ],
  },
  {
    containerId: "editor-footer-links",
    title: "页脚链接",
    path: "shared.footerLinks",
    addLabel: "新增页脚链接",
    defaults: {
      label: "链接标题",
      href: "#",
    },
    fields: [
      { key: "label", label: "标题" },
      { key: "href", label: "链接" },
    ],
  },
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function setStatus(text) {
  if (statusNode) {
    statusNode.textContent = text;
  }
}

function getByPath(source, path) {
  return path.split(".").reduce((result, part) => {
    if (result == null) return undefined;
    return result[part];
  }, source);
}

function setByPath(source, path, value) {
  const parts = path.split(".");
  const last = parts.pop();
  const target = parts.reduce((result, part) => {
    if (result[part] == null) {
      result[part] = {};
    }
    return result[part];
  }, source);

  if (last != null) {
    target[last] = value;
  }
}

function persistState(message = "已自动保存到本地。") {
  state = saveSiteData(state);
  setStatus(message);
  window.clearTimeout(previewReloadTimer);
  previewReloadTimer = window.setTimeout(() => {
    previewFrame?.contentWindow?.location.reload();
  }, 220);
}

function createField({ label, value, multiline = false, onInput }) {
  const wrapper = document.createElement("label");
  wrapper.className = "admin-field";

  const title = document.createElement("span");
  title.textContent = label;
  wrapper.appendChild(title);

  const input = multiline ? document.createElement("textarea") : document.createElement("input");
  input.value = value ?? "";
  input.addEventListener("input", () => onInput(input.value));
  wrapper.appendChild(input);
  return wrapper;
}

function renderSimpleSections() {
  simpleSections.forEach((section) => {
    const container = document.getElementById(section.containerId);
    if (!container) return;
    container.innerHTML = "";

    section.fields.forEach((field) => {
      container.appendChild(
        createField({
          label: field.label,
          value: getByPath(state, field.path),
          multiline: field.multiline,
          onInput: (value) => {
            setByPath(state, field.path, value);
            persistState();
          },
        })
      );
    });
  });
}

function normalizeListInput(value) {
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function renderRepeaterSection(config) {
  const container = document.getElementById(config.containerId);
  if (!container) return;
  const items = getByPath(state, config.path);

  container.innerHTML = `
    <div class="admin-repeater__header">
      <h3>${config.title}</h3>
      <button type="button" class="pill-button pill-button--ghost" data-add-item>${config.addLabel}</button>
    </div>
    <div class="admin-repeater__body"></div>
  `;

  const body = container.querySelector(".admin-repeater__body");
  const addButton = container.querySelector("[data-add-item]");
  if (!body || !(addButton instanceof HTMLButtonElement)) return;

  addButton.addEventListener("click", () => {
    items.push(clone(config.defaults));
    persistState(`${config.title} 已新增一项。`);
    renderAllRepeaters();
  });

  items.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "admin-item-card";

    const top = document.createElement("div");
    top.className = "admin-item-card__top";
    top.innerHTML = `
      <strong>${config.primitive ? `${config.title} ${index + 1}` : item.title || item.label || `${config.title} ${index + 1}`}</strong>
      <button type="button" class="icon-button" aria-label="删除条目">×</button>
    `;

    const removeButton = top.querySelector("button");
    removeButton?.addEventListener("click", () => {
      items.splice(index, 1);
      persistState(`${config.title} 已删除一项。`);
      renderAllRepeaters();
    });

    card.appendChild(top);

    if (config.primitive) {
      card.appendChild(
        createField({
          label: config.primitiveLabel || "内容",
          value: item,
          onInput: (value) => {
            items[index] = value;
            persistState();
          },
        })
      );
      body.appendChild(card);
      return;
    }

    const grid = document.createElement("div");
    grid.className = "admin-field-grid";

    config.fields.forEach((field) => {
      const rawValue = item[field.key];
      const value = field.isList && Array.isArray(rawValue) ? rawValue.join(", ") : rawValue;

      grid.appendChild(
        createField({
          label: field.label,
          value,
          multiline: field.multiline,
          onInput: (nextValue) => {
            item[field.key] = field.isList ? normalizeListInput(nextValue) : nextValue;
            persistState();
          },
        })
      );
    });

    card.appendChild(grid);
    body.appendChild(card);
  });
}

function renderAllRepeaters() {
  repeaterSections.forEach(renderRepeaterSection);
}

function setPreviewPage(pageName) {
  previewButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.previewPage === pageName);
  });

  if (previewFrame) {
    previewFrame.src = pageName;
  }
}

function bindPreviewButtons() {
  previewButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setPreviewPage(button.dataset.previewPage || "index.html");
    });
  });
}

function bindImports() {
  exportButton?.addEventListener("click", () => {
    exportSiteData(state);
    setStatus("当前配置已导出为 JSON。");
  });

  importInput?.addEventListener("change", async () => {
    const file = importInput.files?.[0];
    if (!file) return;

    try {
      state = await importSiteData(file);
      persistState("已导入 JSON，并写入本地预览配置。");
      render();
    } catch {
      setStatus("导入失败，请检查 JSON 格式。");
    } finally {
      importInput.value = "";
    }
  });

  resetButton?.addEventListener("click", () => {
    state = resetSiteData();
    saveSiteData(defaultSiteData);
    state = loadSiteData();
    render();
    setStatus("已恢复默认配置。");
  });
}

function render() {
  renderSimpleSections();
  renderAllRepeaters();
}

function init() {
  bindPreviewButtons();
  bindImports();
  setPreviewPage("index.html");
  render();
}

init();
