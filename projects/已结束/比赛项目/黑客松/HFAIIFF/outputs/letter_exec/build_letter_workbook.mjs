import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = path.resolve("outputs/letter_exec");
const xlsxPath = path.join(outputDir, "时间的梦境_密信AIXTV生图执行清单.xlsx");
const previewPath = path.join(outputDir, "时间的梦境_密信AIXTV生图执行清单_执行清单预览.png");

const headers = ["素材名", "比例/分辨率", "用途", "直接提示词", "参考图链接", "验收重点", "状态"];

const rows = [
  [
    "01a-密信-A-单体正面设定",
    "1:1 / 1536x1536",
    "锁定密信基本材质与字迹风格",
    "民国杭州地下行动使用的密信道具设定图，一张小尺寸手写密信，纸张偏薄、略微泛黄、边缘有轻度磨损，材质像旧式便笺或粗纤维纸，不是现代白纸，不是正式公文；信纸上有中国手写字迹或中国字样式的笔迹痕迹，但不要求精确可读文本，重点是密写感、紧迫感和真实年代感，纸面有轻微折痕，整体朴素、低调、可藏于掌心，纯道具设定图，中性深色背景，真实电影道具质感。",
    "无",
    "纸张材质、尺寸感、手写字迹风格、年代感是否稳定",
    "待生成",
  ],
  [
    "02a-密信-A-折叠状态结构",
    "1:1 / 1536x1536",
    "锁定可携带的折叠结构",
    "同一封民国地下行动密信，以折叠后的状态呈现，纸张被仔细折成小尺寸，适合藏于掌心或袖口，折痕清晰但不过度破损，边缘略起毛，表面能隐约看到渗出的笔迹痕迹和旧纸质感，真实电影道具参考图，背景克制，突出折叠方式、纸张厚薄与携带便利性。",
    "待填：01a-密信-A-单体正面设定 的出图链接",
    "是否仍与01为同一封密信，折叠结构是否合理可藏匿",
    "待生成",
  ],
  [
    "03a-密信-S-雨夜潮湿油墨状态",
    "16:9 / 1536x864",
    "建立密信在民国雨夜中的危险状态",
    "民国杭州雨夜中的同一封密信特写，纸张边缘受潮，表面有细小水珠或湿气侵染，部分手写笔迹略微晕开，但仍保留行动情报的紧迫感，画面环境有昏黄灯火反光、青灰雨夜气氛和旧木桌或旧布面的陪衬，整体压抑、危险、真实，不是精致静物图，而是正在逃亡与传递中的关键道具状态图。",
    "待填：01a-密信-A-单体正面设定；02a-密信-A-折叠状态结构 的出图链接",
    "受潮、晕墨与纸张本体是否自然，危险中的年代感是否成立",
    "待生成",
  ],
  [
    "04a-密信-I-学堂接信手持状态",
    "16:9 / 2048x1152",
    "建立民国主角接过密信时的互动状态",
    "民国杭州旧式学堂室内，一只清瘦、略显粗糙的青年学生的手正接过一封折叠密信，密信小而隐蔽，纸张陈旧、边缘略磨损，手指因紧张而用力，环境有旧木桌、阴雨天光、立钟气氛和压低的秘密传递感，镜头重点是密信在手中的真实尺度、折叠状态和地下行动气质，电影剧情近景。",
    "待填：02a-密信-A-折叠状态结构 的出图链接；可补民国主角手部参考图链接",
    "密信与手的比例是否可信，是否有秘密传递感而非普通纸条",
    "待生成",
  ],
  [
    "05a-密信-F-码头递信压线瞬间",
    "16:9 / 2048x1152",
    "建立剧情中最关键的递信动作帧",
    "钱塘江旧码头暴雨夜的关键电影帧，一只手在船离港前把折叠密信猛地递给接头人，密信被雨水打湿但仍完整可辨，动作急促，画面有货船灯影、麻绳、木板、风雨与压线完成任务的危险感，密信应是镜头焦点之一，体现它决定命运走向的功能性，不要做成普通信封广告图，真实剧情关键帧。",
    "待填：02a-密信-A-折叠状态结构；03a-密信-S-雨夜潮湿油墨状态；04a-密信-I-学堂接信手持状态 的出图链接",
    "递信动作是否清楚，密信是否仍可辨识且具有剧情决定性",
    "待生成",
  ],
];

const metaRows = [
  ["项目", "《时间的梦境》"],
  ["素材主体", "密信"],
  ["素材级别", "A级关键功能道具"],
  ["总量", "5张执行包"],
  ["推荐生产顺序", "锚点包 -> 状态包 -> 互动包 -> 关键帧包"],
];

const standards = [
  ["统一锚定词", "民国杭州地下行动密信，小尺寸手写信纸，纸张偏薄、略微泛黄、边缘轻度磨损，适合折叠藏匿，非现代打印纸，非正式公文"],
  ["风格锚定词", "民国杭州，烟雨江南，地下行动，旧纸张，低饱和青灰棕褐色，复古胶片感，真实电影道具"],
  ["统一负向词", "不要现代信封，不要打印机字体，不要洁白A4纸，不要英文公文，不要奢华火漆信件，不要卡通，不要二次元，不要清朝奏折感"],
  ["道具规则", "密信为A级功能道具，重点保证材质稳定、折叠结构稳定、手持和递信状态可信，不需要像S级主角那样做大量转面包"],
];

const batchRows = [
  ["第1批", "01到02", "先锁定纸张材质、字迹风格与折叠结构"],
  ["第2批", "03到04", "补雨夜状态与角色手持互动"],
  ["第3批", "05", "完成码头递信关键帧"],
];

const checklistRows = [
  ["一致性", "01到03是否一眼看出为同一封密信，纸张、折痕、字迹风格是否稳定"],
  ["功能性", "是否明显看出它是秘密情报，不是普通便签或私人书信"],
  ["剧情可用性", "04和05是否具备手递、压线传递、危险中的关键道具感"],
  ["参考图链接", "除首张外，是否都已写明待填的参考图链接来源"],
  ["时代感", "是否明确属于民国杭州地下行动语境，而不是现代道具"],
];

const workbook = Workbook.create();

function setGrid(sheet, rows, startCell) {
  const range = sheet.getRange(startCell).getResizedRange(rows.length - 1, rows[0].length - 1);
  range.values = rows;
  return range;
}

function styleTitle(sheet, cell, text, rangeRef) {
  sheet.getRange(rangeRef).merge();
  sheet.getRange(cell).values = [[text]];
  sheet.getRange(rangeRef).format = {
    fill: { type: "solid", color: { type: "theme", value: "accent1", transform: { darken: 10 } } },
    font: { name: "Calibri", size: 14, bold: true, color: "#FFFFFF" },
    horizontalAlignment: "left",
    verticalAlignment: "center",
  };
  sheet.getRange("1:1").format.rowHeightPx = 30;
}

const exec = workbook.worksheets.add("执行清单");
styleTitle(exec, "A1", "《时间的梦境》密信 AIXTV 生图执行清单", "A1:G1");
exec.getRange("A2:B6").values = metaRows;
exec.getRange("A2:A6").format = {
  fill: "lt2",
  font: { bold: true, color: "tx1" },
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};
exec.getRange("B2:B6").format = {
  wrapText: true,
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};
setGrid(exec, [headers, ...rows], "A8");
exec.getRange("A8:G8").format = {
  fill: { type: "solid", color: { type: "theme", value: "accent2", transform: { darken: 15 } } },
  font: { name: "Calibri", size: 11, bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
  wrapText: true,
};
exec.getRange("A9:G13").format = {
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
  wrapText: true,
  verticalAlignment: "top",
  font: { name: "Calibri", size: 10, color: "tx1" },
};
exec.getRange("G9:G13").format = {
  fill: { type: "solid", color: "#FFF4CC" },
  font: { bold: true, color: "#7A5C00" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};
exec.getRange("A1:G13").format.borders = { preset: "outside", style: "thin", color: "#D1D5DB" };
exec.getRange("A:G").format.wrapText = true;
exec.getRange("A:G").format.autofitRows();
exec.getRange("A:A").format.columnWidthPx = 250;
exec.getRange("B:B").format.columnWidthPx = 130;
exec.getRange("C:C").format.columnWidthPx = 150;
exec.getRange("D:D").format.columnWidthPx = 620;
exec.getRange("E:E").format.columnWidthPx = 320;
exec.getRange("F:F").format.columnWidthPx = 240;
exec.getRange("G:G").format.columnWidthPx = 90;
exec.freezePanes.freezeRows(8);

const rules = workbook.worksheets.add("统一规则");
styleTitle(rules, "A1", "统一锚定词与道具规则", "A1:B1");
setGrid(rules, [["类别", "内容"], ...standards], "A3");
rules.getRange("A3:B3").format = {
  fill: { type: "solid", color: { type: "theme", value: "accent3", transform: { darken: 10 } } },
  font: { bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
  wrapText: true,
};
rules.getRange("A4:B7").format = {
  wrapText: true,
  verticalAlignment: "top",
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};
rules.getRange("A:A").format.columnWidthPx = 160;
rules.getRange("B:B").format.columnWidthPx = 780;
rules.getRange("A:B").format.autofitRows();
rules.freezePanes.freezeRows(3);

const qa = workbook.worksheets.add("批次与验收");
styleTitle(qa, "A1", "生产批次与总体验收", "A1:C1");
setGrid(qa, [["批次", "包含编号", "说明"], ...batchRows], "A3");
qa.getRange("A3:C3").format = {
  fill: { type: "solid", color: { type: "theme", value: "accent4", transform: { darken: 10 } } },
  font: { bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
qa.getRange("A4:C6").format = {
  wrapText: true,
  verticalAlignment: "top",
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};
qa.getRange("A8:B8").values = [["验收类别", "验收问题"]];
qa.getRange("A8:B8").format = {
  fill: { type: "solid", color: { type: "theme", value: "accent5", transform: { darken: 10 } } },
  font: { bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
setGrid(qa, checklistRows, "A9");
qa.getRange("A9:B13").format = {
  wrapText: true,
  verticalAlignment: "top",
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};
qa.getRange("A:A").format.columnWidthPx = 160;
qa.getRange("B:B").format.columnWidthPx = 700;
qa.getRange("C:C").format.columnWidthPx = 300;
qa.getRange("A:C").format.autofitRows();
qa.freezePanes.freezeRows(3);

const inspectMain = await workbook.inspect({
  kind: "table",
  range: "执行清单!A1:G13",
  include: "values",
  tableMaxRows: 16,
  tableMaxCols: 8,
});

const inspectErrors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
  summary: "final formula error scan",
});

const preview = await workbook.render({ sheetName: "执行清单", range: "A1:G13", scale: 1.25, format: "png" });

await fs.mkdir(outputDir, { recursive: true });
await fs.writeFile(previewPath, Buffer.from(await preview.arrayBuffer()));
const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(xlsxPath);

console.log(JSON.stringify({ xlsxPath, previewPath, inspectMain: inspectMain.ndjson, inspectErrors: inspectErrors.ndjson }, null, 2));
