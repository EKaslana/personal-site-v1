import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = path.resolve("outputs/republic_protagonist_exec");
const xlsxPath = path.join(outputDir, "时间的梦境_民国主角AIXTV生图执行清单_2.0.xlsx");
const previewPath = path.join(outputDir, "时间的梦境_民国主角AIXTV生图执行清单_2.0_执行清单预览.png");

const headers = ["素材名", "比例/分辨率", "用途", "直接提示词", "参考图链接", "验收重点", "状态"];

const rows = [
  [
    "01s-民国主角-A-正面定妆",
    "3:4 / 1536x2048",
    "锁定脸型与时代气质",
    "20岁左右中国青年学生，民国杭州背景，身形清瘦偏弱，带长期营养不良感，肩窄，锁骨略明显，手腕细，脸颊微凹，面部皮肤粗糙，肤色偏暗黄或苍白，短发略乱、发质偏干，穿旧式深灰或灰褐色学生装或长衫，布料陈旧、磨损、起毛，袖肘与下摆可见补丁和缝补痕迹，明显体现家境清寒，人物正面对镜头，眼神坚毅、警觉、克制，不是病弱无神，也不是精致富家少爷，背景简洁偏旧式学堂或中性暗背景，复古胶片感，水墨江南气质，真实人物比例，电影角色定妆照。",
    "无",
    "瘦弱感、粗糙皮肤、旧衣补丁、五官结构与时代气质是否稳定",
    "待生成",
  ],
  [
    "02s-民国主角-A-左45度定妆",
    "3:4 / 1536x2048",
    "锁定左转45度面部结构",
    "同一位民国青年学生，同样清寒旧学生装与发型，人物向左转45度，保留与正面定妆完全一致的脸型、眉眼、鼻梁和下颌结构，侧面能看出脸颊轻微凹陷、皮肤粗糙感和偏瘦颈肩比例，衣服领口老旧，袖口有磨损，神情沉静紧绷，复古胶片感，低饱和青灰棕褐色调，真实电影角色设定图。",
    "待填：01s-民国主角-A-正面定妆 的出图链接",
    "与01是否一眼看出为同一人，左45度转面、瘦弱轮廓与旧衣细节是否自然",
    "待生成",
  ],
  [
    "03s-民国主角-A-右45度定妆",
    "3:4 / 1536x2048",
    "锁定右转45度面部结构",
    "同一位民国青年学生，同样清寒旧学生装与发型，人物向右转45度，面部骨相、发际线、耳部轮廓、肩颈比例与正面一致，眼神更警觉，能看出面部不平整的粗糙皮肤和长期吃不饱形成的清瘦感，保持民国杭州、江南雨季、复古胶片、真实电影角色设定图气质。",
    "待填：01s-民国主角-A-正面定妆 的出图链接",
    "与01是否同人，右45度结构、粗糙皮肤与清寒气质是否稳定",
    "待生成",
  ],
  [
    "04s-民国主角-A-左侧面定妆",
    "3:4 / 1536x2048",
    "锁定左侧面轮廓",
    "同一位民国青年学生，左侧面人物设定图，清晰展示额头、鼻梁、嘴唇、下颌线、耳廓和发型侧面结构，重点表现偏薄的脸部轮廓、细瘦脖颈、肩窄和旧衣领口磨损感，衣服可见补丁边缘或缝补痕迹，神情沉着，背景克制，复古胶片质感，真实角色转面参考图。",
    "待填：01s-民国主角-A-正面定妆；02s-民国主角-A-左45度定妆 的出图链接",
    "侧面轮廓、细瘦体态、补丁旧衣与前视角是否统一",
    "待生成",
  ],
  [
    "05s-民国主角-A-右侧面定妆",
    "3:4 / 1536x2048",
    "锁定右侧面轮廓",
    "同一位民国青年学生，右侧面人物设定图，重点展示右侧发型、耳部、鼻梁、下颌线与颈肩比例，与正面和右45度完全一致，人物看起来清瘦偏弱、营养不良感明显，衣服老旧、肩部略松垮，气质压抑克制，真实电影角色转面参考图。",
    "待填：01s-民国主角-A-正面定妆；03s-民国主角-A-右45度定妆 的出图链接",
    "右侧面是否稳定，瘦弱比例与旧衣肩线是否与03连续",
    "待生成",
  ],
  [
    "06s-民国主角-A-全身服装定妆",
    "2:3 / 1365x2048",
    "锁定身材比例与服装全貌",
    "同一位民国青年学生全身定妆图，站立姿态自然，完整看清深灰或灰褐色旧学生装或长衫、裤装、布鞋，人物身材明显清瘦偏弱，肩窄、四肢细、长期营养不良感明确，但站姿仍带倔强感；服装陈旧、起毛、局部磨损，袖肘、下摆或肩侧有补丁和缝补痕迹，裤脚和鞋子也有贫寒使用痕迹，无现代剪裁感，整体体现家境清寒的民国杭州青年学生，背景简洁，电影角色全身设定图。",
    "待填：01s-民国主角-A-正面定妆；02s-民国主角-A-左45度定妆；03s-民国主角-A-右45度定妆 的出图链接",
    "补丁位置、旧衣材质、布鞋、瘦弱比例是否清楚稳定",
    "待生成",
  ],
  [
    "07s-民国主角-A-背面服装定妆",
    "2:3 / 1365x2048",
    "锁定背面发型与服装后视",
    "同一位民国青年学生背面全身定妆图，清楚看见后脑发型、后领、衣摆、裤装和鞋跟，背影单薄清瘦，肩背略窄，衣服后背与衣摆有旧布料质感和补丁或缝补痕迹，姿态自然，不夸张摆拍，帮助后续逃跑、翻窗、背向镜头画面保持一致，真实电影角色背面参考图。",
    "待填：06s-民国主角-A-全身服装定妆 的出图链接",
    "背面单薄体态、旧衣补丁、发型和衣摆是否可用于连续镜头",
    "待生成",
  ],
  [
    "08s-民国主角-S-学堂接密信严肃状态",
    "16:9 / 2048x1152",
    "建立默认严肃情绪与室内状态",
    "民国杭州旧式学堂室内，一名20岁中国青年学生刚接过密信与怀表，神情严肃、紧绷、专注，眼神压着惊惧与责任，人物面部粗糙、清瘦、略显疲态，旧学生装领口和肩部能看出磨损与补丁，半身近景，环境有木地板、旧窗、阴雨天光和立钟氛围，复古胶片感，真实剧情状态图。",
    "待填：01s-民国主角-A-正面定妆；03s-民国主角-A-右45度定妆 的出图链接",
    "严肃状态是否可信，是否还能认出是同一主角",
    "待生成",
  ],
  [
    "09s-民国主角-S-阁楼含泪崩塌状态",
    "16:9 / 2048x1152",
    "建立高情绪崩塌状态",
    "昏暗潮湿的民国木质阁楼里，同一位青年学生浑身湿透，手里攥着报纸，眼眶发红，强忍泪水，表情是压抑崩塌而不是夸张嚎哭，脸上有雨水、粗糙皮肤和疲惫感，衣服更显旧湿沉重，补丁与磨损被雨水压得贴在身上，近景或半身镜头，环境有挂钟、旧木墙、潮湿空气，电影级悲剧感。",
    "待填：01s-民国主角-A-正面定妆；02s-民国主角-A-左45度定妆 的出图链接",
    "极端情绪下是否仍保持脸型稳定，情绪是否克制真实",
    "待生成",
  ],
  [
    "10s-民国主角-I-雨巷奔跑持怀表",
    "16:9 / 2048x1152",
    "建立核心动作互动状态",
    "民国杭州雨夜青石板巷，同一位青年学生一边奔跑一边紧握刻有断桥纹样的机械怀表，身形单薄但倔强，衣角和发丝被雨打湿，旧学生装有补丁与磨损，动作前倾，呼吸急促，眼神向前，环境有青石路、水花、灯影和烟雨江南氛围，真实奔跑动作，电影级剧情镜头。",
    "待填：06s-民国主角-A-全身服装定妆；08s-民国主角-S-学堂接密信严肃状态 的出图链接",
    "奔跑动态是否自然，怀表互动是否清楚，同人性是否稳定",
    "待生成",
  ],
  [
    "11s-民国主角-I-码头递出密信动作",
    "16:9 / 2048x1152",
    "建立关键任务动作",
    "钱塘江旧码头暴雨夜，同一位青年学生在船离港前猛地把密信递给接头人，动作急促、肩颈发力、眼神坚决，湿透的旧学生装贴在单薄身上，能看出补丁、磨损和贫寒质感，环境有货船灯影、麻绳、木板和风雨，镜头强调任务压线完成的力量感，真实剧情动作帧。",
    "待填：10s-民国主角-I-雨巷奔跑持怀表；06s-民国主角-A-全身服装定妆 的出图链接",
    "递信动作是否清楚，姿态是否有力度，服装连续性是否稳定",
    "待生成",
  ],
  [
    "12s-民国主角-F-跌倒起身关键帧",
    "16:9 / 2048x1152",
    "建立高识别度动作关键帧",
    "民国断桥或湿滑石面附近，同一位青年学生在暴雨中跌倒后立刻撑地起身，一只手护住怀表，另一只手撑住地面，身上有泥水和雨水，单薄身体被湿旧衣服包裹得更显瘦弱，表情痛苦但不放弃，画面有强烈运动感和悲壮感，电影关键帧。",
    "待填：10s-民国主角-I-雨巷奔跑持怀表 的出图链接",
    "动作是否可读，怀表是否被护住，表情与体态是否可信",
    "待生成",
  ],
  [
    "13s-民国主角-F-翻窗跃入雨夜",
    "16:9 / 2048x1152",
    "建立双时空叠影前的核心关键帧",
    "民国昏暗阁楼后窗前，同一位青年学生在搜捕逼近时纵身翻窗跃入黑夜暴雨，身体向前扑出，单薄身形、旧衣补丁、被风雨掀起的衣摆都清楚可见，手里紧握怀表，动作要为后续与现代主角跃入赛道的叠影做匹配，画面悲壮、果断、极具记忆点，电影关键帧。",
    "待填：09s-民国主角-S-阁楼含泪崩塌状态；06s-民国主角-A-全身服装定妆 的出图链接",
    "是否具备叠影匹配价值，动作姿态是否清楚有冲力",
    "待生成",
  ],
];

const metaRows = [
  ["项目", "《时间的梦境》"],
  ["素材主体", "民国主角"],
  ["版本", "2.0"],
  ["素材级别", "S级人物角色"],
  ["完成档位", "第四档（专业级）"],
  ["总量", "13张一致性包"],
  ["推荐生产顺序", "锚点包 -> 状态包 -> 互动包 -> 关键帧包"],
];

const standards = [
  ["人物统一锚定词", "20岁左右中国青年学生，身形清瘦偏弱，长期营养不良感，肩窄，锁骨略明显，手腕细，脸颊微凹，面部皮肤粗糙，肤色偏暗黄或苍白，短发略乱、发质偏干，穿深灰或灰褐色旧学生装或长衫，布料陈旧、磨损、起毛，袖肘、下摆或肩侧有补丁和缝补痕迹，明显体现家境清寒，但眼神坚毅、警觉、克制"],
  ["风格锚定词", "民国杭州，烟雨江南，青石板路，木质阁楼，旧式学堂，水墨质感，复古胶片颗粒，低饱和青灰与棕褐色，压抑诗意，电影质感"],
  ["统一负向词", "不要古装武侠，不要清朝辫子，不要偶像写真，不要现代发型，不要卡通，不要二次元，不要五官漂移，不要身材比例错误，不要现代服装，不要白净细腻皮肤，不要健康壮实身材，不要富家少爷气质，不要过度破烂乞丐感"],
  ["角色规则", "人物S级默认采用高于普通道具的锚点包密度，至少覆盖正面、左右45度、侧面、全身和情绪/动作状态；本次2.0锚点重点突出清寒学生、营养不良、粗糙皮肤和旧衣补丁"],
];

const batchRows = [
  ["第1批", "01到07", "先锁定转面、全身服装、背面结构，解决角色一致性"],
  ["第2批", "08到10", "补情绪状态与雨巷核心互动动作"],
  ["第3批", "11到13", "完成任务动作与关键帧，服务后续图生视频"],
];

const checklistRows = [
  ["一致性", "01到07是否一眼看出为同一人物，五官、发型、身材与服装是否稳定"],
  ["清寒感", "锚点包是否明确看出营养不良、粗糙皮肤、旧衣补丁和家境清寒，而不是富家学生或精致美少年"],
  ["情绪可信度", "08和09是否体现克制真实的严肃与崩塌，而不是表情夸张失真"],
  ["动作可用性", "10到13是否具备可读动作线，可直接支撑连续镜头或图生视频"],
  ["参考图链接", "除首张外，是否都已写明待填的参考图链接来源"],
  ["时代感", "是否明确是民国杭州学生，而不是古装或现代青年"],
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
styleTitle(exec, "A1", "《时间的梦境》民国主角 AIXTV 生图执行清单 2.0", "A1:G1");
exec.getRange("A2:B8").values = metaRows;
exec.getRange("A2:A8").format = {
  fill: "lt2",
  font: { bold: true, color: "tx1" },
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};
exec.getRange("B2:B8").format = {
  wrapText: true,
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};
setGrid(exec, [headers, ...rows], "A10");
exec.getRange("A10:G10").format = {
  fill: { type: "solid", color: { type: "theme", value: "accent2", transform: { darken: 15 } } },
  font: { name: "Calibri", size: 11, bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
  wrapText: true,
};
exec.getRange("A11:G23").format = {
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
  wrapText: true,
  verticalAlignment: "top",
  font: { name: "Calibri", size: 10, color: "tx1" },
};
exec.getRange("G11:G23").format = {
  fill: { type: "solid", color: "#FFF4CC" },
  font: { bold: true, color: "#7A5C00" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};
exec.getRange("A1:G23").format.borders = { preset: "outside", style: "thin", color: "#D1D5DB" };
exec.getRange("A:G").format.wrapText = true;
exec.getRange("A:G").format.autofitRows();
exec.getRange("A:A").format.columnWidthPx = 280;
exec.getRange("B:B").format.columnWidthPx = 120;
exec.getRange("C:C").format.columnWidthPx = 140;
exec.getRange("D:D").format.columnWidthPx = 620;
exec.getRange("E:E").format.columnWidthPx = 300;
exec.getRange("F:F").format.columnWidthPx = 240;
exec.getRange("G:G").format.columnWidthPx = 90;
exec.freezePanes.freezeRows(10);

const rules = workbook.worksheets.add("统一规则");
styleTitle(rules, "A1", "统一锚定词与人物规则 2.0", "A1:B1");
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
styleTitle(qa, "A1", "生产批次与总体验收 2.0", "A1:C1");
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
qa.getRange("A9:B14").format = {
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
  range: "执行清单!A1:G23",
  include: "values",
  tableMaxRows: 25,
  tableMaxCols: 8,
});

const inspectErrors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
  summary: "final formula error scan",
});

const preview = await workbook.render({ sheetName: "执行清单", range: "A1:G23", scale: 1.2, format: "png" });

await fs.mkdir(outputDir, { recursive: true });
await fs.writeFile(previewPath, Buffer.from(await preview.arrayBuffer()));
const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(xlsxPath);

console.log(JSON.stringify({ xlsxPath, previewPath, inspectMain: inspectMain.ndjson, inspectErrors: inspectErrors.ndjson }, null, 2));
