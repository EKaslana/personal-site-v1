import fs from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { FileBlob, SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = path.resolve("outputs/modern_protagonist_exec");
const xlsxPath = path.join(outputDir, "时间的梦境_现代主角AIXTV生图执行清单.xlsx");
const previewPath = path.join(outputDir, "时间的梦境_现代主角AIXTV生图执行清单_执行清单预览.png");
const colorizeScriptPath = path.join(outputDir, "colorize_reference_links.py");

const executionHeaders = [
  "素材名",
  "比例/分辨率",
  "用途",
  "直接提示词",
  "参考图链接",
  "验收重点",
  "状态",
];

const executionRows = [
  [
    "01s-现代主角-A-正面半身定妆",
    "2:3 / 1536x2304",
    "锁定现代主角正面五官与发型结构",
    "20岁左右中国男大学生，现代杭州城市短片男主角，清爽短发，脸部线条干净，五官端正但不过度偶像化，眼神专注冷静，半身正对镜头，人物直视前方，穿简洁利落的现代运动服，配色以白、深蓝、灰为主，胸前带轻微志愿者或赛事相关细节，不出现夸张品牌标识，背景为柔和虚化的现代杭州玻璃幕墙与晨光，电影级真实感，人物定妆设定图，重点锁定五官结构、发型结构、肤色与气质统一",
    "无",
    "五官、发型、年龄感、服装基调是否稳定",
    "待生成",
  ],
  [
    "02s-现代主角-A-左45度定妆",
    "2:3 / 1536x2304",
    "锁定现代主角左45度转面",
    "同一位20岁左右中国男大学生，保持与正面定妆完全一致的五官、发型、服装和气质，人物向左转45度，半身构图，面部轮廓清晰，鼻梁、下颌线、耳部与发际线可辨，光线仍是现代杭州清晨的蓝金自然光，背景干净虚化，电影级角色设定图，重点展示人物左45度转面一致性",
    "待填：01s-现代主角-A-正面半身定妆 的出图链接",
    "是否与01保持同一人物且左45度轮廓清晰",
    "待生成",
  ],
  [
    "03s-现代主角-A-右45度定妆",
    "2:3 / 1536x2304",
    "锁定现代主角右45度转面",
    "同一位20岁左右中国男大学生，保持与正面定妆完全一致的五官、发型、服装和气质，人物向右转45度，半身构图，面部轮廓清晰，右侧发型层次、耳部、脸型与肩颈比例稳定，现代杭州清晨城市背景虚化，电影级角色设定图，重点展示人物右45度转面一致性",
    "待填：01s-现代主角-A-正面半身定妆 的出图链接",
    "是否与01保持同一人物且右45度轮廓清晰",
    "待生成",
  ],
  [
    "04s-现代主角-A-全身服装定妆",
    "2:3 / 1536x2304",
    "锁定身材比例与全身服装细节",
    "同一位20岁左右中国男大学生，全身站姿定妆，身材匀称，健康但不过分强壮，穿现代运动服与跑鞋，服装适合临时替补参赛和城市奔跑，整体简洁利落，裤装、鞋型、袖口、胸前细节清晰可见，人物站在现代杭州城市空间中，背景轻微虚化，电影感写实角色全身设定图，重点锁定身材比例、服装细节、鞋子与整体轮廓",
    "待填：01s-现代主角-A-正面半身定妆；02s-现代主角-A-左45度定妆；03s-现代主角-A-右45度定妆 的出图链接",
    "身材比例、服装、鞋子是否与半身设定统一",
    "待生成",
  ],
  [
    "05s-现代主角-A-专注表情定妆",
    "2:3 / 1536x2304",
    "锁定核心默认情绪",
    "同一位20岁左右中国男大学生，近景半身，现代杭州短片男主角，眉眼专注，轻微抿嘴，呼吸平稳但内在紧张，表情克制，不夸张，适合作为赛前与奔跑前的默认情绪锚点，发型、肤色、服装与前面锚点图完全一致，背景为柔和蓝金色现代城市虚化，电影级写实角色表情设定图",
    "待填：01s-现代主角-A-正面半身定妆 的出图链接",
    "默认情绪是否自然、可复用于多镜头",
    "待生成",
  ],
  [
    "06s-现代主角-S-接电话抬眼状态",
    "16:9 / 2048x1152",
    "现代线任务建立镜头",
    "现代杭州清晨，20岁左右中国男大学生刚接到紧急电话，手持手机，听到还有20分钟检录后微微抬眼，眼神从平静转为瞬间专注，人物处于城市清晨环境中，玻璃幕墙、时间花坛或远处场馆气氛轻微可见，人物服装与锚点图保持完全一致，电影级剧情帧，重点表现接到任务的一瞬间",
    "待填：01s-现代主角-A-正面半身定妆；05s-现代主角-A-专注表情定妆 的出图链接",
    "人物是否仍稳定，情绪转换是否明确但不夸张",
    "待生成",
  ],
  [
    "07s-现代主角-S-抬头看检录大屏",
    "16:9 / 2048x1152",
    "现代线倒计时压迫镜头",
    "现代杭州奥体中心外，20岁左右中国男大学生抬头看向巨大的检录倒计时大屏，脸上有呼吸急促后的专注与紧迫感，蓝色电子光打在脸上，人物半身或近景构图，背景可见场馆结构和大屏氛围，服装、发型、五官与锚点图完全一致，电影级剧情关键帧，重点表现时间逼近但人物仍冷静锁定目标",
    "待填：01s-现代主角-A-正面半身定妆；05s-现代主角-A-专注表情定妆 的出图链接",
    "电子光环境下人物是否仍稳定，大屏语境是否成立",
    "待生成",
  ],
  [
    "08s-现代主角-I-手持怀表近景",
    "16:9 / 2048x1152",
    "现代线怀表互动镜头",
    "现代杭州清晨，20岁左右中国男大学生轻轻打开一枚老旧机械怀表，人物近景，手势自然克制，眼神温热而专注，怀表作为家族传承物与人物同框，服装与人物五官保持一致，背景为现代杭州玻璃幕墙和蓝金晨光，电影级写实情绪镜头，重点表现人物与历史时间之间的连接感",
    "待填：01s-现代主角-A-正面半身定妆；05s-现代主角-A-专注表情定妆；怀表执行表中 09s-怀表-S-锁定现代版旧化规则 的出图链接",
    "人物与怀表比例、手势和情绪是否自然",
    "待生成",
  ],
  [
    "09s-现代主角-I-城市奔跑侧面",
    "16:9 / 2048x1152",
    "现代线穿城奔跑镜头",
    "现代杭州钱江新城，20岁左右中国男大学生在城市中高速奔跑，侧面动态构图，身体前倾，手臂摆动自然，服装与鞋子完整清晰，背景可见AR导航线、玻璃幕墙、现代中国城市节奏，人物脸部轮廓仍要稳定，电影级剧情运动帧，重点表现主动迎战与城市速度感",
    "待填：04s-现代主角-A-全身服装定妆；02s-现代主角-A-左45度定妆；03s-现代主角-A-右45度定妆 的出图链接",
    "跑步姿态是否自然，侧面人物是否仍像同一人",
    "待生成",
  ],
  [
    "10s-现代主角-I-冲向闸口动作",
    "16:9 / 2048x1152",
    "现代线冲向检录入口镜头",
    "现代杭州大莲花入口外，20岁左右中国男大学生冲向检录闸口，动作迅速但姿态清晰，人物位于画面前景，背景可见志愿者、安保、会场装置和入口空间，城市大型公共事件氛围明确，人物五官、发型、服装与锚点图完全一致，电影级剧情动作帧，重点表现他奔向的不只是赛场，而是城市时刻",
    "待填：04s-现代主角-A-全身服装定妆；09s-现代主角-I-城市奔跑侧面 的出图链接",
    "动作、空间语境和人物一致性是否同时成立",
    "待生成",
  ],
  [
    "11s-现代主角-F-跃入赛道瞬间",
    "16:9 / 2048x1152",
    "双时空叠影与赛场进入关键帧",
    "现代主角跃入跑道的一瞬间，20岁左右中国男大学生身体向前扑出，姿态充满速度感与决心，画面适合作为与民国主角翻窗跃入雨夜的匹配剪辑关键帧，场馆灯光与跑道颜色明确，人物脸部和服装仍可识别，电影级关键帧，重点表现他接住了另一时代未完成的奔跑",
    "待填：04s-现代主角-A-全身服装定妆；09s-现代主角-I-城市奔跑侧面；10s-现代主角-I-冲向闸口动作 的出图链接",
    "姿态是否适合做双时空匹配剪辑，人物是否仍清晰可认",
    "待生成",
  ],
  [
    "12s-现代主角-F-结尾托表回望城市",
    "16:9 / 2048x1152",
    "结尾主题升华关键帧",
    "现代杭州夜景结尾，20岁左右中国男大学生站在大莲花高处或高视角位置，轻轻托着怀表回望城市夜色，神情温热克制，有完成一场奔跑后的释然与延续感，背景可见数字烟花、城市灯海或江边夜色，怀表与人物同框，电影级情绪关键帧，重点表现他与百年前奔跑者在时间中完成对望",
    "待填：08s-现代主角-I-手持怀表近景；05s-现代主角-A-专注表情定妆；怀表执行表中 10s-怀表-F-最终升华镜头 的出图链接",
    "是否兼顾人物、怀表、城市夜色和情绪升华",
    "待生成",
  ],
];

const metaRows = [
  ["项目", "《时间的梦境》"],
  ["素材级别", "S级人物角色"],
  ["角色对象", "现代主角"],
  ["完成度建议", "第四档执行，12张"],
  ["推荐生产顺序", "锚点包 -> 状态包 -> 互动包 -> 关键帧包"],
];

const standardRows = [
  ["统一角色锚定词", "20岁左右中国男大学生，现代杭州短片男主角，清爽短发，健康但不过分强壮，五官稳定，眼神专注，穿简洁利落的现代运动服，整体真实、克制、电影感，不做偶像海报风。"],
  ["统一风格锚定词", "现代杭州，未来科技城与钱江新城气质，蓝金晨光，玻璃幕墙，奥体中心大莲花，赛博国潮但写实，连续叙事短片人物设定图与剧情帧。"],
  ["统一负向词", "不要欧美脸，不要卡通，不要二次元，不要夸张肌肉，不要品牌大logo，不要人物漂移，不要发型变化，不要廉价体育广告感，不要过度科幻。"],
  ["参考图链接规则", "首张锚点图填“无”；其余统一写“待填：<素材名> 的出图链接”，多张参考图用分号连接。"],
];

const batchRows = [
  ["第1批", "01s-现代主角-A-正面半身定妆；02s-现代主角-A-左45度定妆；03s-现代主角-A-右45度定妆；04s-现代主角-A-全身服装定妆；05s-现代主角-A-专注表情定妆", "先锁定人物脸、发型、体型与服装统一"],
  ["第2批", "06s-现代主角-S-接电话抬眼状态；07s-现代主角-S-抬头看检录大屏；08s-现代主角-I-手持怀表近景", "建立现代线任务与人物情绪变化"],
  ["第3批", "09s-现代主角-I-城市奔跑侧面；10s-现代主角-I-冲向闸口动作；11s-现代主角-F-跃入赛道瞬间；12s-现代主角-F-结尾托表回望城市", "完成动作帧与结尾主题关键帧"],
];

const checklistRows = [
  ["一致性", "锚点包五官、发型、身材比例、服装是否明显属于同一人"],
  ["动作稳定性", "奔跑、冲刺、跃入赛道时是否仍能认出是同一角色"],
  ["情绪连续性", "接电话、抬头看大屏、结尾回望的情绪是否前后一致"],
  ["参考图可用性", "参考图链接字段是否已为后续图生图留出明确占位"],
  ["剧情可用性", "是否已覆盖现代线的任务建立、奔跑、入场、升华四个核心阶段"],
  ["与怀表兼容性", "手持怀表和结尾托表时，人物与怀表比例、手势、情绪是否自然"],
];

const workbook = Workbook.create();

function setSheetGrid(sheet, rows, startCell) {
  const range = sheet.getRange(startCell).getResizedRange(rows.length - 1, rows[0].length - 1);
  range.values = rows;
  return range;
}

function styleTitle(sheet, cell, text, widthRange) {
  sheet.getRange(widthRange).merge();
  sheet.getRange(cell).values = [[text]];
  const title = sheet.getRange(widthRange);
  title.format = {
    fill: { type: "solid", color: { type: "theme", value: "accent1", transform: { darken: 10 } } },
    font: { name: "Calibri", size: 14, bold: true, color: "#FFFFFF" },
    horizontalAlignment: "left",
    verticalAlignment: "center",
  };
  sheet.getRange("1:1").format.rowHeightPx = 30;
}

const execSheet = workbook.worksheets.add("执行清单");
styleTitle(execSheet, "A1", "《时间的梦境》现代主角 AIXTV 生图执行清单", "A1:G1");
execSheet.getRange("A2:B6").values = metaRows;
execSheet.getRange("A2:A6").format = {
  fill: "lt2",
  font: { bold: true, color: "tx1" },
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};
execSheet.getRange("B2:B6").format = {
  wrapText: true,
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};

setSheetGrid(execSheet, [executionHeaders, ...executionRows], "A8");
execSheet.getRange("A8:G8").format = {
  fill: { type: "solid", color: { type: "theme", value: "accent2", transform: { darken: 15 } } },
  font: { name: "Calibri", size: 11, bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
  wrapText: true,
};
execSheet.getRange("A9:G20").format = {
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
  horizontalAlignment: "left",
  verticalAlignment: "top",
  wrapText: true,
  font: { name: "Calibri", size: 10, color: "tx1" },
};
execSheet.getRange("G9:G20").format = {
  fill: { type: "solid", color: "#FFF4CC" },
  font: { bold: true, color: "#7A5C00" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};
execSheet.getRange("A1:G20").format.borders = { preset: "outside", style: "thin", color: "#D1D5DB" };
execSheet.getRange("A:G").format.wrapText = true;
execSheet.getRange("A:G").format.autofitRows();
execSheet.getRange("A:A").format.columnWidthPx = 280;
execSheet.getRange("B:B").format.columnWidthPx = 125;
execSheet.getRange("C:C").format.columnWidthPx = 140;
execSheet.getRange("D:D").format.columnWidthPx = 620;
execSheet.getRange("E:E").format.columnWidthPx = 340;
execSheet.getRange("F:F").format.columnWidthPx = 230;
execSheet.getRange("G:G").format.columnWidthPx = 90;
execSheet.freezePanes.freezeRows(8);

const guideSheet = workbook.worksheets.add("统一规则");
styleTitle(guideSheet, "A1", "统一锚定词与风格约束", "A1:B1");
setSheetGrid(guideSheet, [["类别", "内容"], ...standardRows], "A3");
guideSheet.getRange("A3:B3").format = {
  fill: { type: "solid", color: { type: "theme", value: "accent3", transform: { darken: 10 } } },
  font: { bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
  wrapText: true,
};
guideSheet.getRange("A4:B7").format = {
  wrapText: true,
  verticalAlignment: "top",
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
  font: { name: "Calibri", size: 10, color: "tx1" },
};
guideSheet.getRange("A:A").format.columnWidthPx = 160;
guideSheet.getRange("B:B").format.columnWidthPx = 780;
guideSheet.getRange("A:B").format.autofitRows();
guideSheet.freezePanes.freezeRows(3);

const qaSheet = workbook.worksheets.add("批次与验收");
styleTitle(qaSheet, "A1", "生产批次与总体验收", "A1:C1");
setSheetGrid(qaSheet, [["批次", "包含素材", "说明"], ...batchRows], "A3");
qaSheet.getRange("A3:C3").format = {
  fill: { type: "solid", color: { type: "theme", value: "accent4", transform: { darken: 10 } } },
  font: { bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
qaSheet.getRange("A4:C6").format = {
  wrapText: true,
  verticalAlignment: "top",
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};
qaSheet.getRange("A8:B8").values = [["验收类别", "验收问题"]];
qaSheet.getRange("A8:B8").format = {
  fill: { type: "solid", color: { type: "theme", value: "accent5", transform: { darken: 10 } } },
  font: { bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
setSheetGrid(qaSheet, checklistRows, "A9");
qaSheet.getRange("A9:B14").format = {
  wrapText: true,
  verticalAlignment: "top",
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};
qaSheet.getRange("A:A").format.columnWidthPx = 160;
qaSheet.getRange("B:B").format.columnWidthPx = 700;
qaSheet.getRange("C:C").format.columnWidthPx = 380;
qaSheet.getRange("A:C").format.autofitRows();
qaSheet.freezePanes.freezeRows(3);

const inspectMain = await workbook.inspect({
  kind: "table",
  range: "执行清单!A1:G20",
  include: "values",
  tableMaxRows: 24,
  tableMaxCols: 8,
});

const inspectErrors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
  summary: "final formula error scan",
});

await fs.mkdir(outputDir, { recursive: true });
const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(xlsxPath);
execFileSync("python3", [colorizeScriptPath, xlsxPath], { stdio: "inherit" });

const imported = await SpreadsheetFile.importXlsx(await FileBlob.load(xlsxPath));
const preview = await imported.render({ sheetName: "执行清单", range: "A1:G20", scale: 1.2, format: "png" });
await fs.writeFile(previewPath, Buffer.from(await preview.arrayBuffer()));

console.log(JSON.stringify({
  xlsxPath,
  previewPath,
  inspectMain: inspectMain.ndjson,
  inspectErrors: inspectErrors.ndjson,
}, null, 2));
