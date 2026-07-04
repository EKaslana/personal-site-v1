import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = path.resolve("outputs/watch_exec");
const xlsxPath = path.join(outputDir, "时间的梦境_怀表AIXTV生图执行清单.xlsx");
const previewPath = path.join(outputDir, "时间的梦境_怀表AIXTV生图执行清单_执行清单预览.png");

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
    "01s-怀表-A-锁定怀表正面造型",
    "1:1 / 2048x2048",
    "锁定怀表正面造型",
    "同一枚老旧机械怀表，银白色金属外壳，直径约4.8厘米，小型圆形表身，顶部有表冠和挂环，连接短金属链，表盖正面刻有西湖断桥浅浮雕纹样，纹样清晰克制，金属表面有细小划痕和轻微磨损，但整体仍结实可用，摆放在中性深色背景上，纯道具设定图，构图居中，光线均匀，强调正面造型统一、雕刻细节、金属质感、电影道具真实感，1:1方图，超细节，静物摄影质感",
    "无",
    "断桥纹样、表冠、链条、表身比例是否稳定",
    "待生成",
  ],
  [
    "02s-怀表-A-锁定转面与厚度",
    "1:1 / 2048x2048",
    "锁定转面与厚度",
    "同一枚老旧机械怀表，保持与标准版完全一致的表型、尺寸、断桥纹样和材质，45度侧转摆放，能清楚看见表盖厚度、边缘磨损、表冠结构、挂环和链条连接方式，银白金属表壳边缘略有摩挲痕迹，非新品，非奢侈珠宝，真实电影道具参考图，中性背景，柔和棚拍式光线，1:1方图，重点展示转面感和厚薄层次",
    "待填：01s-怀表-A-锁定怀表正面造型 的出图链接",
    "与首张锚点图是否明确为同一只表",
    "待生成",
  ],
  [
    "03s-怀表-A-锁定表盘结构",
    "1:1 / 2048x2048",
    "锁定表盘结构",
    "同一枚怀表完全打开表盖，特写展示内部白色略微泛黄的珐琅表盘，黑色阿拉伯数字时标，细长黑色指针，6点位小秒盘，机械结构真实，表盖内侧与外壳统一为银白色金属，有自然使用痕迹但不破败，构图干净，表盘读时清晰，作为后续视频特写锚点，1:1方图，微距电影道具质感",
    "待填：01s-怀表-A-锁定怀表正面造型；02s-怀表-A-锁定转面与厚度 的出图链接",
    "表盘布局、小秒盘、时针分针是否清晰",
    "待生成",
  ],
  [
    "04s-怀表-I-民国线剧情互动",
    "16:9 / 2048x1152",
    "民国线剧情互动",
    "民国杭州雨夜，一只20岁中国青年学生湿透的手紧紧握着同一枚刻有西湖断桥纹样的机械怀表，手背有雨水和轻微泥痕，怀表外壳带新鲜划痕和水珠，表盖半开，周围环境隐约可见潮湿木桌、密信一角、晕开的油墨、昏黄灯火和窗外雨丝，整体是江南烟雨、水墨质感、复古胶片颗粒感，情绪压迫紧张，突出生命线与正在被使用的真实感，16:9横图，电影特写",
    "待填：01s-怀表-A-锁定怀表正面造型；03s-怀表-A-锁定表盘结构 的出图链接",
    "要像正在任务中，不是古董陈列",
    "待生成",
  ],
  [
    "05s-怀表-I-现代线剧情互动",
    "16:9 / 2048x1152",
    "现代线剧情互动",
    "现代杭州清晨，一只20岁中国男大学生干净但略有运动痕迹的手轻轻打开同一枚怀表，怀表明显是百年传承物：银白色表壳边缘被岁月磨圆，金属自然氧化暗沉，局部有细密旧划痕和轻微修护痕迹，表盘略微泛黄但读时清晰，小秒针稳定走动，背景是现代杭州玻璃幕墙、蓝金晨光、简洁运动服袖口，整体温热、克制、珍视感强，16:9横图，电影级微距特写",
    "待填：09s-怀表-S-锁定现代版旧化规则；03s-怀表-A-锁定表盘结构 的出图链接",
    "要明确看出百年变化但仍是同一只表",
    "待生成",
  ],
  [
    "06s-怀表-M-民国转场、情绪强化",
    "16:9 / 2048x1152",
    "民国转场、情绪强化",
    "民国雨夜中的同一枚机械怀表特写，怀表放在湿润的手掌中或靠近雨幕，表镜和金属外壳上布满细小雨滴，断桥浮雕与表盘边缘在水珠中反光，镜面映出模糊的昏黄灯火和青灰色雨巷，气氛压迫、冷湿、紧迫，强调雨水、金属、水珠、反光、时间逼近的视觉语言，16:9横图，近景微距，复古胶片感",
    "待填：04s-怀表-I-民国线剧情互动 的出图链接",
    "雨滴、水珠反光和怀表细节需同时清楚",
    "待生成",
  ],
  [
    "07s-怀表-M-结尾主题镜头基准",
    "16:9 / 2048x1152",
    "结尾主题镜头基准",
    "同一枚怀表的表镜特写，镜面里自然映出杭州城市意象，优先是现代杭州高楼、大莲花轮廓、蓝金色灯光或晨光反射，但怀表本身仍清晰可见，断桥纹样、金属边缘、老化质感完整，镜中城市不是拼贴，不是超现实，而是温柔克制的真实倒影，表达百年前的时间正在映照今天的杭州，16:9横图，电影感，情绪温热",
    "待填：05s-怀表-I-现代线剧情互动 的出图链接；可补杭州城市反射参考图链接",
    "怀表本体不能被倒影抢没，倒影要自然",
    "待生成",
  ],
  [
    "08s-怀表-F-图生视频关键帧",
    "16:9 / 2048x1152",
    "图生视频关键帧",
    "民国杭州码头前的关键电影帧，同一枚机械怀表在奔跑中突然弹开表盖，镜头极近距离捕捉表盘，黑色指针逼近12点，小秒针急促走动，背景虚化但能看出旧码头灯影、暴雨、船将离港的紧张氛围，画面要有强烈倒计时压迫感，像主角生命线正在跳动，16:9横图，关键帧级别，高细节，适合直接送图生视频",
    "待填：04s-怀表-I-民国线剧情互动；03s-怀表-A-锁定表盘结构 的出图链接",
    "时间压迫感是否足够强，是否能看出码头语境",
    "待生成",
  ],
  [
    "09s-怀表-S-锁定现代版旧化规则",
    "1:1 / 2048x2048",
    "锁定现代版旧化规则",
    "同一枚从民国保存到现代的机械怀表单体设定图，重点展示百年时间变化：银白色外壳不再锋利明亮，而是边缘圆润、金属自然氧化暗沉，局部有长期摩挲形成的抛光痕迹，断桥浮雕局部变浅但仍可辨认，铰链处有细微修护感，链条有一小节略新，白色珐琅表盘轻微泛黄，数字略旧但清晰，小秒盘稳定走动，整体强调磨损却精准，1:1方图，中性背景，真实静物电影道具质感",
    "待填：01s-怀表-A-锁定怀表正面造型；03s-怀表-A-锁定表盘结构 的出图链接",
    "旧化、修护、精准三者是否同时成立",
    "待生成",
  ],
  [
    "10s-怀表-F-最终升华镜头",
    "16:9 / 2048x1152",
    "最终升华镜头",
    "现代杭州夜景结尾镜头，一只年轻大学生的手轻轻托着同一枚百年怀表，怀表表镜里自然映出大莲花夜空的数字烟花、城市灯海或高楼流光，怀表边缘的旧化、氧化和修护细节清晰可见，镜面反射温暖克制，不灵异，不恐怖，像历史终于被今天看见，画面同时有真实城市温度与情绪升华感，16:9横图，结尾关键帧，电影级微距特写",
    "待填：05s-怀表-I-现代线剧情互动；07s-怀表-M-结尾主题镜头基准 的出图链接",
    "是否兼顾城市盛景和怀表传承",
    "待生成",
  ],
];

const metaRows = [
  ["项目", "《时间的梦境》"],
  ["素材级别", "S级核心道具"],
  ["规则来源", "AIXTV生图规则_按素材重要级.md"],
  ["总量", "10张一致性包"],
  ["推荐生产顺序", "锚点包 -> 状态包 -> 互动包 -> 氛围包 -> 关键帧包"],
];

const standardRows = [
  ["统一锚定词", "同一枚老旧机械怀表，银白色金属外壳，直径约4.8厘米，小型圆形表身，顶部有表冠和挂环，连接短金属链，表盖正面刻有西湖断桥浅浮雕纹样，白色略微泛黄的珐琅表盘，黑色阿拉伯数字时标，细长黑色时针分针，6点位小秒盘，真实电影道具质感，细节统一"],
  ["统一负向词", "不要黄金奢华怀表，不要蒸汽朋克，不要镂空夸张机芯，不要智能手表，不要西方贵族珠宝感，不要卡通，不要二次元，不要塑料感，不要全新无磨损，不要过度锈蚀报废，不要怀表款式变化，不要恐怖灵异"],
  ["民国子锚定词", "民国时期正在被频繁使用中的怀表，磨损偏新鲜，雨水、手汗、奔跑中的紧张感，接近12点，压迫、危险、生命线"],
  ["现代子锚定词", "同一枚怀表经历百年后被珍视保存，氧化暗沉、边缘磨圆、轻微修护、表盘泛黄但仍精准，温热、克制、传承"],
];

const batchRows = [
  ["第1批", "01s-怀表-A-锁定怀表正面造型；02s-怀表-A-锁定转面与厚度；03s-怀表-A-锁定表盘结构；09s-怀表-S-锁定现代版旧化规则", "先锁定同一只怀表的基本形与现代旧化规则"],
  ["第2批", "04s-怀表-I-民国线剧情互动；05s-怀表-I-现代线剧情互动；06s-怀表-M-民国转场、情绪强化", "进入民国与现代手持互动状态，补足雨夜氛围"],
  ["第3批", "07s-怀表-M-结尾主题镜头基准；08s-怀表-F-图生视频关键帧；10s-怀表-F-最终升华镜头", "完成镜面映像与关键视频帧"],
];

const checklistRows = [
  ["一致性", "锚点包与状态包首批素材是否一眼看出是同一只怀表"],
  ["民国状态", "是否体现新鲜使用痕迹、雨夜紧迫感、生命线气质"],
  ["现代状态", "是否体现百年旧化、轻微修护、仍然精准"],
  ["图生图链路", "每张需要图生图的素材是否都已写明参考图链接与前置素材"],
  ["剧情可用性", "是否已有手持版、特写版、关键状态版、镜面映像版"],
  ["关键帧可用性", "16:9关键帧是否可直接送图生视频"],
  ["细节完整性", "表冠、链条、断桥纹样、表盘布局是否稳定不漂移"],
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
styleTitle(execSheet, "A1", "《时间的梦境》怀表 AIXTV 生图执行清单", "A1:G1");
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
execSheet.getRange("A9:G18").format = {
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
  horizontalAlignment: "left",
  verticalAlignment: "top",
  wrapText: true,
  font: { name: "Calibri", size: 10, color: "tx1" },
};
execSheet.getRange("G9:G18").format = {
  fill: { type: "solid", color: "#FFF4CC" },
  font: { bold: true, color: "#7A5C00" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
  borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
};
execSheet.getRange("A1:G18").format.borders = { preset: "outside", style: "thin", color: "#D1D5DB" };
execSheet.getRange("A:G").format.autofitColumns();
execSheet.getRange("A:G").format.wrapText = true;
execSheet.getRange("A:G").format.autofitRows();
execSheet.getRange("A:A").format.columnWidthPx = 260;
execSheet.getRange("B:B").format.columnWidthPx = 120;
execSheet.getRange("C:C").format.columnWidthPx = 120;
execSheet.getRange("D:D").format.columnWidthPx = 620;
execSheet.getRange("E:E").format.columnWidthPx = 320;
execSheet.getRange("F:F").format.columnWidthPx = 220;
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
guideSheet.getRange("A:A").format.columnWidthPx = 150;
guideSheet.getRange("B:B").format.columnWidthPx = 760;
guideSheet.getRange("A:B").format.autofitRows();
guideSheet.freezePanes.freezeRows(3);

const qaSheet = workbook.worksheets.add("批次与验收");
styleTitle(qaSheet, "A1", "生产批次与总体验收", "A1:C1");
setSheetGrid(qaSheet, [["批次", "包含文件", "说明"], ...batchRows], "A3");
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
qaSheet.getRange("A:A").format.columnWidthPx = 150;
qaSheet.getRange("B:B").format.columnWidthPx = 650;
qaSheet.getRange("C:C").format.columnWidthPx = 320;
qaSheet.getRange("A:C").format.autofitRows();
qaSheet.freezePanes.freezeRows(3);

const inspectMain = await workbook.inspect({
  kind: "table",
  range: "执行清单!A1:G18",
  include: "values",
  tableMaxRows: 20,
  tableMaxCols: 8,
});

const inspectErrors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
  summary: "final formula error scan",
});

const preview = await workbook.render({ sheetName: "执行清单", range: "A1:G18", scale: 1.3, format: "png" });

await fs.mkdir(outputDir, { recursive: true });
await fs.writeFile(previewPath, Buffer.from(await preview.arrayBuffer()));

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(xlsxPath);

console.log(JSON.stringify({
  xlsxPath,
  previewPath,
  inspectMain: inspectMain.ndjson,
  inspectErrors: inspectErrors.ndjson,
}, null, 2));
