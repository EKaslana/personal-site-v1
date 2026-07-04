import fs from "node:fs";
import path from "node:path";

export const REQUIRED_FIELDS = [
  { key: "productName", label: "产品名称", aliases: ["产品名称", "产品名", "项目名称", "Product Name"] },
  { key: "productGoal", label: "产品目标", aliases: ["产品目标", "目标", "Product Goal"] },
  { key: "targetUsers", label: "目标用户", aliases: ["目标用户", "适合谁用", "用户", "Target Users"] },
  { key: "problemDefinition", label: "问题定义", aliases: ["问题定义", "用户问题", "Problem Definition"] },
  { key: "mvpFeatures", label: "MVP 功能", aliases: ["MVP 功能", "最小 Demo", "MVP", "核心功能"] },
  { key: "userFlow", label: "用户流程", aliases: ["用户流程", "页面/交互流程", "核心流程", "流程"] },
  { key: "inputs", label: "输入", aliases: ["输入", "输入数据", "用户输入"] },
  { key: "outputs", label: "输出", aliases: ["输出", "输出结果", "结果"] },
  { key: "constraints", label: "约束条件", aliases: ["约束条件", "限制条件", "技术约束", "约束"] },
  { key: "nonMvpFeatures", label: "非 MVP 功能", aliases: ["非 MVP 功能", "暂不做", "不做哪些功能"] },
  { key: "extensionPoints", label: "后续扩展点", aliases: ["后续扩展点", "后续扩展方向", "扩展方向"] }
];

export const PRD_SEARCH_PATHS = [
  "docs/prd.md",
  "docs/PRD.md",
  "product-flow/outputs/prd.md",
  ".product-flow/latest/prd.md"
];

export function parseArgs(argv) {
  const args = { help: false, prd: "" };

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];

    if (value === "--help" || value === "-h") {
      args.help = true;
      continue;
    }

    if (value === "--prd") {
      args.prd = argv[index + 1] ?? "";
      index += 1;
      continue;
    }

    if (value.startsWith("--prd=")) {
      args.prd = value.slice("--prd=".length);
    }
  }

  return args;
}

export function findPrd(rootDir, explicitPath = "") {
  if (explicitPath) {
    const absolutePath = path.resolve(rootDir, explicitPath);
    return fs.existsSync(absolutePath) ? absolutePath : "";
  }

  for (const relativePath of PRD_SEARCH_PATHS) {
    const absolutePath = path.join(rootDir, relativePath);
    if (fs.existsSync(absolutePath)) {
      return absolutePath;
    }
  }

  return "";
}

export function readPrdSource(rootDir, explicitPath = "") {
  const prdPath = findPrd(rootDir, explicitPath);
  if (prdPath) {
    return {
      path: prdPath,
      relativePath: path.relative(rootDir, prdPath),
      content: fs.readFileSync(prdPath, "utf8"),
      sourceType: "prd"
    };
  }

  const readmePath = path.join(rootDir, "README.md");
  if (fs.existsSync(readmePath)) {
    return {
      path: readmePath,
      relativePath: "README.md",
      content: fs.readFileSync(readmePath, "utf8"),
      sourceType: "readme-fallback"
    };
  }

  return {
    path: "",
    relativePath: "",
    content: "",
    sourceType: "missing"
  };
}

function normalizeLines(value) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^[-*]\s+/, "").replace(/^\d+\.\s+/, ""));
}

function extractHeadingBlock(markdown, aliases) {
  const lines = markdown.split("\n");

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim();
    const heading = line.match(/^#{1,4}\s+(.+)$/);
    if (!heading) {
      continue;
    }

    const title = heading[1].trim().replace(/[:：]$/, "");
    if (!aliases.some((alias) => title.toLowerCase().includes(alias.toLowerCase()))) {
      continue;
    }

    const block = [];
    for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
      if (/^#{1,4}\s+/.test(lines[cursor])) {
        break;
      }
      block.push(lines[cursor]);
    }

    return normalizeLines(block.join("\n"));
  }

  return [];
}

function inferProductName(markdown, rootDir) {
  const title = markdown.match(/^#\s+(.+)$/m);
  if (title?.[1]) {
    return title[1].trim();
  }

  const packagePath = path.join(rootDir, "package.json");
  if (fs.existsSync(packagePath)) {
    try {
      const packageJson = JSON.parse(fs.readFileSync(packagePath, "utf8"));
      if (packageJson.name) {
        return packageJson.name;
      }
    } catch {
      return "";
    }
  }

  return "";
}

function inferFromIntro(markdown) {
  const firstParagraph = markdown
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line && !line.startsWith("#") && !line.startsWith("-"));

  return firstParagraph ? [firstParagraph] : [];
}

export function buildPrdContext(source, rootDir) {
  const markdown = source.content;
  const fields = {};
  const validation = [];

  for (const field of REQUIRED_FIELDS) {
    let value = extractHeadingBlock(markdown, field.aliases);
    let status = value.length > 0 ? "explicit" : "missing";

    if (field.key === "productName" && value.length === 0) {
      const inferred = inferProductName(markdown, rootDir);
      if (inferred) {
        value = [inferred];
        status = "inferred";
      }
    }

    if (field.key === "productGoal" && value.length === 0) {
      const inferred = inferFromIntro(markdown);
      if (inferred.length > 0) {
        value = inferred;
        status = "inferred";
      }
    }

    if (field.key === "problemDefinition" && value.length === 0 && fields.productGoal?.items?.length) {
      value = [`围绕「${fields.productGoal.items[0]}」验证核心用户问题。`];
      status = "inferred";
    }

    if (field.key === "constraints" && value.length === 0) {
      value = ["优先使用现有前端技术栈，本地 mock，避免复杂后端、数据库、登录、支付和权限系统。"];
      status = "inferred";
    }

    if (field.key === "nonMvpFeatures" && value.length === 0) {
      value = ["真实多用户协作、支付、权限、生产数据库、复杂后端服务。"];
      status = "inferred";
    }

    fields[field.key] = {
      label: field.label,
      status,
      items: value
    };

    validation.push({
      field: field.key,
      label: field.label,
      status,
      items: value
    });
  }

  const productName = fields.productName.items[0] || "Untitled Demo";
  const hasAi = /AI|LLM|Agent|生成|模型|智能/i.test(markdown);
  const hasMemory = /记忆|保存|历史|localStorage|持久/i.test(markdown);

  const missingFields = validation.filter((field) => field.status === "missing").map((field) => field.field);
  const assumptions = validation
    .filter((field) => field.status === "inferred")
    .map((field) => `${field.label} was inferred from available PRD context.`);

  return {
    version: "0.1.0",
    source_prd_path: source.relativePath,
    created_at: new Date().toISOString(),
    source: {
      path: source.relativePath,
      sourceType: source.sourceType
    },
    productName,
    fields,
    capabilities: {
      needsAi: hasAi,
      needsLocalStorage: hasMemory,
      needsBackend: /后端|服务端|API 路由|数据库/i.test(markdown)
    },
    missing_fields: missingFields,
    assumptions,
    warnings: source.sourceType === "readme-fallback" ? ["No standard PRD file was found; README.md was used as fallback context."] : [],
    extractedAt: new Date().toISOString()
  };
}

export function renderValidationReport(context) {
  const missing = Object.values(context.fields).filter((field) => field.status === "missing");
  const inferred = Object.values(context.fields).filter((field) => field.status === "inferred");

  const lines = [
    "# PRD Validation Report",
    "",
    `- 输入 PRD: ${context.source.path || "未找到，使用最小空上下文"}`,
    `- 来源类型: ${context.source.sourceType}`,
    `- 校验时间: ${context.extractedAt}`,
    `- 缺失字段数: ${missing.length}`,
    `- 推断字段数: ${inferred.length}`,
    "",
    "## 字段状态",
    ""
  ];

  for (const field of Object.values(context.fields)) {
    lines.push(`- ${field.label}: ${field.status}`);
    if (field.items.length > 0) {
      lines.push(`  - ${field.items.join("; ")}`);
    }
  }

  lines.push("", "## 处理策略", "");

  if (missing.length === 0) {
    lines.push("- PRD 字段足够，允许继续生成 Demo。");
  } else {
    lines.push("- 字段不完整，但不阻塞流程。缺失字段会以最小 mock 方案继续推进。");
    lines.push("- 无法推断的字段会保留 missing 标记，供 Handoff 阶段提示补齐。");
  }

  return `${lines.join("\n")}\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = parseArgs(process.argv.slice(2));
  const rootDir = process.cwd();

  if (args.help) {
    console.log("Usage: node scripts/demo-builder/validate-prd.mjs [--prd path/to/prd.md]");
    process.exit(0);
  }

  const source = readPrdSource(rootDir, args.prd);
  const context = buildPrdContext(source, rootDir);
  console.log(JSON.stringify(context, null, 2));
}
