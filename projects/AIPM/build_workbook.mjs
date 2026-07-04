import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const inputPath = path.join(__dirname, "data/raw/jobs.json");
const outputDir = path.join(__dirname, "outputs", "ai_pm_2026_autumn");
const outputPath = path.join(outputDir, "2026秋招_AI产品经理投递池.xlsx");
const previewDir = path.join(outputDir, "previews");

const rows = JSON.parse(await fs.readFile(inputPath, "utf8"));

const columns = [
  "公司",
  "公司分层",
  "内/外企",
  "城市",
  "岗位名称",
  "岗位通道标签",
  "投递类型",
  "是否26届可投",
  "优先级",
  "核心JD要求",
  "学历/专业要求",
  "经验要求",
  "AI相关性评分",
  "官方JD链接",
  "官方投递链接",
  "官方是否写薪资",
  "薪资区间",
  "薪资周期/发薪月数",
  "薪资来源类型",
  "薪资来源链接",
  "最近核验日期",
  "备注",
];

const fieldMap = {
  公司: "company",
  公司分层: "company_tier",
  "内/外企": "domestic_or_foreign",
  城市: "city",
  岗位名称: "role_title",
  岗位通道标签: "role_tag",
  投递类型: "application_type",
  是否26届可投: "eligible_26",
  优先级: "priority",
  核心JD要求: "jd_core",
  "学历/专业要求": "education_requirement",
  经验要求: "experience_requirement",
  AI相关性评分: "ai_relevance_score",
  官方JD链接: "official_jd_url",
  官方投递链接: "official_apply_url",
  官方是否写薪资: "official_salary_written",
  薪资区间: "salary_range",
  "薪资周期/发薪月数": "salary_period",
  薪资来源类型: "salary_source_type",
  薪资来源链接: "salary_source_url",
  最近核验日期: "verified_date",
  备注: "notes",
};

const sheetOrder = ["大厂", "中厂", "小厂"];
const titleFill = {
  大厂: "#0F4C81",
  中厂: "#0E6E55",
  小厂: "#8B5E34",
};

const workbook = Workbook.create();

function rowsForTier(tier) {
  return rows.filter((row) => row.company_tier === tier);
}

for (const tier of sheetOrder) {
  const sheet = workbook.worksheets.add(tier);
  const tierRows = rowsForTier(tier);
  const matrix = [columns, ...tierRows.map((row) => columns.map((col) => row[fieldMap[col]] ?? ""))];
  const endCol = String.fromCharCode("A".charCodeAt(0) + columns.length - 1);
  const fullRange = `A1:${endCol}${matrix.length}`;
  const headerRange = `A1:${endCol}1`;
  const bodyRange = matrix.length > 1 ? `A2:${endCol}${matrix.length}` : null;

  sheet.getRange(fullRange).values = matrix;
  sheet.freezePanes.freezeRows(1);
  sheet.showGridLines = false;

  sheet.getRange(headerRange).format = {
    fill: titleFill[tier],
    font: { bold: true, color: "#FFFFFF" },
    wrapText: true,
    horizontalAlignment: "center",
    verticalAlignment: "center",
    borders: { preset: "all", style: "thin", color: "#D9E2F3" },
  };
  sheet.getRange(headerRange).format.rowHeightPx = 30;

  if (bodyRange) {
    sheet.getRange(bodyRange).format = {
      borders: { preset: "inside", style: "thin", color: "#E5E7EB" },
      verticalAlignment: "top",
      wrapText: true,
    };
    sheet.getRange(`A2:I${matrix.length}`).format.horizontalAlignment = "left";
    sheet.getRange(`M2:M${matrix.length}`).format.horizontalAlignment = "center";
    sheet.getRange(`Q2:Q${matrix.length}`).format.horizontalAlignment = "right";
    sheet.getRange(`U2:U${matrix.length}`).format.numberFormat = "yyyy-mm-dd";

    sheet.getRange(`H2:H${matrix.length}`).conditionalFormats.add("containsText", {
      text: "是",
      format: { fill: "#E8F5E9", font: { color: "#166534", bold: true } },
    });
    sheet.getRange(`H2:H${matrix.length}`).conditionalFormats.add("containsText", {
      text: "否",
      format: { fill: "#FEF2F2", font: { color: "#B91C1C", bold: true } },
    });
    sheet.getRange(`I2:I${matrix.length}`).conditionalFormats.add("containsText", {
      text: "P1",
      format: { fill: "#E0F2FE", font: { color: "#075985", bold: true } },
    });
    sheet.getRange(`I2:I${matrix.length}`).conditionalFormats.add("containsText", {
      text: "P2",
      format: { fill: "#FEF3C7", font: { color: "#92400E", bold: true } },
    });
    sheet.getRange(`I2:I${matrix.length}`).conditionalFormats.add("containsText", {
      text: "P3",
      format: { fill: "#F3F4F6", font: { color: "#374151", bold: true } },
    });
  }

  const widths = {
    A: 14,
    B: 10,
    C: 9,
    D: 12,
    E: 26,
    F: 20,
    G: 14,
    H: 13,
    I: 8,
    J: 42,
    K: 22,
    L: 22,
    M: 10,
    N: 28,
    O: 28,
    P: 12,
    Q: 14,
    R: 16,
    S: 18,
    T: 24,
    U: 12,
    V: 34,
  };

  for (const [col, width] of Object.entries(widths)) {
    sheet.getRange(`${col}:${col}`).format.columnWidth = width;
  }

  const table = sheet.tables.add(fullRange, true, `${tier}Jobs`);
  table.showFilterButton = true;
  table.style = "TableStyleMedium2";
  table.showBandedColumns = false;
}

await fs.mkdir(outputDir, { recursive: true });
await fs.mkdir(previewDir, { recursive: true });

for (const tier of sheetOrder) {
  const preview = await workbook.render({
    sheetName: tier,
    autoCrop: "all",
    scale: 1,
    format: "png",
  });
  await fs.writeFile(
    path.join(previewDir, `${tier}.png`),
    new Uint8Array(await preview.arrayBuffer()),
  );
}

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);

console.log(JSON.stringify({ outputPath }, null, 2));
