import fs from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputRoot = path.resolve("outputs/all_asset_exec");
const individualDir = path.join(outputRoot, "individual");
const storyMasterPath = path.resolve(
  "outputs/story_master/A-asset-20260613-001-v1_时间的梦境_素材生图总表.md",
);

const keyAssetIds = {
  republic: "A-role-20260613-001-v1",
  modern: "A-role-20260613-002-v1",
  watch: "A-prop-20260613-001-v1",
  letter: "A-prop-20260613-002-v1",
};

const keyExportTargets = {
  [keyAssetIds.watch]: {
    workbookName: "时间的梦境_怀表AIXTV生图执行清单",
    exportDir: path.join(individualDir, "S级", "道具包"),
    exportFileName: "时间的梦境_怀表AIXTV生图执行清单_重生成.xlsx",
    previewName: "时间的梦境_怀表AIXTV生图执行清单_重生成_执行清单预览.png",
    legacyExportDir: path.resolve("outputs/watch_exec"),
  },
  [keyAssetIds.letter]: {
    workbookName: "时间的梦境_密信AIXTV生图执行清单",
    exportDir: path.join(individualDir, "A级", "道具包"),
    exportFileName: "时间的梦境_密信AIXTV生图执行清单_重生成.xlsx",
    previewName: "时间的梦境_密信AIXTV生图执行清单_重生成_执行清单预览.png",
    legacyExportDir: path.resolve("outputs/letter_exec"),
  },
  [keyAssetIds.republic]: {
    workbookName: "时间的梦境_民国主角AIXTV生图执行清单",
    exportDir: path.join(individualDir, "S级", "角色包"),
    exportFileName: "时间的梦境_民国主角AIXTV生图执行清单_重生成.xlsx",
    previewName: "时间的梦境_民国主角AIXTV生图执行清单_重生成_执行清单预览.png",
    legacyExportDir: path.resolve("outputs/republic_protagonist_exec"),
  },
  [keyAssetIds.modern]: {
    workbookName: "时间的梦境_现代主角AIXTV生图执行清单",
    exportDir: path.join(individualDir, "S级", "角色包"),
    exportFileName: "时间的梦境_现代主角AIXTV生图执行清单_重生成.xlsx",
    previewName: "时间的梦境_现代主角AIXTV生图执行清单_重生成_执行清单预览.png",
    legacyExportDir: path.resolve("outputs/modern_protagonist_exec"),
  },
};

const sectionHeaders = [
  "素材名",
  "比例/分辨率",
  "用途",
  "直接提示词",
  "参考图链接",
  "验收重点",
  "状态",
];

const segmentMap = {
  "01": "开场时空缝隙，建立巨型时钟、怀表与双时空第一道缝隙",
  "02": "双主角任务同时被压下，现代救场与民国送信同时启动",
  "03": "现代与民国第一次动作匹配，双线正式起跑",
  "04": "城市共同体托举现代，旧世界围剿民国",
  "05": "现代雨势减弱，民国在断桥完成命运重压",
  "06": "双时空同时逼近时间极限，码头与大莲花进入倒计时",
  "07": "不同代价出现，民国被追捕，现代穿越公共入口",
  "08": "民国阁楼悲剧揭晓，现代压线通过检录",
  "09": "民国跳窗与现代跃入赛道完成跨时空转接",
  "10": "盛世夜景、城市群像与怀表倒影完成主题收束",
};

const styleKeywords = {
  republic: "民国杭州，烟雨江南，水墨质感，复古胶片颗粒，压抑诗意，电影写实",
  modern: "现代杭州，赛博国潮但写实，蓝金城市反光，公共秩序感，电影写实",
  mixed: "双时空叙事，历史与现代彼此照映，电影写实，情绪克制而有史诗感",
};

const assetNarrativeDetails = {
  "A-role-20260613-003-v1": {
    anchor: "同伴必须是从前线冒雨冲进学堂的人，草鞋、湿裤脚、惊惧神情和秘密传递身份都要一眼成立。",
    state: "一版偏段2的细雨学堂闯入感，一版偏段8的暴雨阁楼催促转移感，不能混成普通配角设定图。",
    interaction: "互动版要明显服务“塞信进手里”和“压低声音催快转移”两种动作读法。",
    avoid: "不要做成普通学生或热血伙伴海报感",
  },
  "A-role-20260613-004-v1": {
    anchor: "特务必须带黑色礼帽、黑色中山装、阴鸷眼神和旧世界围剿感，不能像夸张反派漫画。",
    state: "一版偏段4街角掐灭香烟、暴雨中抬头盯梢；一版偏段7白光追捕、枪栓将响的压迫状态。",
    interaction: "互动版要服务从街角暗处现身、再到鱼档木箱区白光包夹的连续追捕。",
    avoid: "不要做成普通枪战片角色或舞台化坏人",
  },
  "A-prop-20260613-003-v1": {
    anchor: "报纸必须是潮湿粗糙、油墨未干的民国报纸，一眼能读出‘昨日江畔…要犯已被处决’的悲剧信息。",
    state: "状态版要把泪水砸落后字迹晕开、油灯映照和受潮边缘做出来，重点是绝望被坐实而不是道具漂亮。",
    interaction: "互动版要服务民国主角瘫坐阁楼、手指攥皱纸面、泪痕落下的近景读法。",
    key: "关键帧版要像段8情绪节拍点，既看清报纸铅字，也看清泪痕和颤抖的手。",
    avoid: "不要做成现代旧报纸收藏照或整洁宣传页",
  },
  "A-prop-20260613-004-v1": {
    anchor: "手机来电与蓝牙耳机必须明确服务段2：细雨清晨、耳机急响、手机亮屏、教练通知15分钟救场。",
    state: "状态版要清楚显示电子屏反光、潮湿晨光和‘还有15分钟检录’的信息压迫感。",
    interaction: "互动版要能接到现代主角耳边响铃、低头看屏再猛地抬眼的动作链。",
    avoid: "不要做成普通电商数码产品图或无剧情UI",
  },
  "A-scene-20260613-001-v1": {
    anchor: "高空俯瞰必须一眼看出绿植花卉组成巨型时钟图案，广场尺度和时钟指针方向都要成立。",
    state: "细雨清晨的花叶挂水、空气湿润和城市刚苏醒的安静感要准确，不要做成热闹节庆花坛。",
    interaction: "落机位必须能从高空一路降到地面，为现代主角站在时钟指针旁擦表预留清楚站位。",
    avoid: "不要做成抽象花海或看不懂时钟图案的航拍图",
  },
  "A-scene-20260613-002-v1": {
    anchor: "地面近景要明确看见时钟指针造型、主角可站立区域和微湿广场材质，服务段1擦表落点。",
    state: "毛毛细雨、地面微湿反光、玻璃幕墙冷静映光要成立，氛围是清晨克制而不是商业街炫技。",
    interaction: "互动机位要能让怀表、灰色麂皮布和现代主角半身同时进入镜头，不挤掉地面指针图案。",
    avoid: "不要只剩花坛特写而失去空间关系",
  },
  "A-scene-20260613-003-v1": {
    anchor: "旧式学堂走廊要有破旧木窗、木窗棂、湿木头、立钟位置和民国任务空间感。",
    state: "细雨敲打木窗、晦暗天光和潮湿木质反光要做得沉闷冷感，不能拍成温馨旧居。",
    interaction: "叙事机位要能同时容纳同伴冲门、草鞋踏水、密信塞手和主角低头读表的连续动作。",
    avoid: "不要做成普通民宿或古镇走廊",
  },
  "A-scene-20260613-004-v1": {
    anchor: "钱江新城必须突出湿滑柏油路、玻璃幕墙、蓝色都市冷光和适合起跑的直线空间。",
    state: "细雨未停但不压抑，路面反光和清晨速度感要为段3猛转身起跑服务。",
    interaction: "机位要给现代主角的低机位奔跑、鞋底摩擦和手臂划镜头留下明确运动轨迹。",
    avoid: "不要做成普通CBD旅游照或夜景宣传图",
  },
  "A-scene-20260613-005-v1": {
    anchor: "民国雨巷必须有青石板、水花、粉墙黛瓦、狭窄压缩空间和中到急雨的围困感。",
    state: "冷湿灯影、晦暗墙面和急雨加速感要成立，空气里要有孤军奋战的悲壮压迫。",
    interaction: "叙事机位要服务主角背影狂奔、布鞋踏水、衣摆打湿和后续特务压近的长焦追踪感。",
    avoid: "不要做成唯美江南雨景明信片",
  },
  "A-scene-20260613-006-v1": {
    anchor: "过街天桥必须看见天桥结构、空中AR导航箭头、让路人群和现代城市共同体秩序。",
    state: "小雨渐弱、天光开始变亮、地面和金属栏杆出现更暖反光，要为段4城市善意服务。",
    interaction: "机位要允许现代主角穿过让路人群、AR箭头向前延伸，形成被整座城市托举的运动线。",
    avoid: "不要做成纯科幻界面图或空天桥",
  },
  "A-scene-20260613-007-v1": {
    anchor: "旧牌坊必须与远处断桥轮廓、街角死角和暗处盯梢位置一起成立，服务危险显形。",
    state: "中到急雨中轮廓若隐若现，牌坊和断桥远影要像民国世界的压迫支点，不宜过亮。",
    interaction: "叙事机位要留出主角冲出牌坊和特务在街角抬礼帽跟上的两层空间关系。",
    avoid: "不要做成景区风景照或空牌坊",
  },
  "A-scene-20260613-008-v1": {
    anchor: "断桥湿滑石阶必须具备危险斜度、石面冷反光、积水、泥水和可能滚落怀表的空间逻辑。",
    state: "大雨状态要明显比雨巷更狠，血水被冲开的冰冷感和石阶打滑感必须出来。",
    interaction: "机位要服务摔倒、膝盖擦破、怀表滚落、扑过去护回的动作连续性。",
    avoid: "不要做成平整步道或普通桥边景观图",
  },
  "A-scene-20260613-009-v1": {
    anchor: "江边栈道必须有栈道栏杆、水洼、钱塘江波光和现代线逐步被打开的宽阔感。",
    state: "小雨渐弱、金色晨光撕开云层、江面与绿化带同时变亮，这里是希望打开而非观光慢镜头。",
    interaction: "机位要能让主角一脚踏过水洼继续前冲，水花清亮且仍保留向前运动通道。",
    avoid: "不要做成日常散步栈道宣传图",
  },
  "A-scene-20260613-010-v1": {
    anchor: "旧码头必须有货船、木板、麻绳、煤油灯、江雾和暴雨夜摇晃感，服务段6到段7连续空间。",
    state: "暴雨夜和昏黄灯火必须压得住，江雾、风浪和旧木结构要让‘最后一秒递信’真实成立。",
    interaction: "叙事机位要同时支持主角冲到船边抛出油纸密信，以及鱼档暗处白光追捕的转场。",
    avoid: "不要做成静止码头夜景或现代港口",
  },
  "A-scene-20260613-011-v1": {
    anchor: "外广场必须清楚看见白色莲花瓣轮廓、电子大屏所在方位和现代主角最后百米的冲刺空间。",
    state: "雨停边缘、电子红光、湿地面和冷白建筑反射必须共存，显出倒计时压迫而非庆典舞台。",
    interaction: "机位要方便从大屏数字切到主角咬牙冲刺，再看回大莲花轮廓。",
    avoid: "不要做成普通场馆空景或完全干燥白天广场",
  },
  "A-scene-20260613-012-v1": {
    anchor: "入口空间必须同时看见红色安检门、蓝色志愿者、绿色通道、排队观众和国际赛事入口秩序。",
    state: "雨停后的人工光要清晰、干净、带一点公共事件高效感，不是演唱会检票口。",
    interaction: "机位要服务主角高举通行证像闪电穿过绿色通道，也要容纳挥旗观众和世界打开感。",
    avoid: "不要只拍门洞而失去公共时刻规模",
  },
  "A-scene-20260613-013-v1": {
    anchor: "阁楼必须有楼梯、后窗、暴雨窗景、油灯微光、湿冷墙面和临时避难所的逼仄感。",
    state: "暴雨、雷声感和潮湿空气要压下来，让段8读报与段9跳窗都能在同一空间成立。",
    interaction: "机位要既能容纳主角瘫坐看报，也能支撑同伴从楼梯口催促和最后推窗纵身跃出的动作。",
    avoid: "不要做成温暖阁楼或普通旧仓库",
  },
  "A-scene-20260613-014-v1": {
    anchor: "内通道必须有检录机、通道反光、电子绿光和‘快通过了’的通行压线节奏。",
    state: "雨停后的冷亮电子光、清晰通道结构和瞬间完成任务的干净节拍要准确。",
    interaction: "机位要服务主角最后一秒刷过闸机、绿灯亮起并继续向前的动作延续。",
    avoid: "不要做成普通商场通道或空场馆走廊",
  },
  "A-scene-20260613-015-v1": {
    anchor: "正式赛道必须有起跑器、橡胶颗粒、灯光璀璨但真实的场馆氛围，服务段9与段10。",
    state: "从雨世界切到转晴赛道世界，色彩斑斓、灯光明亮、空气通透，不能回到阴雨压抑。",
    interaction: "机位要同时支持现代主角从起跑器爆发跃出，以及终点冲线后的继续推进。",
    avoid: "不要做成普通操场或抽象赛道纹理",
  },
  "A-scene-20260613-016-v1": {
    anchor: "城市夜生活要把钱江新城灯光秀、车流光河、市民欢笑、广场活动和落地窗笑脸一起带出来。",
    state: "雨后转晴夜空、灯海和烟花要温热而不廉价，重点是盛世感和被守住的明亮秩序。",
    interaction: "镜头运动要能从大莲花高空扫向城市群像，再回到具体市民生活，不只剩建筑空镜。",
    avoid: "不要做成纯建筑灯光秀宣传页或无人的城市夜景",
  },
  "A-scene-20260613-017-v1": {
    anchor: "长椅与怀表静置空间必须明确是休息区落点，长椅、怀表位置、周围夜景层次关系清楚。",
    state: "转晴夜景、月光和烟花反光要能自然落在怀表镜面附近，但空间仍然克制安静。",
    interaction: "机位要为最后慢慢摇回怀表微距留出路径，让长椅环境先成立、再进入怀表镜面倒影。",
    avoid: "不要做成孤立产品摆拍或看不出休息区关系",
  },
  "A-node-20260613-001-v1": {
    anchor: "立钟必须是民国旧式学堂里的时间实体，钟摆、刻度、木质外壳和旧式室内暗光都要可读。",
    state: "要做出细雨学堂中的压迫时间感，让它不仅是装饰钟，而是任务倒计时第一次实体化。",
    interaction: "互动版要能接到主角接密信、低头看表、窗外细雨与室内立钟同框的读法。",
    avoid: "不要做成欧式豪宅摆钟或古董店陈列照",
  },
  "A-node-20260613-002-v1": {
    anchor: "草鞋节点必须是满是泥泞的草鞋踏碎水洼，脚下水花、泥点和闯门力量都要真实。",
    state: "状态版要体现同伴冒雨冲门的急促感，不能只做静止鞋子特写。",
    interaction: "互动版要服务段2草鞋先入画、随后密信塞手的镜头节拍点。",
    avoid: "不要做成干净民俗展示鞋履图",
  },
  "A-node-20260613-003-v1": {
    anchor: "礼帽节点必须包含黑礼帽、香烟、阴鸷眼神和街角潜伏气质，白光追捕版还要有手电和枪栓语境。",
    state: "一版偏段4雨中暗处抬礼帽掐烟，一版偏段7鱼档区手电白光打脸的危险状态。",
    interaction: "互动版要服务‘从阴影中出现并迅速咬上来’的连续威胁，而不是孤立半身肖像。",
    avoid: "不要做成普通侦探装扮或舞台反派",
  },
  "A-node-20260613-004-v1": {
    anchor: "大屏必须明确显示检录倒计时，最好能读到00:01:15级别信息，并看见场馆外部语境。",
    state: "红色电子数字、雨停边缘湿地面和冷白建筑反射要同时存在，压迫感要强。",
    interaction: "互动版要方便接现代主角抬头看屏、再咬牙开始最后百米冲刺。",
    avoid: "不要做成普通广告屏或模糊不可读的数字墙",
  },
  "A-node-20260613-005-v1": {
    anchor: "通行证、绿色通道、志愿者和观众关系必须一眼清楚，服务‘城市向世界打开’这一公共时刻。",
    state: "状态版要偏雨停后的入口人工光和高效秩序，不是混乱人群。",
    interaction: "互动版要服务现代主角高举通行证穿过绿色通道，同时保留国际观众挥旗和入口海洋感。",
    avoid: "不要只拍证件近景而失去空间关系",
  },
  "A-node-20260613-006-v1": {
    anchor: "闸机节点要把检录机结构、绿灯亮起、通道方向和‘滴——通过’的瞬间感建立起来。",
    state: "绿灯放行必须清晰、明亮、冷静，高效完成感强，不是普通地铁刷卡口。",
    interaction: "互动版要服务主角压线刷过、身体前冲、镜头继续带入通道的节奏。",
    avoid: "不要做成商超闸机或模糊灯光",
  },
  "A-node-20260613-007-v1": {
    anchor: "货船节点要明确是即将离港的旧码头货船，缆绳将解、煤油灯摇晃、江雾和暴雨压迫同时成立。",
    state: "状态版要更强调‘再晚一秒就开走’的临界感，而不是停泊船只静态照。",
    interaction: "互动版要服务主角冲到船边抛出油纸密信并完成任务压线的动作读法。",
    avoid: "不要做成现代游船或港口宣传图",
  },
  "A-frame-20260613-001-v1": {
    anchor: "关键构图必须抓住怀表铜边刺亮反光、现代擦表手势与反光拉入民国手部的接缝。",
    mood: "细雨晨光、金属反射和水墨晕染要自然衔接，不能像廉价特效或恐怖转场。",
    final: "最终送模版要让现代到民国的第一道缝隙一眼成立，既看见怀表本体，也看见叙事转场目的。",
    avoid: "不要只做一张漂亮反光静物图",
  },
  "A-frame-20260613-002-v1": {
    anchor: "关键构图必须同时看见摔倒后的民国主角手部、滚落怀表、泥水和被雨冲开的血迹。",
    mood: "大雨、泥水飞溅和近乎疯狂护回怀表的绝望感要压住，不能只是动作摆拍。",
    final: "最终送模版要像段5节拍点，手部、怀表、血水、雨滴都清晰可读并适合继续图生视频。",
    avoid: "不要把重点做成单纯跌倒动作而忽略怀表命运性",
  },
  "A-frame-20260613-003-v1": {
    anchor: "必须锁死码头暴雨微距里怀表开盖、黑色指针逼近12点、小秒针急促走动的构图。",
    mood: "煤油灯、暴雨、江雾和船将离港的生命线压迫感必须压上来。",
    final: "最终送模版要让双倒计时中的民国时间核心一眼成立，适合作为段6高压镜头的直接关键帧。",
    avoid: "不要只剩表盘微距而看不出码头语境",
  },
  "A-frame-20260613-004-v1": {
    anchor: "关键构图必须把鱼档区木箱阴影、突然扫来的手电白光和被照中的人物动作关系锁住。",
    mood: "大雨夜、刺眼白光和拉枪栓前的冷硬惊悚感要明确，但不能拍成普通枪战追逐宣传图。",
    final: "最终送模版要服务段7‘被死死咬住’的视觉节点，白光、枪栓和阴影三者同时可读。",
    avoid: "不要把白光做成舞台追光效果",
  },
  "A-frame-20260613-005-v1": {
    anchor: "关键构图必须抓住暴雨水珠悬空下落、动态模糊和落地变成赛道微尘的过渡逻辑。",
    mood: "前半是冷黑暴雨世界，后半是赛道转晴世界，情绪是自然过渡不是科幻穿越特效。",
    final: "最终送模版要成为段9最强记忆点，让水珠和微尘都清晰且能无缝接镜。",
    avoid: "不要做成魔法粒子或抽象特效图",
  },
  "A-frame-20260613-006-v1": {
    anchor: "关键构图必须让民国跳窗姿态与现代跃入赛道姿态可以匹配剪辑，身体方向和重心不能错。",
    mood: "一边是暴雨黑夜生死未卜，一边是灯光璀璨赛道世界，史诗感要克制，不要浮夸。",
    final: "最终送模版要直接服务段9动作叠化，让双姿态像同一个身体跨时代接上。",
    avoid: "不要做成两个独立动作拼贴",
  },
  "A-frame-20260613-007-v1": {
    anchor: "关键构图必须看见现代主角托表回望城市、人物神情与夜景层次三者关系。",
    mood: "转晴夜景、温热城市灯海和完成奔跑后的释然感要压住，不能变成冷艳大片。",
    final: "最终送模版要服务段10结尾收束，让人物、怀表、城市夜色和主题升华同框成立。",
    avoid: "不要只剩人物写真或只剩夜景空镜",
  },
  "A-frame-20260613-008-v1": {
    anchor: "关键构图必须让怀表镜面成为主体，镜中民国青年隐约浮现且表情是欣慰、释怀、骄傲。",
    mood: "月光、烟花、温热镜面倒影和历史回望感要自然，绝不能带恐怖灵异。",
    final: "最终送模版要成为主题最终收束点，让今天的盛世和百年前的梦在同一镜面里完成对望。",
    avoid: "不要把倒影做成鬼影或超现实惊悚效果",
  },
  "A-frame-20260613-009-v1": {
    anchor: "关键构图必须把大莲花上空无人机编队、清晰图案和转晴夜空的高光感锁住。",
    mood: "城市科技高光要璀璨但不廉价，和灯海、欢呼、盛世夜景属于同一个世界。",
    final: "最终送模版要能直接补强段10高空盛世镜头，让无人机图案成为记忆点之一。",
    avoid: "不要做成劣质烟花秀或无结构的灯点云",
  },
  "A-extra-20260613-001-v1": {
    anchor: "群像补镜必须真实出现母亲、孩子、骑手、志愿者、散场市民等普通人，而不是模糊背景人群。",
    state: "要覆盖段4让路加油、段7入口公共时刻、段10夜生活欢笑三种现代共同体状态。",
    interaction: "叙事机位要能让这些普通人和主角奔跑、赛事入口或夜景高光互相映照，而不是单独做人群海报。",
    avoid: "不要做成整齐摆拍群像或旅游团合影感",
  },
};

const keyRowNarratives = {
  [keyAssetIds.watch]: {
    "锁定怀表正面造型": {
      promptAddon: "它必须从段1擦表、段2读时、段5跌落、段6压线到段10倒影都保持为同一枚核心道具，因此断桥浮雕位置、表冠大小、挂环比例和链条长度都不能漂移，也不能出现欧式奢华怀表或夸张装饰。",
      acceptanceAddon: "必须能同时承接民国线与现代线，不得像两只不同怀表",
    },
    "锁定转面与厚度": {
      promptAddon: "这一张要为后续开盖、弹盖和手持镜头锁死铰链、盖沿厚度与挂环连接方式，避免到段6逼近12点时表身忽厚忽薄、盖沿结构变化。",
      acceptanceAddon: "铰链、侧边厚度和挂环连接方式必须可连续复用",
    },
    "锁定表盘结构": {
      promptAddon: "表盘必须固定为黑色阿拉伯数字时标而非罗马数字，6点位小秒盘要稳定，分钟刻度足够清晰，才能支撑段2的11点15分和段6逼近12点两次关键读时。",
      acceptanceAddon: "数字时标、分钟刻度和小秒盘必须足够清楚，便于后续精确改时",
    },
    "锁定镜面反光转场版": {
      promptAddon: "剧情上它服务段1现代毛毛细雨中的擦表反光，镜面亮线要像真实晨光掠过金属和玻璃，而不是人为加一条特效光束；反光之后应能自然过渡到水墨晕染和民国学堂冷暗空间。",
      acceptanceAddon: "要同时保留怀表本体、细雨晨光和可转场的真实镜面反射",
    },
    "锁定学堂11点15分读时版": {
      promptAddon: "这里必须贴合段2宿命铃声，怀表要在民国旧式学堂里被粗糙发冷的青年手握住，旁边可隐见血雨密信和旧木桌，时间明确是11点15分，不能偷换成大概接近十一点。",
      acceptanceAddon: "11点15分必须一眼读懂，且学堂、密信、寒冷手部语境同时存在",
    },
    "锁定现代版旧化规则": {
      promptAddon: "这不是报废古董，而是被百年珍视保存后的传承物，所以旧化要集中在自然氧化、边缘磨圆和局部修护，不能做成严重锈蚀、无法使用或博物馆封存状态。",
      acceptanceAddon: "旧化与可用性必须并存，仍像现代主角会随身携带的表",
    },
    "锁定民国线手持互动": {
      promptAddon: "它要能同时承接段2学堂读时、段5跌倒护表和段6码头压线前的生命线读法，因此手部紧张、雨水泥痕、晕墨密信和冷湿灯火都要帮助强化“正在使用中的命运道具”。",
      acceptanceAddon: "必须读出民国任务中的生命线感，而不是普通手持商品图",
    },
    "锁定现代线手持互动": {
      promptAddon: "这一张要贴合段1擦表与段10托表回望的现代语义，手部应干净但带轻微运动痕迹，袖口是现代运动服，不能出现首饰、商务西装或陌生人物设定，珍视感要克制而温热。",
      acceptanceAddon: "现代主角身份、运动服语境和传承感都要稳定",
    },
    "锁定民国雨夜情绪强化版": {
      promptAddon: "雨势应贴合民国线从中急雨走向大雨暴雨的弧线，重点是冷湿、压迫、命运收紧，而不是棚拍水滴特写；可微弱映出雨巷或码头昏黄灯火，但不要脱离故事空间。",
      acceptanceAddon: "情绪必须是任务倒计时压迫，不是唯美雨夜静物",
    },
    "锁定结尾城市倒影基准": {
      promptAddon: "它服务段10盛世倒影，镜中应优先出现大莲花、城市灯海、月光或烟花中的一种或几种真实倒影，并为后续浮现民国青年留出干净镜面空间，不能做成拼贴海报或超现实幻境。",
      acceptanceAddon: "要为终章镜面回望留出真实可信的倒影基础",
    },
    "锁定逼近12点关键帧": {
      promptAddon: "严格对齐段6极限压线：旧码头暴雨、煤油灯、船将离港、表盖啪地弹开、黑色指针逼近12点，小秒针急促走动，最好能让人直接联想到下一秒油纸密信会被抛向船头。",
      acceptanceAddon: "必须同时读到码头语境、逼近12点和离港前最后一秒",
    },
    "锁定最终升华镜头": {
      promptAddon: "它要服务段10最后的历史回望，镜面反射要温热、克制、不灵异，可承接明月、烟花、城市灯海和民国青年欣慰微笑的后续叠入，重点不是奇观，而是百年梦想被今天看见。",
      acceptanceAddon: "主题升华、城市高光和传承情绪必须同时成立",
    },
  },
  [keyAssetIds.letter]: {
    "锁定单体正面设定": {
      promptAddon: "它是地下行动情报，不是普通家书，所以字迹要有匆忙书写的密写感，纸幅偏小、便于迅速折叠藏匿，不能出现现代横线本、打印字体、正式抬头或规整公函版式。",
      acceptanceAddon: "必须一眼看出是可藏匿的地下行动密信",
    },
    "锁定折叠状态结构": {
      promptAddon: "折叠方式要能服务段2塞入掌心和段6最终转交，既要藏得住，又要能迅速展开确认内容；折痕应真实、明确，不能出现厚重信封或礼物包装式折法。",
      acceptanceAddon: "折叠结构必须兼顾藏匿、抓握和快速转交",
    },
    "锁定夹层油纸包裹版": {
      promptAddon: "这一张直接服务段6，逻辑上要能被塞进怀表夹层或贴身藏带，因此油纸必须薄、旧、有防潮功能但不过度显眼，像地下行动中的临时保护，而不是现代塑封或精致包裹。",
      acceptanceAddon: "必须读出怀表夹层转移逻辑和防潮紧迫感",
    },
    "锁定血雨学堂任务版": {
      promptAddon: "严格对齐段2学堂闯入：血迹是前线同伴冒雨奔来后沾上的真实行动痕迹，雨水让纸边湿冷发暗，整体是任务被按下的第一瞬间，不做血腥夸张，也不能干净得像普通纸条。",
      acceptanceAddon: "血迹与雨水要真实克制，并明确属于段2任务启动时刻",
    },
    "锁定雨夜潮湿晕墨版": {
      promptAddon: "它要承接段5到段6民国雨势升级后的危险状态，晕墨程度应控制在“受潮但仍可递交和辨认”，不能完全糊掉，也不能像精修艺术纸张；环境应偏码头或雨夜撤离前的冷湿压迫。",
      acceptanceAddon: "潮湿危险感与仍可执行任务的功能性必须并存",
    },
    "锁定学堂接信手持状态": {
      promptAddon: "这张应明确服务民国主角在段2掌心接信的一瞬间，手要清瘦、因紧张而用力，背景最好能隐约连到旧学堂、11点15分怀表或立钟气氛，突出秘密交接而非普通递纸。",
      acceptanceAddon: "要一眼成立‘秘密接信’而不是一般递纸动作",
    },
    "锁定码头递信压线关键帧": {
      promptAddon: "严格贴合段6：货船将离港、风雨压面、手臂前送或抛出动作急促，密信虽被雨淋却仍完整，是改变命运的最后一递，不能变成普通交文件镜头。",
      acceptanceAddon: "压线递信的决定性瞬间必须清楚、危险且可读",
    },
  },
  [keyAssetIds.modern]: {
    "锁定正面半身定妆": {
      promptAddon: "他必须是贯穿段1到段10的同一位现代男大学生，兼具志愿者/替补选手身份，气质是清爽、克制、可信的校园青年，不要做成职业明星脸、专业健将海报或过度兴奋体育广告人物。",
      acceptanceAddon: "人物身份应稳定为大学生临时救场者，而非职业运动员宣传照",
    },
    "锁定左45度定妆": {
      promptAddon: "左45度要为后续桥上奔跑、抬头看屏和冲闸口镜头做面部连续性准备，不能因为角度变化让鼻梁、眉眼、发际线或耳部结构漂移。",
      acceptanceAddon: "左45度必须能直接接入后续剧情帧而不换脸",
    },
    "锁定右45度定妆": {
      promptAddon: "右45度尤其要服务段3右臂划镜头、段6冲刺和段9跃入赛道的侧向动势，因此脸型与肩颈比例需要稳定、利落、有运动中的可信感。",
      acceptanceAddon: "右45度要兼顾人物识别度与后续动态镜头连续性",
    },
    "锁定全身服装定妆": {
      promptAddon: "全身服装必须适合‘突然被叫去救场’的现实状态，简洁运动服、跑鞋、志愿者或替补语境成立，不要夸张专业战袍、大 logo 或商业大片式造型。",
      acceptanceAddon: "服装和鞋子必须能支撑城市奔跑、检录和赛道镜头",
    },
    "锁定专注表情定妆": {
      promptAddon: "默认情绪应靠近段1擦表和段2接任务前后的克制状态，内里有责任感和突然被推上前线的紧张，但不能演成热血呐喊或轻松微笑写真。",
      acceptanceAddon: "表情必须可复用为赛前默认状态，而非单点表演脸",
    },
    "锁定广场擦表建立镜头": {
      promptAddon: "严格贴合段1：背景要有巨型绿植时钟或其指针区域、细雨晨光、微湿广场和玻璃幕墙反光，人物用灰色麂皮布擦表，动作细致克制，为后续镜面反光转民国做铺垫。",
      acceptanceAddon: "巨型时钟、灰色麂皮布和细雨晨光必须同时成立",
    },
    "锁定接电话抬眼状态": {
      promptAddon: "必须出现无线蓝牙耳机、亮起的手机和‘还有15分钟检录’这一任务语境，眼神变化应是从松弛到震惊再迅速收紧成决心，避免夸张吼叫和竞技广告表演。",
      acceptanceAddon: "15分钟口径、耳机手机道具和情绪转折要一眼成立",
    },
    "锁定抬头看检录大屏": {
      promptAddon: "它服务段6双倒计时对照，所以除了人物抬头外，还要尽量读出大莲花外立面、红色倒计时数字和雨停边缘的冷白反光，让现代压迫感与民国码头形成互文。",
      acceptanceAddon: "大屏倒计时与场馆语境必须足够明确，能和民国压线互文",
    },
    "锁定手持怀表近景": {
      promptAddon: "这张要读出现代主角不是偶然拿到古董，而是与怀表有温和而深的情感连接；手势轻、眼神专注，背景仍属于现代杭州晨光，不出现陌生室内场景或摆拍静物逻辑。",
      acceptanceAddon: "人物与怀表的情感连接要自然可信，不只是展示道具",
    },
    "锁定城市奔跑侧面": {
      promptAddon: "严格靠近段3：钱江新城玻璃幕墙、湿滑柏油、细雨未停、身体前倾、右臂摆动自然，有第一次正式起跑的爆发感，但仍是普通大学生临时冲刺，不是职业短跑比赛姿态。",
      acceptanceAddon: "城市起跑感和普通大学生救场感必须同时存在",
    },
    "锁定冲向闸口动作": {
      promptAddon: "要贴合段7公共时刻，背景最好能看见绿色通道、志愿者、安保、观众和入口秩序，人物像被整座城市推向前方，而不是独自冲向空门。",
      acceptanceAddon: "公共事件语境、绿色通道和人物前冲动势都要清楚",
    },
    "锁定跃入赛道瞬间": {
      promptAddon: "严格服务段9，身体方向、腿部蹬伸和上身前扑都要为民国主角跳窗形成匹配剪辑，场馆灯光、赛道色彩和发令后的爆发力要明确，但不能像夸张田径海报。",
      acceptanceAddon: "必须具备与民国跳窗叠接的身体方向和爆发力",
    },
    "锁定结尾托表回望城市": {
      promptAddon: "这一张服务段10，不是狂喜庆祝，而是完成奔跑后的温热回望；背景宜出现大莲花夜空、城市灯海、无人机或烟花中的一部分，人物与怀表一起构成百年对望的现代端点。",
      acceptanceAddon: "结尾情绪应是释然、延续与回望，而不是简单夺冠庆祝",
    },
  },
  [keyAssetIds.republic]: {
    "锁定正面定妆": {
      promptAddon: "他必须是段1到段9贯穿始终的同一位民国青年学生，家境清寒、长期营养不良、参与地下行动但仍保留学生气，不要做成富家少爷、成熟特工或古装英雄脸。",
      acceptanceAddon: "学生身份、清寒感和隐忍坚毅必须同时成立",
    },
    "锁定左45度定妆": {
      promptAddon: "左45度要能承接段2学堂接信和段3雨巷奔跑时常见的侧向机位，因此眉眼、脸颊凹陷、颈肩和领口磨损都要稳定。",
      acceptanceAddon: "左45度必须能无缝接入学堂与雨巷剧情镜头",
    },
    "锁定右45度定妆": {
      promptAddon: "右45度要为段5跌倒护表和段6码头回身递信服务，需保留粗糙皮肤、紧张警觉和清瘦骨相，不能因为角度变化变得白净饱满。",
      acceptanceAddon: "右45度的瘦弱感和警觉气质不能丢失",
    },
    "锁定左侧面定妆": {
      promptAddon: "侧面图尤其要锁定单薄脸廓、细瘦脖颈和旧衣领口，以便后续奔跑、抬头看表、翻窗前回身等镜头保持可信剪影。",
      acceptanceAddon: "侧面剪影应能直接服务后续动作帧",
    },
    "锁定右侧面定妆": {
      promptAddon: "右侧面需兼顾瘦弱轮廓和压抑气质，保持补丁旧衣与发型结构，不要因为侧视图而出现现代修饰或英挺英雄感。",
      acceptanceAddon: "右侧面仍要像同一位营养不良的青年学生",
    },
    "锁定全身服装定妆": {
      promptAddon: "全身必须能看出贫寒学生装、布鞋、窄肩和单薄四肢，适合在雨巷、断桥、码头和阁楼四种空间中连续使用，不要做成富家校服或整洁戏服。",
      acceptanceAddon: "服装和身材比例必须能撑起四类民国空间的连续镜头",
    },
    "锁定背面服装定妆": {
      promptAddon: "背面应服务段3奔跑背影和段9跳窗剪影，后脑发型、后领、补丁位置、衣摆长度和单薄背影必须稳定清楚。",
      acceptanceAddon: "背面必须具备高识别度和后续动作可复用性",
    },
    "锁定学堂接密信并读时状态": {
      promptAddon: "严格贴合段2：旧式学堂、细雨窗棂、立钟、前线同伴刚塞来的血雨密信、主角低头看向11点15分怀表，情绪是惊惧被压住后的迅速承担责任，而非单纯惊讶。",
      acceptanceAddon: "学堂、密信、11点15分和责任压迫感必须同时成立",
    },
    "锁定阁楼含泪崩塌状态": {
      promptAddon: "服务段8，无声悲剧要靠浑身湿透、报纸字迹、眼泪砸下和极度克制的崩塌来成立；不能嚎哭，也不能只是忧郁摆拍，背景应保留油灯、楼梯口和暴雨压境的危险。",
      acceptanceAddon: "悲剧落地与搜捕逼近要同时存在，且情绪克制真实",
    },
    "锁定雨巷奔跑持怀表": {
      promptAddon: "严格靠近段3：青石板、粉墙黛瓦、中到急雨、衣摆湿重、呼吸急促，一边奔跑一边护住怀表，既是起跑也是孤军奋战的开始，不要做成轻盈摆拍跑姿。",
      acceptanceAddon: "雨巷奔逃感、怀表保护动作和人物一致性都要强",
    },
    "锁定码头递出密信动作": {
      promptAddon: "这一张必须服务段6最后一秒压线：货船将解缆、暴雨、煤油灯、江雾、肩颈发力把油纸密信递向船头接头人，身体像把命一起推出去，不能弱成普通交接镜头。",
      acceptanceAddon: "压线递信的身体力度和码头危急感必须清楚",
    },
    "锁定跌倒护表关键帧": {
      promptAddon: "严格对齐段5：断桥湿滑石阶、大雨、膝盖擦破、血迹被雨冲开、怀表滚落后被一把护回胸前，重点是对时间的绝望和不放弃，而不是单纯摔伤疼痛。",
      acceptanceAddon: "血迹、泥水、怀表和绝望眼神必须同时成立",
    },
    "锁定翻窗跃入雨夜": {
      promptAddon: "这张要贴合段9：搜捕已到门外，主角把带血泥的怀表塞进胸口后纵身跃出，方向和重心需与现代主角跃入赛道可匹配，悲壮而决绝，不做夸张武打翻窗。",
      acceptanceAddon: "跳窗方向、决绝感和与现代线的匹配关系必须清楚",
    },
  },
};

const packCodeMap = {
  锚点包: "A",
  状态包: "S",
  互动包: "I",
  氛围包: "M",
  关键帧包: "F",
  场景包: "C",
  节点包: "N",
};

const bundledPython = process.env.CODEX_BUNDLED_PYTHON
  || "/Users/xuyiran/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3";
const colorizeScriptPath = path.resolve("outputs/all_asset_exec/colorize_reference_links.py");

const externalRefRows = {};
const specs = new Map();

function toKey(id, label) {
  return `${id}::${label}`;
}

function pad(index) {
  return String(index).padStart(2, "0");
}

function sanitizeFileName(name) {
  return name.replace(/[\\/:*?"<>|]/g, "_");
}

function levelFolder(level) {
  return `${String(level).toUpperCase()}级`;
}

function parseAssetTable(markdown) {
  const rows = markdown
    .split("\n")
    .filter((line) => line.startsWith("| A-"))
    .map((line) =>
      line
        .split("|")
        .slice(1, -1)
        .map((item) => item.trim()),
    );

  return rows.map((row) => ({
    assetId: row[0],
    assetName: row[1],
    category: row[2],
    segments: row[3].split(",").map((item) => item.trim()),
    purpose: row[4],
    form: row[5],
    weather: row[6],
    resolution: row[7],
    hasExistingSheet: row[8],
    sourcePath: row[9],
    canvasPlaceholder: row[10],
    acceptance: row[11],
    status: row[12],
  }));
}

function familyName(asset) {
  const manual = {
    [keyAssetIds.watch]: "怀表",
    [keyAssetIds.letter]: "密信",
    [keyAssetIds.republic]: "民国主角",
    [keyAssetIds.modern]: "现代主角",
  };
  if (manual[asset.assetId]) return manual[asset.assetId];

  return asset.assetName
    .replace(/一致性包|执行包|节点包|信息包|补镜/g, "")
    .replace(/版$/g, "")
    .trim();
}

function inferLevel(asset) {
  if (asset.assetId === keyAssetIds.watch) return "s";
  if (asset.assetId === keyAssetIds.republic) return "s";
  if (asset.assetId === keyAssetIds.modern) return "s";
  if (asset.assetId === keyAssetIds.letter) return "a";
  if (asset.assetId.startsWith("A-frame-")) return "s";
  if (asset.assetId.startsWith("A-node-")) return "a";
  if (asset.assetId.startsWith("A-role-")) return "a";
  if (asset.assetId.startsWith("A-prop-")) return "a";
  if (asset.assetId.startsWith("A-extra-")) return "c";
  if (asset.assetId.startsWith("A-scene-")) return "b";
  return "c";
}

function inferStyle(asset) {
  const text = `${asset.assetName}${asset.purpose}${asset.weather}`;
  const hasRepublic =
    /民国|旧码头|雨巷|断桥|阁楼|学堂|牌坊|特务|草鞋|货船|报纸/.test(text);
  const hasModern =
    /现代|钱江|大莲花|奥体|检录|赛道|广场|天桥|夜生活|手机|蓝牙|闸机/.test(text);
  if (hasRepublic && hasModern) return "mixed";
  if (hasRepublic) return "republic";
  return hasModern ? "modern" : "mixed";
}

function segmentSummary(asset) {
  return asset.segments.map((segment) => segmentMap[segment] || `第${segment}段`).join("；");
}

function makeReferenceText(refs = [], optionalNote = "") {
  if (!refs.length) return "无";
  const suffix = `待填：${refs.join("；")} 的出图链接`;
  return optionalNote ? `${suffix}；可补${optionalNote}参考图链接` : suffix;
}

function makeRow(asset, {
  index,
  pack,
  use,
  ratio,
  purpose,
  prompt,
  refs = [],
  optionalNote = "",
  acceptance,
  wave,
}) {
  const packCode = packCodeMap[pack] || pack;
  const rowName = `${pad(index)}${asset.level}-${asset.family}-${packCode}-${use}`;
  return {
    assetId: asset.assetId,
    assetName: asset.assetName,
    category: asset.category,
    rowName,
    pack,
    packCode,
    use,
    ratio,
    purpose,
    prompt,
    refs,
    optionalNote,
    acceptance,
    wave,
    refText: makeReferenceText(refs, optionalNote),
    status: "待生成",
  };
}

function rowNameFor(assetId, label) {
  const hit = externalRefRows[toKey(assetId, label)];
  if (!hit) {
    throw new Error(`Missing row registry for ${assetId} / ${label}`);
  }
  return hit;
}

function registerRows(assetId, labelsToRows) {
  for (const [label, row] of Object.entries(labelsToRows)) {
    externalRefRows[toKey(assetId, label)] = row.rowName;
  }
}

function baseAssetSpec(asset) {
  const keyTarget = keyExportTargets[asset.assetId];
  const workbookBaseName = keyTarget
    ? keyTarget.workbookName
    : `${asset.assetName}AIXTV生图执行清单`;

  const individualSubdir = path.join(
    individualDir,
    levelFolder(inferLevel(asset)),
    sanitizeFileName(asset.category),
  );
  const individualFileName = `${sanitizeFileName(asset.assetId)}_${sanitizeFileName(asset.assetName)}_AIXTV生图执行清单.xlsx`;

  const outputPath = keyTarget
    ? path.join(keyTarget.exportDir, keyTarget.exportFileName)
    : path.join(individualSubdir, individualFileName);

  return {
    ...asset,
    family: familyName(asset),
    level: inferLevel(asset),
    style: inferStyle(asset),
    summary: segmentSummary(asset),
    workbookBaseName,
    outputPath,
    individualSubdir,
    individualFileName,
  };
}

function genericRows(asset) {
  const styleText = styleKeywords[asset.style];
  const detail = assetNarrativeDetails[asset.assetId] || {};
  const rows = [];

  if (asset.category === "场景包") {
    rows.push(
      makeRow(asset, {
        index: 1,
        pack: "锚点包",
        use: "锁定主视觉空间关系",
        ratio: asset.resolution,
        purpose: `为${asset.segments.join("、")}段建立${asset.assetName}的主视觉空间`,
        prompt: `${asset.assetName}，用于《时间的梦境》${asset.summary}，${asset.weather}，重点表现${asset.purpose}。第一张必须先把空间关系锁死：主体位置、视线方向、镜头可进入区域、前景中景背景层次都清楚，避免只做成空泛风景图。${detail.anchor ? `剧情锚点：${detail.anchor}` : ""}${detail.state ? `状态要求：${detail.state}` : ""}画面遵循${styleText}，真实电影场景质感，便于后续人物、道具或关键帧继续图生图扩展。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
        acceptance: `空间关系与剧情锚点是否一眼成立；${asset.acceptance}`,
        wave: "W1",
      }),
    );
    rows.push(
      makeRow(asset, {
        index: 2,
        pack: "状态包",
        use: "锁定天气与光线版本",
        ratio: asset.resolution,
        purpose: `锁定${asset.assetName}在${asset.weather}条件下的可复用光线状态`,
        prompt: `同一处${asset.assetName}，保持与第一张完全一致的空间结构，但把重点转到${asset.weather}与情绪光线上。必须写清楚地面湿度、反光材质、空气湿度、雾感或电子光源状态，让它成为后续人物动作帧的天气上游图。${detail.state ? `本张要强化：${detail.state}` : ""}${detail.anchor ? `并持续保留：${detail.anchor}` : ""}风格继续维持${styleText}，不能从叙事场景滑成概念海报。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
        refs: [rows[0].rowName],
        acceptance: `天气、反光、时间气质与剧情状态是否准确；${asset.acceptance}`,
        wave: "W1",
      }),
    );
    rows.push(
      makeRow(asset, {
        index: 3,
        pack: "互动包",
        use: "锁定人物可入镜叙事机位",
        ratio: asset.resolution,
        purpose: `为后续人物或道具进入${asset.assetName}预留叙事机位`,
        prompt: `同一处${asset.assetName}的叙事机位版，镜头不再只看场景本身，而是强调“角色或关键道具从哪里进入、停留、交互”。保持第一张与第二张的空间与天气一致，画面留出足够的前景或中景承载动作，明确可用于奔跑、递信、托表、看屏、入场或回望等镜头。${detail.interaction ? `本张叙事机位要求：${detail.interaction}` : ""}${detail.anchor ? `剧情核心仍应围绕：${detail.anchor}` : ""}维持${styleText}，真实电影调度感。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
        refs: [rows[0].rowName, rows[1].rowName],
        acceptance: `是否适合后续动作镜头继续扩展且不偏离剧情；${asset.acceptance}`,
        wave: "W1",
      }),
    );
    return rows;
  }

  if (asset.category === "功能节点包") {
    rows.push(
      makeRow(asset, {
        index: 1,
        pack: "锚点包",
        use: "锁定单体结构与信息读取",
        ratio: asset.resolution,
        purpose: `锁定${asset.assetName}的结构、材质与信息读取方式`,
        prompt: `${asset.assetName}的标准单体设定图，用于《时间的梦境》${asset.summary}。重点不是把它拍得华丽，而是先保证一眼看懂它是什么、为什么重要、如何被后续镜头继续引用。必须包含${asset.purpose}所需的信息读取点，并符合${asset.weather}的光线环境。${detail.anchor ? `剧情锚点：${detail.anchor}` : ""}${detail.key ? `关键信息：${detail.key}` : ""}风格遵循${styleText}。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
        acceptance: `单体结构、信息读取、剧情锚点与材质是否稳定；${asset.acceptance}`,
        wave: "W2",
      }),
    );
    rows.push(
      makeRow(asset, {
        index: 2,
        pack: "状态包",
        use: "锁定剧情触发状态",
        ratio: asset.resolution,
        purpose: `锁定${asset.assetName}在剧情被触发时的状态变化`,
        prompt: `同一组${asset.assetName}进入剧情触发状态后的版本，保持结构一致，但加入${asset.purpose}需要的动作、亮屏、被雨淋、被踩踏、被照亮、被举起或被闯入等状态变化。${detail.state ? `本张状态要求：${detail.state}` : ""}${detail.anchor ? `剧情前提仍应清楚看见：${detail.anchor}` : ""}画面应明确服务于后续关键镜头，而不是孤立静物图。继续保持${styleText}与${asset.weather}。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
        refs: [rows[0].rowName],
        acceptance: `状态变化是否清楚且仍保持同一组素材与同一剧情读法；${asset.acceptance}`,
        wave: "W2",
      }),
    );
    rows.push(
      makeRow(asset, {
        index: 3,
        pack: "互动包",
        use: "锁定镜头内功能读法",
        ratio: asset.resolution,
        purpose: `为后续角色或关键帧提供可直接接续的功能读法`,
        prompt: `${asset.assetName}的互动读法版本，强调它如何在镜头里被角色看见、触发、跨过、递出、举起或踩过。保持前两张的结构和状态一致，但机位更加贴近叙事，确保后续人物镜头可以直接拿它做图生图上游。${detail.interaction ? `本张互动要求：${detail.interaction}` : ""}${detail.key ? `必须保证关键信息可读：${detail.key}` : ""}风格维持${styleText}，真实电影道具/节点感。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
        refs: [rows[0].rowName, rows[1].rowName],
        acceptance: `是否具备直接接到人物动作帧的能力且功能读法明确；${asset.acceptance}`,
        wave: "W2",
      }),
    );
    return rows;
  }

  if (asset.category === "关键帧包") {
    rows.push(
      makeRow(asset, {
        index: 1,
        pack: "锚点包",
        use: "锁定关键构图与主体关系",
        ratio: asset.resolution,
        purpose: `锁定${asset.assetName}作为关键帧的构图关系`,
        prompt: `${asset.assetName}的关键帧构图基准图，用于《时间的梦境》${asset.summary}。先把主体、动作方向、镜头中心和剪辑接点锁死，让后续图生视频不会因为构图漂移而失去连接性。${detail.anchor ? `关键构图锚点：${detail.anchor}` : ""}${detail.final ? `最终镜头目标：${detail.final}` : ""}画面要明确服务${asset.purpose}，风格保持${styleText}。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
        acceptance: `主体关系、构图中心、剪辑接点与剧情锚点是否清楚；${asset.acceptance}`,
        wave: "W4",
      }),
    );
    rows.push(
      makeRow(asset, {
        index: 2,
        pack: "氛围包",
        use: "锁定光线情绪与转场气口",
        ratio: asset.resolution,
        purpose: `为${asset.assetName}补足光线、情绪和转场气口`,
        prompt: `同一张${asset.assetName}的情绪强化版本，保持第一张的主体关系，但强化${asset.weather}、反光、微距颗粒、水珠、灯海、白光、烟花或雾感等情绪语言，确保它既能独立成立，又能承担转场或高潮推进。${detail.mood ? `情绪要求：${detail.mood}` : ""}${detail.anchor ? `构图仍须牢牢围绕：${detail.anchor}` : ""}继续保持${styleText}。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
        refs: [rows[0].rowName],
        acceptance: `情绪强化后是否仍可用于连续镜头且不破坏关键构图；${asset.acceptance}`,
        wave: "W4",
      }),
    );
    rows.push(
      makeRow(asset, {
        index: 3,
        pack: "关键帧包",
        use: "锁定图生视频最终送模版",
        ratio: asset.resolution,
        purpose: `形成可直接送图生视频的最终关键帧`,
        prompt: `${asset.assetName}的最终送模版，基于前两张统一后的构图与情绪，进一步强化动作可读性、主体清晰度、光线逻辑和叙事指向，让它可以直接作为图生视频关键帧使用。${detail.final ? `最终落点：${detail.final}` : ""}${detail.mood ? `情绪完成度要求：${detail.mood}` : ""}必须避免廉价特效感，保持${styleText}与真实电影质感。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
        refs: [rows[0].rowName, rows[1].rowName],
        acceptance: `是否已经达到可直接送图生视频且贴合分镜节拍的程度；${asset.acceptance}`,
        wave: "W4",
      }),
    );
    return rows;
  }

  if (asset.category === "道具包") {
    rows.push(
      makeRow(asset, {
        index: 1,
        pack: "锚点包",
        use: "锁定单体外观与材质",
        ratio: asset.resolution,
        purpose: `先锁定${asset.assetName}的单体外观与材质`,
        prompt: `${asset.assetName}的标准单体设定图，服务《时间的梦境》${asset.summary}。必须先确保材质、比例、年代感和功能部位可读，避免后续不同镜头里变成不同物件。${detail.anchor ? `剧情锚点：${detail.anchor}` : ""}${detail.key ? `关键信息：${detail.key}` : ""}画面应聚焦${asset.purpose}，并符合${asset.weather}与${styleText}。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
        acceptance: `单体外观、比例、材质与剧情锚点是否稳定；${asset.acceptance}`,
        wave: "W2",
      }),
    );
    rows.push(
      makeRow(asset, {
        index: 2,
        pack: "状态包",
        use: "锁定剧情使用状态",
        ratio: asset.resolution,
        purpose: `锁定${asset.assetName}在剧情里被使用时的状态`,
        prompt: `同一件${asset.assetName}的剧情使用状态图，保持与第一张完全一致，但加入${asset.purpose}需要的湿水、摔落、旧化、血迹、反光、开合、折叠或油墨状态。${detail.state ? `本张状态要求：${detail.state}` : ""}${detail.key ? `必须保留关键信息：${detail.key}` : ""}它应成为后续互动镜头的直接上游，而不是独立概念图。风格保持${styleText}。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
        refs: [rows[0].rowName],
        acceptance: `状态变化是否清楚且仍是同一件道具；${asset.acceptance}`,
        wave: "W2",
      }),
    );
    rows.push(
      makeRow(asset, {
        index: 3,
        pack: "互动包",
        use: "锁定手持或剧情触发读法",
        ratio: asset.resolution,
        purpose: `为角色手持或剧情触发镜头建立稳定上游`,
        prompt: `${asset.assetName}的互动读法版，保持前两张一致，但强调它如何被角色看见、拿起、触发、打开、递出或护住。${detail.interaction ? `本张互动要求：${detail.interaction}` : ""}${detail.anchor ? `剧情核心仍应围绕：${detail.anchor}` : ""}镜头要更贴近叙事，让后续人物动作帧可直接接着出图。风格继续保持${styleText}与电影写实。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
        refs: [rows[0].rowName, rows[1].rowName],
        acceptance: `是否具备后续人物图生图的可接续性且互动读法清楚；${asset.acceptance}`,
        wave: "W3",
      }),
    );
    rows.push(
      makeRow(asset, {
        index: 4,
        pack: "关键帧包",
        use: "锁定高压剧情瞬间",
        ratio: asset.resolution,
        purpose: `为${asset.assetName}在高压剧情中的决定性瞬间建立关键帧`,
        prompt: `${asset.assetName}的剧情关键帧版，在前面单体、状态与互动统一后，把它放进最有叙事压力的瞬间：读时、递信、亮屏、摔落、被追捕、被托起或在结尾被看见。${detail.key ? `决定性信息必须可读：${detail.key}` : ""}${detail.state ? `高压状态要求：${detail.state}` : ""}必须让${asset.purpose}真正落地，风格保持${styleText}，适合继续送图生视频或补核心镜头。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
        refs: [rows[1].rowName, rows[2].rowName],
        acceptance: `是否具备决定剧情走向的功能性、清晰度与剧情准确度；${asset.acceptance}`,
        wave: "W4",
      }),
    );
    return rows;
  }

  rows.push(
    makeRow(asset, {
      index: 1,
      pack: "锚点包",
      use: "锁定基础定妆与识别特征",
      ratio: asset.resolution,
      purpose: `锁定${asset.assetName}的基础识别特征`,
      prompt: `${asset.assetName}的基础定妆图，服务《时间的梦境》${asset.summary}。必须先保证年龄感、体态、发型、服装、身份气质和功能定位稳定，避免后续不同镜头里像不同人物。${detail.anchor ? `剧情锚点：${detail.anchor}` : ""}${detail.state ? `人物默认状态：${detail.state}` : ""}风格遵循${styleText}，并围绕${asset.purpose}展开。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
      acceptance: `人物识别特征、身份气质与剧情锚点是否稳定；${asset.acceptance}`,
      wave: "W2",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 2,
      pack: "状态包",
      use: "锁定默认剧情状态",
      ratio: asset.resolution,
      purpose: `锁定${asset.assetName}在剧情触发时的默认状态`,
      prompt: `同一位${asset.assetName}进入剧情状态后的版本，保持第一张的人物识别特征不变，但加入更明确的惊惧、警觉、奔跑前压迫感或被追捕气息。${detail.state ? `本张状态要求：${detail.state}` : ""}${detail.anchor ? `剧情前提：${detail.anchor}` : ""}不要做成海报式摆拍，而要明确服务${asset.purpose}。继续维持${styleText}。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
      refs: [rows[0].rowName],
      acceptance: `状态变化是否清楚且仍是一致人物；${asset.acceptance}`,
      wave: "W2",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 3,
      pack: "互动包",
      use: "锁定剧情内进入镜头方式",
      ratio: asset.resolution,
      purpose: `为${asset.assetName}后续进入人物镜头建立上游`,
      prompt: `${asset.assetName}的互动版，保持前两张一致，但让角色真正进入剧情：闯门、盯梢、举枪、奔跑、呼喊、踏水或被雨打湿。${detail.interaction ? `本张互动要求：${detail.interaction}` : ""}${detail.anchor ? `剧情核心仍应围绕：${detail.anchor}` : ""}画面必须更贴近叙事而非概念设定，风格仍维持${styleText}。${detail.avoid ? `避免：${detail.avoid}。` : ""}`,
      refs: [rows[0].rowName, rows[1].rowName],
      acceptance: `动作与人物一致性是否同时成立且贴合剧情；${asset.acceptance}`,
      wave: "W2",
    }),
  );
  return rows;
}

function genericRules(asset) {
  const detail = assetNarrativeDetails[asset.assetId] || {};
  return [
    ["项目", "《时间的梦境》"],
    ["资产ID", asset.assetId],
    ["素材主体", asset.assetName],
    ["素材级别", `${asset.level.toUpperCase()}级`],
    ["服务段落", asset.segments.join(",")],
    ["剧情用途", asset.purpose],
    ["剧情锚点", detail.anchor || "按剧情用途执行，不得偏离剧本与分镜"],
    ["状态/机位约束", [detail.state, detail.interaction].filter(Boolean).join("；") || "按分镜节拍补状态与机位"],
    ["避免偏移", detail.avoid || "避免脱离剧情语境、做成通用海报或概念图"],
    ["风格锚定词", styleKeywords[asset.style]],
    ["天气/光线锚定", asset.weather],
    ["建议比例/分辨率", asset.resolution],
    ["参考图链接规则", "首行填“无”；其余使用“待填：<素材名> 的出图链接”；多参考图用分号连接。"],
  ];
}

function genericChecklist(asset, rows) {
  return [
    ["一致性", `${asset.assetName}在整张执行表里是否仍是一致对象`],
    ["用途落地", `各行是否真正服务“${asset.purpose}”`],
    ["天气/光线", `${asset.weather}是否被稳定继承`],
    ["图生图链路", "除首行外是否都明确写出参考图链接来源"],
    ["关键风险", asset.acceptance],
    ["行数", `本表共 ${rows.length} 行，是否都各司其职、无明显重复`],
  ];
}

function genericBatches(rows) {
  const waves = new Map();
  rows.forEach((row) => {
    if (!waves.has(row.wave)) waves.set(row.wave, []);
    waves.get(row.wave).push(row.rowName);
  });
  return Array.from(waves.entries()).map(([wave, names]) => [
    wave,
    names.join("；"),
    `${wave} 生成波次`,
  ]);
}

function enrichKeyRows(assetId, rows) {
  const detailMap = keyRowNarratives[assetId] || {};
  return rows.map((row) => {
    const detail = detailMap[row.use];
    if (!detail) return row;
    return {
      ...row,
      prompt: `${row.prompt} ${detail.promptAddon}`.trim(),
      acceptance: detail.acceptanceAddon
        ? `${row.acceptance}；${detail.acceptanceAddon}`
        : row.acceptance,
    };
  });
}

function buildWatchRows(asset) {
  const rows = [];
  rows.push(
    makeRow(asset, {
      index: 1,
      pack: "锚点包",
      use: "锁定怀表正面造型",
      ratio: "1:1 2048x2048",
      purpose: "锁定全片唯一怀表的正面造型",
      prompt: "同一枚老旧机械怀表，银白色金属外壳，直径约4.8厘米，小型圆形表身，顶部有表冠和挂环，连接短金属链，表盖正面刻有西湖断桥浅浮雕纹样，纹样清晰克制，金属表面有细小划痕和轻微磨损，但整体仍结实可用，摆放在中性深色背景上，纯道具设定图，强调正面造型统一、雕刻细节、金属质感和真实电影道具感。",
      acceptance: "断桥纹样、表冠、链条、表身比例是否稳定",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 2,
      pack: "锚点包",
      use: "锁定转面与厚度",
      ratio: "1:1 2048x2048",
      purpose: "锁定怀表的45度结构和厚度",
      prompt: "同一枚怀表保持与正面锚点完全一致的表型、尺寸、断桥纹样和材质，45度侧转摆放，清楚看见表盖厚度、边缘磨损、表冠结构、挂环和链条连接方式，中性背景，真实电影道具参考图，突出转面感和厚薄层次。",
      refs: [rows[0].rowName],
      acceptance: "与正面锚点是否明确为同一只表",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 3,
      pack: "锚点包",
      use: "锁定表盘结构",
      ratio: "1:1 2048x2048",
      purpose: "锁定表盘读时结构",
      prompt: "同一枚怀表完全打开表盖，展示白色略微泛黄的珐琅表盘，黑色阿拉伯数字时标，细长黑色指针，6点位小秒盘，机械结构真实，表盘读时清晰，作为后续11点15分与逼近12点镜头的统一锚点。",
      refs: [rows[0].rowName, rows[1].rowName],
      acceptance: "表盘布局、小秒盘、时针分针是否清晰稳定",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 4,
      pack: "氛围包",
      use: "锁定镜面反光转场版",
      ratio: "16:9 2048x1152",
      purpose: "服务段1怀表反光化为水墨晕染的转场",
      prompt: "同一枚怀表的镜面特写，铜质边缘与玻璃镜面在细雨晨光中折射出强烈但克制的亮线，镜面可自然承接水墨晕染式转场，怀表本体仍清晰可见，不做廉价特效，不做灵异感，强调金属反光、镜面层次和时空缝隙的电影语言。",
      refs: [rows[0].rowName, rows[2].rowName],
      acceptance: "怀表本体与反光是否都清楚且可用于转场",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 5,
      pack: "状态包",
      use: "锁定学堂11点15分读时版",
      ratio: "16:9 2048x1152",
      purpose: "服务段2民国主角看到11点15分的压迫镜头",
      prompt: "民国学堂阴雨环境中的同一枚怀表近景，表盖半开或全开，指针明确指向11点15分，手部略显粗糙发冷，周围可见旧木桌、密信一角和阴雨天光，整体紧张压抑，读时必须清晰，服务民国任务被按下的瞬间。",
      refs: [rows[0].rowName, rows[2].rowName],
      acceptance: "11点15分是否清晰可读且仍是同一只表",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 6,
      pack: "状态包",
      use: "锁定现代版旧化规则",
      ratio: "1:1 2048x2048",
      purpose: "锁定百年保存后的现代怀表旧化版本",
      prompt: "同一枚从民国保存到现代的机械怀表单体设定图，重点展示百年时间变化：银白色外壳边缘圆润、金属自然氧化暗沉，局部有长期摩挲形成的抛光痕迹，断桥浮雕局部变浅但仍可辨认，铰链处有细微修护感，链条有一小节略新，表盘轻微泛黄但依旧精准。",
      refs: [rows[0].rowName, rows[2].rowName],
      acceptance: "旧化、修护、精准三者是否同时成立",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 7,
      pack: "互动包",
      use: "锁定民国线手持互动",
      ratio: "16:9 2048x1152",
      purpose: "服务民国青年奔跑、读时、护表与压迫感镜头",
      prompt: "民国杭州雨夜，一只清瘦粗糙的青年学生手紧紧握着同一枚机械怀表，手背有雨水和轻微泥痕，怀表外壳带新鲜划痕和水珠，表盖半开，周围隐约可见潮湿木桌、密信一角、晕开的油墨、昏黄灯火和窗外雨丝，突出生命线与正在被使用的真实感。",
      refs: [rows[0].rowName, rows[2].rowName, rows[5].rowName],
      acceptance: "要像正在任务中被频繁使用，而不是静物陈列",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 8,
      pack: "互动包",
      use: "锁定现代线手持互动",
      ratio: "16:9 2048x1152",
      purpose: "服务现代主角擦表、开表、托表的上游镜头",
      prompt: "现代杭州清晨，一只20岁左右中国男大学生干净但略带运动痕迹的手轻轻打开同一枚怀表，怀表明确是百年传承物，边缘磨圆、氧化暗沉、局部有修护痕迹，背景是现代杭州玻璃幕墙、蓝金晨光和简洁运动服袖口，整体温热克制，珍视感强。",
      refs: [rows[2].rowName, rows[5].rowName],
      acceptance: "是否明确看出百年变化但仍是同一只表",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 9,
      pack: "氛围包",
      use: "锁定民国雨夜情绪强化版",
      ratio: "16:9 2048x1152",
      purpose: "强化民国雨夜中怀表与时间逼近的情绪语言",
      prompt: "民国雨夜中的同一枚怀表特写，怀表放在湿润手掌中或靠近雨幕，表镜和金属外壳上布满细小雨滴，断桥浮雕与表盘边缘在水珠中反光，镜面映出模糊的昏黄灯火和青灰色雨巷，气氛压迫、冷湿、紧迫。",
      refs: [rows[6].rowName],
      acceptance: "雨滴、水珠反光和怀表细节需同时清楚",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 10,
      pack: "氛围包",
      use: "锁定结尾城市倒影基准",
      ratio: "16:9 2048x1152",
      purpose: "服务结尾怀表表镜映城镜头",
      prompt: "同一枚怀表的表镜特写，镜面里自然映出杭州城市意象，优先是大莲花轮廓、高楼灯海、蓝金色夜景或晨光反射，但怀表本体仍清晰可见，镜中城市是真实倒影而不是拼贴，整体温热克制，表达百年前的时间正在映照今天的杭州。",
      refs: [rows[7].rowName],
      optionalNote: "杭州城市夜景",
      acceptance: "怀表本体不能被倒影抢没，倒影要自然",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 11,
      pack: "关键帧包",
      use: "锁定逼近12点关键帧",
      ratio: "16:9 2048x1152",
      purpose: "服务段6码头压线与生命线倒计时镜头",
      prompt: "民国杭州码头前的关键电影帧，同一枚机械怀表在奔跑中突然弹开表盖，镜头极近距离捕捉表盘，黑色指针逼近12点，小秒针急促走动，背景虚化但能看出旧码头灯影、暴雨和船将离港的紧张氛围，画面要有强烈倒计时压迫感。",
      refs: [rows[2].rowName, rows[6].rowName],
      acceptance: "时间压迫感是否足够强，是否能看出码头语境",
      wave: "W4",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 12,
      pack: "关键帧包",
      use: "锁定最终升华镜头",
      ratio: "16:9 2048x1152",
      purpose: "服务现代结尾托表回望城市与怀表映民国青年",
      prompt: "现代杭州夜景结尾镜头，一只年轻大学生的手轻轻托着同一枚百年怀表，怀表表镜里自然映出大莲花夜空的数字烟花、城市灯海或高楼流光，怀表边缘的旧化、氧化和修护细节清晰可见，镜面反射温暖克制，不灵异、不恐怖，像历史终于被今天看见。",
      refs: [rows[7].rowName, rows[9].rowName],
      acceptance: "是否兼顾城市盛景、怀表传承与主题收束",
      wave: "W4",
    }),
  );
  registerRows(asset.assetId, {
    watchFront: rows[0],
    watchAngle: rows[1],
    watchDial: rows[2],
    watchMirror: rows[3],
    watch1115: rows[4],
    watchModernAged: rows[5],
    watchRepublicInteraction: rows[6],
    watchModernInteraction: rows[7],
    watchRainMood: rows[8],
    watchCityReflection: rows[9],
    watchMidnightFrame: rows[10],
    watchFinalFrame: rows[11],
  });
  return rows;
}

function buildLetterRows(asset) {
  const rows = [];
  rows.push(
    makeRow(asset, {
      index: 1,
      pack: "锚点包",
      use: "锁定单体正面设定",
      ratio: "1:1 1536x1536",
      purpose: "锁定密信纸张材质与字迹风格",
      prompt: "民国杭州地下行动使用的密信道具设定图，一张小尺寸手写密信，纸张偏薄、略微泛黄、边缘有轻度磨损，材质像旧式便笺或粗纤维纸，不是现代白纸，不是正式公文；信纸上有中国手写字迹痕迹，但不要求精确可读文本，重点是密写感、紧迫感和真实年代感。",
      acceptance: "纸张材质、尺寸感、手写字迹风格、年代感是否稳定",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 2,
      pack: "锚点包",
      use: "锁定折叠状态结构",
      ratio: "1:1 1536x1536",
      purpose: "锁定可藏匿携带的折叠结构",
      prompt: "同一封密信以折叠后的状态呈现，纸张被仔细折成小尺寸，适合藏于掌心或袖口，折痕清晰但不过度破损，边缘略起毛，表面隐约可见渗出的笔迹痕迹和旧纸质感，突出折叠方式、纸张厚薄与携带便利性。",
      refs: [rows[0].rowName],
      acceptance: "是否仍与第一张为同一封密信，折叠结构是否合理可藏匿",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 3,
      pack: "状态包",
      use: "锁定夹层油纸包裹版",
      ratio: "16:9 2048x1152",
      purpose: "服务段6怀表夹层油纸包裹版密信",
      prompt: "同一封密信被折叠后，再以薄油纸或防潮包裹方式藏入可转移状态，强调它适合塞入怀表夹层或紧急递交，油纸略有旧感和潮意，不能做成现代塑封袋，也不能做成普通礼品包装，突出秘密行动中的防潮保护与紧迫感。",
      refs: [rows[0].rowName, rows[1].rowName],
      acceptance: "油纸包裹逻辑、年代感与密信本体一致性是否成立",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 4,
      pack: "状态包",
      use: "锁定血雨学堂任务版",
      ratio: "16:9 1536x864",
      purpose: "服务段2学堂接信时血迹与雨水并存的任务状态",
      prompt: "同一封密信在学堂被送达时的任务状态图，纸张边缘带有新鲜血迹与雨水，血迹不是大片恐怖污渍，而是行动中沾染的真实痕迹，手写字迹仍基本可辨，背景可隐约见旧木桌、阴雨天光与紧张传递气氛，强调任务压迫而非普通纸条。",
      refs: [rows[0].rowName, rows[1].rowName],
      acceptance: "血迹、雨水与纸张本体是否自然，是否有任务压迫感",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 5,
      pack: "状态包",
      use: "锁定雨夜潮湿晕墨版",
      ratio: "16:9 1536x864",
      purpose: "服务民国雨夜中受潮、晕墨、仍可递交的危险状态",
      prompt: "同一封密信在民国雨夜中的受潮状态图，纸张边缘受潮，表面有细小水珠或湿气侵染，部分手写笔迹略微晕开，但仍保留行动情报的紧迫感。画面环境有昏黄灯火反光、青灰雨夜气氛和旧木桌或旧布面的陪衬，真实危险，不是精致静物图。",
      refs: [rows[0].rowName, rows[1].rowName, rows[3].rowName],
      acceptance: "受潮、晕墨与纸张本体是否自然，危险中的年代感是否成立",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 6,
      pack: "互动包",
      use: "锁定学堂接信手持状态",
      ratio: "16:9 2048x1152",
      purpose: "服务民国主角在学堂接过密信的手持镜头",
      prompt: "民国杭州旧式学堂室内，一只清瘦、略显粗糙的青年学生的手正接过一封折叠密信，密信小而隐蔽，纸张陈旧、边缘略磨损，手指因紧张而用力，环境有旧木桌、阴雨天光、立钟气氛和压低的秘密传递感，镜头重点是密信在手中的真实尺度和地下行动气质。",
      refs: [rows[1].rowName, rows[3].rowName],
      optionalNote: "民国主角手部",
      acceptance: "密信与手的比例是否可信，是否有秘密传递感",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 7,
      pack: "关键帧包",
      use: "锁定码头递信压线关键帧",
      ratio: "16:9 2048x1152",
      purpose: "服务段6码头最后一秒递信镜头",
      prompt: "钱塘江旧码头暴雨夜的关键电影帧，一只手在船离港前把折叠密信猛地递给接头人，密信被雨水打湿但仍完整可辨，动作急促，画面有货船灯影、麻绳、木板、风雨与压线完成任务的危险感，密信应是镜头焦点之一。",
      refs: [rows[2].rowName, rows[4].rowName, rows[5].rowName],
      acceptance: "递信动作是否清楚，密信是否仍可辨识且具有剧情决定性",
      wave: "W4",
    }),
  );
  registerRows(asset.assetId, {
    letterFront: rows[0],
    letterFolded: rows[1],
    letterOilpaper: rows[2],
    letterBloodRain: rows[3],
    letterWetInk: rows[4],
    letterHandOff: rows[5],
    letterDockFrame: rows[6],
  });
  return rows;
}

function buildModernRows(asset) {
  const phoneRef = rowNameFor("A-prop-20260613-004-v1", "nodeAnchor");
  const screenRef = rowNameFor("A-node-20260613-004-v1", "nodeState");
  const gateRef = rowNameFor("A-node-20260613-006-v1", "nodeState");
  const passRef = rowNameFor("A-node-20260613-005-v1", "nodeInteraction");
  const squareRef = rowNameFor("A-scene-20260613-002-v1", "sceneInteraction");
  const cityRunRef = rowNameFor("A-scene-20260613-004-v1", "sceneInteraction");
  const bridgeRef = rowNameFor("A-scene-20260613-006-v1", "sceneInteraction");
  const stadiumRef = rowNameFor("A-scene-20260613-011-v1", "sceneInteraction");
  const entranceRef = rowNameFor("A-scene-20260613-012-v1", "sceneInteraction");
  const trackRef = rowNameFor("A-scene-20260613-015-v1", "sceneInteraction");
  const nightCityRef = rowNameFor("A-scene-20260613-016-v1", "sceneInteraction");
  const watchAged = rowNameFor(keyAssetIds.watch, "watchModernAged");
  const watchInteraction = rowNameFor(keyAssetIds.watch, "watchModernInteraction");
  const watchFinal = rowNameFor(keyAssetIds.watch, "watchFinalFrame");
  const rows = [];
  rows.push(
    makeRow(asset, {
      index: 1,
      pack: "锚点包",
      use: "锁定正面半身定妆",
      ratio: "2:3 1536x2304",
      purpose: "锁定现代主角正面五官与发型结构",
      prompt: "20岁左右中国男大学生，现代杭州城市短片男主角，清爽短发，脸部线条干净，五官端正但不过度偶像化，眼神专注冷静，半身正对镜头，穿简洁利落的现代运动服，配色以白、深蓝、灰为主，不出现夸张品牌标识，背景为柔和虚化的现代杭州玻璃幕墙与晨光，重点锁定五官结构、发型结构、肤色与气质统一。",
      acceptance: "五官、发型、年龄感、服装基调是否稳定",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 2,
      pack: "锚点包",
      use: "锁定左45度定妆",
      ratio: "2:3 1536x2304",
      purpose: "锁定现代主角左45度转面",
      prompt: "同一位20岁左右中国男大学生，保持与正面定妆完全一致的五官、发型、服装和气质，人物向左转45度，半身构图，面部轮廓清晰，鼻梁、下颌线、耳部与发际线可辨，背景干净虚化，重点展示左45度转面一致性。",
      refs: [rows[0].rowName],
      acceptance: "是否与第一张保持同一人物且左45度轮廓清晰",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 3,
      pack: "锚点包",
      use: "锁定右45度定妆",
      ratio: "2:3 1536x2304",
      purpose: "锁定现代主角右45度转面",
      prompt: "同一位20岁左右中国男大学生，保持与正面定妆完全一致的五官、发型、服装和气质，人物向右转45度，半身构图，右侧发型层次、耳部、脸型与肩颈比例稳定，重点展示右45度转面一致性。",
      refs: [rows[0].rowName],
      acceptance: "是否与第一张保持同一人物且右45度轮廓清晰",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 4,
      pack: "锚点包",
      use: "锁定全身服装定妆",
      ratio: "2:3 1536x2304",
      purpose: "锁定身材比例与全身运动服细节",
      prompt: "同一位20岁左右中国男大学生，全身站姿定妆，身材匀称，健康但不过分强壮，穿现代运动服与跑鞋，服装适合临时替补参赛和城市奔跑，整体简洁利落，人物站在现代杭州城市空间中，重点锁定身材比例、服装细节、鞋子与整体轮廓。",
      refs: [rows[0].rowName, rows[1].rowName, rows[2].rowName],
      acceptance: "身材比例、服装、鞋子是否与半身设定统一",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 5,
      pack: "锚点包",
      use: "锁定专注表情定妆",
      ratio: "2:3 1536x2304",
      purpose: "锁定现代主角默认专注情绪",
      prompt: "同一位20岁左右中国男大学生，近景半身，眉眼专注，轻微抿嘴，呼吸平稳但内在紧张，表情克制不夸张，适合作为赛前与奔跑前的默认情绪锚点，发型、肤色、服装与前面锚点图完全一致。",
      refs: [rows[0].rowName],
      acceptance: "默认情绪是否自然、可复用于多镜头",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 6,
      pack: "状态包",
      use: "锁定广场擦表建立镜头",
      ratio: "16:9 2048x1152",
      purpose: "服务段1现代主角在地面时钟边擦表建立镜头",
      prompt: "现代杭州广场地面时钟指针附近，20岁左右中国男大学生站在微湿反光的广场边缘，用灰色麂皮布仔细擦拭一枚老旧怀表。人物神情平静专注，动作克制，环境有细雨晨光、地面时钟图案和玻璃幕墙反光，整体为开场建立镜头，不能像摆拍海报。",
      refs: [rows[0].rowName, rows[4].rowName, squareRef, watchAged],
      acceptance: "人物、怀表、广场时钟三者是否都成立且可作开场建立",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 7,
      pack: "状态包",
      use: "锁定接电话抬眼状态",
      ratio: "16:9 2048x1152",
      purpose: "服务段2现代线任务建立镜头，统一为15分钟口径",
      prompt: "现代杭州清晨，20岁左右中国男大学生刚接到紧急电话，耳边有无线蓝牙耳机，手机亮起，听到“还有15分钟检录”后微微抬眼，眼神从平静转为瞬间专注，人物处于城市细雨晨景中，背景有现代杭州城市边缘氛围，重点表现任务被按下的一瞬间。",
      refs: [rows[0].rowName, rows[4].rowName, phoneRef],
      acceptance: "人物是否稳定，15分钟信息口径是否统一，情绪转换是否明确",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 8,
      pack: "状态包",
      use: "锁定抬头看检录大屏",
      ratio: "16:9 2048x1152",
      purpose: "服务段6倒计时压迫镜头",
      prompt: "现代杭州奥体中心外，20岁左右中国男大学生抬头看向巨大的检录倒计时大屏，脸上有呼吸急促后的专注与紧迫感，蓝色电子光打在脸上，背景可见场馆结构和大屏氛围，人物服装、发型、五官与锚点图完全一致。",
      refs: [rows[0].rowName, rows[4].rowName, screenRef, stadiumRef],
      acceptance: "电子光环境下人物是否仍稳定，大屏语境是否成立",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 9,
      pack: "互动包",
      use: "锁定手持怀表近景",
      ratio: "16:9 2048x1152",
      purpose: "服务现代线怀表互动镜头",
      prompt: "现代杭州清晨，20岁左右中国男大学生轻轻打开一枚老旧机械怀表，人物近景，手势自然克制，眼神温热而专注，怀表作为家族传承物与人物同框，背景为现代杭州玻璃幕墙和蓝金晨光，重点表现人物与历史时间之间的连接感。",
      refs: [rows[0].rowName, rows[4].rowName, watchAged, watchInteraction],
      acceptance: "人物与怀表比例、手势和情绪是否自然",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 10,
      pack: "互动包",
      use: "锁定城市奔跑侧面",
      ratio: "16:9 2048x1152",
      purpose: "服务现代线穿城奔跑镜头",
      prompt: "现代杭州钱江新城，20岁左右中国男大学生在城市中高速奔跑，侧面动态构图，身体前倾，手臂摆动自然，服装与鞋子完整清晰，背景可见玻璃幕墙、湿路反光和城市速度感，人物脸部轮廓仍要稳定。",
      refs: [rows[1].rowName, rows[2].rowName, rows[3].rowName, cityRunRef, bridgeRef],
      acceptance: "跑步姿态是否自然，侧面人物是否仍像同一人",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 11,
      pack: "互动包",
      use: "锁定冲向闸口动作",
      ratio: "16:9 2048x1152",
      purpose: "服务现代线冲向检录入口与绿色通道镜头",
      prompt: "现代杭州大莲花入口外，20岁左右中国男大学生冲向检录闸口，动作迅速但姿态清晰，人物位于画面前景，背景可见志愿者、安保、绿色通道和入口空间，公共事件氛围明确，重点表现他奔向的不只是赛场，而是城市时刻。",
      refs: [rows[3].rowName, rows[9].rowName, passRef, gateRef, entranceRef],
      acceptance: "动作、空间语境和人物一致性是否同时成立",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 12,
      pack: "关键帧包",
      use: "锁定跃入赛道瞬间",
      ratio: "16:9 2048x1152",
      purpose: "服务段9与民国跳窗的匹配剪辑关键帧",
      prompt: "现代主角跃入跑道的一瞬间，20岁左右中国男大学生身体向前扑出，姿态充满速度感与决心，画面适合作为与民国主角翻窗跃入雨夜的匹配剪辑关键帧，场馆灯光与跑道颜色明确，人物脸部和服装仍可识别，重点表现他接住了另一时代未完成的奔跑。",
      refs: [rows[3].rowName, rows[9].rowName, rows[10].rowName, trackRef],
      acceptance: "姿态是否适合做双时空匹配剪辑，人物是否仍清晰可认",
      wave: "W4",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 13,
      pack: "关键帧包",
      use: "锁定结尾托表回望城市",
      ratio: "16:9 2048x1152",
      purpose: "服务段10现代主角托表回望城市的升华镜头",
      prompt: "现代杭州夜景结尾，20岁左右中国男大学生站在大莲花高处或高视角位置，轻轻托着怀表回望城市夜色，神情温热克制，有完成一场奔跑后的释然与延续感，背景可见数字烟花、城市灯海或江边夜色，重点表现他与百年前奔跑者在时间中完成对望。",
      refs: [rows[8].rowName, rows[4].rowName, watchFinal, nightCityRef],
      acceptance: "是否兼顾人物、怀表、城市夜色和情绪升华",
      wave: "W4",
    }),
  );
  registerRows(asset.assetId, {
    modernFront: rows[0],
    modernLeft45: rows[1],
    modernRight45: rows[2],
    modernFull: rows[3],
    modernFocus: rows[4],
    modernWipeWatch: rows[5],
    modernPhone: rows[6],
    modernBigScreen: rows[7],
    modernHoldWatch: rows[8],
    modernRun: rows[9],
    modernGate: rows[10],
    modernTrack: rows[11],
    modernFinal: rows[12],
  });
  return rows;
}

function buildRepublicRows(asset) {
  const schoolScene = rowNameFor("A-scene-20260613-003-v1", "sceneInteraction");
  const alleyScene = rowNameFor("A-scene-20260613-005-v1", "sceneInteraction");
  const bridgeScene = rowNameFor("A-scene-20260613-008-v1", "sceneInteraction");
  const dockScene = rowNameFor("A-scene-20260613-010-v1", "sceneInteraction");
  const atticScene = rowNameFor("A-scene-20260613-013-v1", "sceneInteraction");
  const watchFront = rowNameFor(keyAssetIds.watch, "watchFront");
  const watchDial = rowNameFor(keyAssetIds.watch, "watchDial");
  const watch1115 = rowNameFor(keyAssetIds.watch, "watch1115");
  const watchRepublic = rowNameFor(keyAssetIds.watch, "watchRepublicInteraction");
  const letterFold = rowNameFor(keyAssetIds.letter, "letterFolded");
  const letterBlood = rowNameFor(keyAssetIds.letter, "letterBloodRain");
  const letterOil = rowNameFor(keyAssetIds.letter, "letterOilpaper");
  const letterWet = rowNameFor(keyAssetIds.letter, "letterWetInk");
  const rows = [];
  rows.push(
    makeRow(asset, {
      index: 1,
      pack: "锚点包",
      use: "锁定正面定妆",
      ratio: "3:4 1536x2048",
      purpose: "锁定民国主角脸型与时代气质",
      prompt: "20岁左右中国青年学生，民国杭州背景，身形清瘦偏弱，带长期营养不良感，肩窄，锁骨略明显，手腕细，脸颊微凹，面部皮肤粗糙，肤色偏暗黄或苍白，短发略乱、发质偏干，穿旧式深灰或灰褐色学生装或长衫，布料陈旧、磨损、起毛，袖肘与下摆可见补丁和缝补痕迹，明显体现家境清寒，眼神坚毅、警觉、克制。",
      acceptance: "瘦弱感、粗糙皮肤、旧衣补丁与时代气质是否稳定",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 2,
      pack: "锚点包",
      use: "锁定左45度定妆",
      ratio: "3:4 1536x2048",
      purpose: "锁定民国主角左45度面部结构",
      prompt: "同一位民国青年学生，保持与正面定妆完全一致的脸型、眉眼、鼻梁和下颌结构，人物向左转45度，侧面能看出脸颊轻微凹陷、皮肤粗糙感和偏瘦颈肩比例，衣服领口老旧，袖口有磨损，神情沉静紧绷。",
      refs: [rows[0].rowName],
      acceptance: "与正面是否一眼看出为同一人，左45度轮廓是否自然",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 3,
      pack: "锚点包",
      use: "锁定右45度定妆",
      ratio: "3:4 1536x2048",
      purpose: "锁定民国主角右45度面部结构",
      prompt: "同一位民国青年学生，保持与正面定妆完全一致的骨相、发际线、耳部轮廓和肩颈比例，眼神更警觉，能看出面部不平整的粗糙皮肤和长期吃不饱形成的清瘦感，保持民国杭州、江南雨季、复古胶片的真实电影角色气质。",
      refs: [rows[0].rowName],
      acceptance: "右45度结构、粗糙皮肤与清寒气质是否稳定",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 4,
      pack: "锚点包",
      use: "锁定左侧面定妆",
      ratio: "3:4 1536x2048",
      purpose: "锁定民国主角左侧面轮廓",
      prompt: "同一位民国青年学生，左侧面人物设定图，清晰展示额头、鼻梁、嘴唇、下颌线、耳廓和发型侧面结构，重点表现偏薄的脸部轮廓、细瘦脖颈、肩窄和旧衣领口磨损感，衣服可见补丁边缘或缝补痕迹。",
      refs: [rows[0].rowName, rows[1].rowName],
      acceptance: "侧面轮廓、细瘦体态与旧衣细节是否统一",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 5,
      pack: "锚点包",
      use: "锁定右侧面定妆",
      ratio: "3:4 1536x2048",
      purpose: "锁定民国主角右侧面轮廓",
      prompt: "同一位民国青年学生，右侧面人物设定图，重点展示右侧发型、耳部、鼻梁、下颌线与颈肩比例，与正面和右45度完全一致，人物看起来清瘦偏弱、营养不良感明显，衣服老旧、肩部略松垮，气质压抑克制。",
      refs: [rows[0].rowName, rows[2].rowName],
      acceptance: "右侧面是否稳定，瘦弱比例与旧衣肩线是否连续",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 6,
      pack: "锚点包",
      use: "锁定全身服装定妆",
      ratio: "2:3 1365x2048",
      purpose: "锁定民国主角身材比例与服装全貌",
      prompt: "同一位民国青年学生全身定妆图，站立姿态自然，完整看清深灰或灰褐色旧学生装或长衫、裤装、布鞋，人物身材明显清瘦偏弱，肩窄、四肢细、长期营养不良感明确，但站姿仍带倔强感；服装陈旧、起毛、局部磨损，袖肘、下摆或肩侧有补丁和缝补痕迹，裤脚和鞋子也有贫寒使用痕迹。",
      refs: [rows[0].rowName, rows[1].rowName, rows[2].rowName],
      acceptance: "补丁位置、旧衣材质、布鞋与瘦弱比例是否稳定",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 7,
      pack: "锚点包",
      use: "锁定背面服装定妆",
      ratio: "2:3 1365x2048",
      purpose: "锁定背面发型与服装后视",
      prompt: "同一位民国青年学生背面全身定妆图，清楚看见后脑发型、后领、衣摆、裤装和鞋跟，背影单薄清瘦，肩背略窄，衣服后背与衣摆有旧布料质感和补丁或缝补痕迹，姿态自然，不夸张摆拍。",
      refs: [rows[5].rowName],
      acceptance: "背面单薄体态、旧衣补丁与衣摆是否可用于连续镜头",
      wave: "W0",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 8,
      pack: "状态包",
      use: "锁定学堂接密信并读时状态",
      ratio: "16:9 2048x1152",
      purpose: "服务段2民国主角接过密信、看向11点15分怀表的状态镜头",
      prompt: "民国杭州旧式学堂室内，一名20岁中国青年学生刚接过带血带雨的密信，同时低头看向怀表，神情严肃、紧绷、专注，眼神压着惊惧与责任。人物面部粗糙、清瘦、略显疲态，旧学生装领口和肩部能看出磨损与补丁，环境有木地板、旧窗、阴雨天光和立钟氛围。",
      refs: [rows[0].rowName, rows[2].rowName, schoolScene, watchFront, watchDial, watch1115, letterFold, letterBlood],
      acceptance: "严肃状态是否可信，怀表与密信是否都真正进入镜头",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 9,
      pack: "状态包",
      use: "锁定阁楼含泪崩塌状态",
      ratio: "16:9 2048x1152",
      purpose: "服务段8阁楼读报后的高情绪崩塌状态",
      prompt: "昏暗潮湿的民国木质阁楼里，同一位青年学生浑身湿透，手里攥着报纸，眼眶发红，强忍泪水，表情是压抑崩塌而不是夸张嚎哭，脸上有雨水、粗糙皮肤和疲惫感，衣服更显旧湿沉重，补丁与磨损被雨水压得贴在身上，环境有挂钟、旧木墙和潮湿空气。",
      refs: [rows[0].rowName, rows[1].rowName, atticScene],
      acceptance: "极端情绪下是否仍保持脸型稳定，情绪是否克制真实",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 10,
      pack: "互动包",
      use: "锁定雨巷奔跑持怀表",
      ratio: "16:9 2048x1152",
      purpose: "服务段3民国主角在雨巷奔跑持表的核心动作镜头",
      prompt: "民国杭州雨夜青石板巷，同一位青年学生一边奔跑一边紧握刻有断桥纹样的机械怀表，身形单薄但倔强，衣角和发丝被雨打湿，旧学生装有补丁与磨损，动作前倾，呼吸急促，眼神向前，环境有青石路、水花、灯影和烟雨江南氛围。",
      refs: [rows[5].rowName, rows[7].rowName, alleyScene, watchRepublic],
      acceptance: "奔跑动态是否自然，怀表互动是否清楚，同人性是否稳定",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 11,
      pack: "互动包",
      use: "锁定码头递出密信动作",
      ratio: "16:9 2048x1152",
      purpose: "服务段6主角在码头最后一秒递出密信的动作镜头",
      prompt: "钱塘江旧码头暴雨夜，同一位青年学生在船离港前猛地把密信递给接头人，动作急促、肩颈发力、眼神坚决，湿透的旧学生装贴在单薄身上，能看出补丁、磨损和贫寒质感，环境有货船灯影、麻绳、木板和风雨，强调任务压线完成的力量感。",
      refs: [rows[5].rowName, rows[9].rowName, dockScene, watchRepublic, letterOil, letterWet],
      acceptance: "递信动作是否清楚，姿态是否有力度，服装与道具连续性是否稳定",
      wave: "W3",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 12,
      pack: "关键帧包",
      use: "锁定跌倒护表关键帧",
      ratio: "16:9 2048x1152",
      purpose: "服务段5断桥跌倒后护表起身的关键帧",
      prompt: "民国断桥或湿滑石面附近，同一位青年学生在暴雨中跌倒后立刻撑地起身，一只手护住怀表，另一只手撑住地面，身上有泥水和雨水，单薄身体被湿旧衣服包裹得更显瘦弱，表情痛苦但不放弃，画面有强烈运动感和悲壮感。",
      refs: [rows[9].rowName, bridgeScene, watchRepublic],
      acceptance: "动作是否可读，怀表是否被护住，表情与体态是否可信",
      wave: "W4",
    }),
  );
  rows.push(
    makeRow(asset, {
      index: 13,
      pack: "关键帧包",
      use: "锁定翻窗跃入雨夜",
      ratio: "16:9 2048x1152",
      purpose: "服务段9民国主角翻窗转移的核心关键帧",
      prompt: "民国昏暗阁楼后窗前，同一位青年学生在搜捕逼近时纵身翻窗跃入黑夜暴雨，身体向前扑出，单薄身形、旧衣补丁、被风雨掀起的衣摆都清楚可见，手里紧握怀表，动作要为后续与现代主角跃入赛道的叠影做匹配，画面悲壮、果断、极具记忆点。",
      refs: [rows[5].rowName, rows[8].rowName, atticScene, watchRepublic],
      acceptance: "是否具备叠影匹配价值，动作姿态是否清楚有冲力",
      wave: "W4",
    }),
  );
  registerRows(asset.assetId, {
    republicFront: rows[0],
    republicLeft45: rows[1],
    republicRight45: rows[2],
    republicLeftSide: rows[3],
    republicRightSide: rows[4],
    republicFull: rows[5],
    republicBack: rows[6],
    republicSchool: rows[7],
    republicAttic: rows[8],
    republicRun: rows[9],
    republicDock: rows[10],
    republicFall: rows[11],
    republicJump: rows[12],
  });
  return rows;
}

function keyRules(asset) {
  if (asset.assetId === keyAssetIds.watch) {
    return [
      ["项目", "《时间的梦境》"],
      ["素材主体", "怀表"],
      ["素材级别", "S级核心道具"],
      ["参考文件名", "时间的梦境_怀表AIXTV生图执行清单"],
      ["统一锚定词", "同一枚老旧机械怀表，银白色金属外壳，断桥纹样，白色略微泛黄的珐琅表盘，黑色阿拉伯数字时标，6点位小秒盘，真实电影道具质感"],
      ["剧情一致性", "必须始终是段1擦表、段2读时、段5跌落、段6压线、段10倒影的同一枚怀表，不得在材质、纹样、表盘系统上漂移"],
      ["关键剧情锚点", "段1细雨晨光反光转民国；段2学堂11点15分；段6码头逼近12点；段10月光烟花与城市倒影"],
      ["避免偏移", "不要奢华收藏品感，不要欧式宫廷怀表，不要灵异镜像，不要脱离民国与现代双时空语境的单纯产品摆拍"],
      ["统一负向词", "不要黄金奢华怀表，不要蒸汽朋克，不要智能手表，不要卡通，不要全新无磨损，不要恐怖灵异"],
      ["民国子锚定词", "民国时期正在被频繁使用中的怀表，雨水、手汗、奔跑中的紧张感，接近12点，压迫、危险、生命线"],
      ["现代子锚定词", "同一枚怀表经历百年后被珍视保存，氧化暗沉、边缘磨圆、轻微修护、表盘泛黄但仍精准，温热、克制、传承"],
      ["参考图链接规则", "首行填“无”；其余统一写“待填：<素材名> 的出图链接”；多参考图用分号连接。"],
    ];
  }

  if (asset.assetId === keyAssetIds.letter) {
    return [
      ["项目", "《时间的梦境》"],
      ["素材主体", "密信"],
      ["素材级别", "A级关键功能道具"],
      ["统一锚定词", "民国杭州地下行动密信，小尺寸手写信纸，纸张偏薄、略微泛黄、边缘轻度磨损，适合折叠藏匿，非现代打印纸，非正式公文"],
      ["剧情一致性", "必须始终是段2学堂接信、段5到段6冒雨转移、段6码头压线递出的同一封密信"],
      ["关键剧情锚点", "段2血雨学堂任务版；段6怀表夹层油纸包裹版与码头最后一递"],
      ["避免偏移", "不要普通家书，不要正式公函，不要礼物包装，不要完全无法辨认内容的抽象旧纸"],
      ["风格锚定词", "民国杭州，烟雨江南，地下行动，旧纸张，低饱和青灰棕褐色，复古胶片感，真实电影道具"],
      ["统一负向词", "不要现代信封，不要打印机字体，不要洁白A4纸，不要英文公文，不要奢华火漆信件，不要卡通，不要二次元"],
      ["关键补充", "本次重生成新增夹层油纸包裹版，专门服务怀表夹层与码头压线镜头"],
      ["参考图链接规则", "首行填“无”；其余统一写“待填：<素材名> 的出图链接”；多参考图用分号连接。"],
    ];
  }

  if (asset.assetId === keyAssetIds.modern) {
    return [
      ["项目", "《时间的梦境》"],
      ["素材主体", "现代主角"],
      ["素材级别", "S级人物角色"],
      ["统一角色锚定词", "20岁左右中国男大学生，清爽短发，健康但不过分强壮，五官稳定，眼神专注，穿简洁利落的现代运动服，整体真实、克制、电影感"],
      ["剧情一致性", "必须始终是段1擦表、段2接到15分钟任务、段3穿城起跑、段6看倒计时、段7冲绿色通道、段9跃入赛道、段10托表回望的同一人"],
      ["关键剧情锚点", "毛毛细雨广场时钟、15分钟救场、钱江新城奔跑、大莲花倒计时、绿色通道、赛道起跑、结尾城市夜景回望"],
      ["避免偏移", "不要职业明星脸，不要夸张体育广告，不要过度兴奋夺冠表演，不要脱离杭州城市空间的棚拍人物图"],
      ["统一风格锚定词", "现代杭州，钱江新城与大莲花气质，蓝金晨光，玻璃幕墙，赛博国潮但写实，连续叙事短片人物设定图与剧情帧"],
      ["统一负向词", "不要欧美脸，不要卡通，不要二次元，不要夸张肌肉，不要品牌大logo，不要人物漂移，不要廉价体育广告感"],
      ["统一口径", "接到任务的倒计时统一为15分钟，不再使用20分钟口径"],
      ["参考图链接规则", "首行填“无”；其余统一写“待填：<素材名> 的出图链接”；多参考图用分号连接。"],
    ];
  }

  return [
    ["项目", "《时间的梦境》"],
    ["素材主体", "民国主角"],
    ["素材级别", "S级人物角色"],
    ["统一人物锚定词", "20岁左右中国青年学生，身形清瘦偏弱，长期营养不良感，肩窄，锁骨略明显，手腕细，脸颊微凹，皮肤粗糙，短发略乱，穿深灰或灰褐色旧学生装，袖肘、下摆或肩侧有补丁和缝补痕迹，家境清寒但眼神坚毅"],
    ["剧情一致性", "必须始终是段1学堂攥表、段2接信读时、段3雨巷奔跑、段5跌倒护表、段6码头递信、段8阁楼崩塌、段9跳窗转移的同一位青年学生"],
    ["关键剧情锚点", "细雨学堂、11点15分、青石板雨巷、断桥大雨、旧码头暴雨、阁楼报纸悲剧、暴雨跳窗"],
    ["避免偏移", "不要古装侠客，不要成熟特工，不要富家少爷，不要白净偶像脸，不要夸张哭戏和戏剧化舞台表演"],
    ["统一风格锚定词", "民国杭州，烟雨江南，青石板路，木质阁楼，旧式学堂，水墨质感，复古胶片颗粒，低饱和青灰与棕褐色，压抑诗意，电影质感"],
    ["统一负向词", "不要古装武侠，不要偶像写真，不要现代发型，不要卡通，不要白净细腻皮肤，不要健康壮实身材，不要富家少爷气质"],
    ["重生成重点", "本次把持表、持信、递信、跳窗等关键行改为显式跨表依赖，便于总控排序执行"],
    ["参考图链接规则", "首行填“无”；其余统一写“待填：<素材名> 的出图链接”；多参考图用分号连接。"],
  ];
}

function keyChecklist(asset, rows) {
  const common = [
    ["一致性", `${asset.assetName}在整张执行表里是否仍是一致对象`],
    ["剧情一致性", "每一行是否都能明确对应到剧本/分镜中的具体段落，而不是泛化角色海报或道具摆拍"],
    ["图生图链路", "除首行外是否都明确写出参考图链接来源"],
    ["跨表依赖", "跨表依赖是否都指向明确素材名，而不是模糊描述"],
    ["关键风险", asset.acceptance],
    ["行数", `本表共 ${rows.length} 行，是否无明显重复且顺序可直接执行`],
  ];
  if (asset.assetId === keyAssetIds.watch) {
    return [
      ["怀表唯一性", "断桥纹样、表冠、链条、表盘是否始终属于同一只怀表"],
      ["现代旧化", "现代版旧化、修护、精准三者是否同时成立"],
      ["民国生命线感", "民国读时、护表、逼近12点是否具备生命线压迫感"],
      ...common,
    ];
  }
  if (asset.assetId === keyAssetIds.letter) {
    return [
      ["同一封密信", "纸张、折痕、油纸包裹、血迹和晕墨是否都仍属于同一封密信"],
      ["剧情功能性", "是否一眼看出它是地下行动情报，而不是普通书信"],
      ...common,
    ];
  }
  if (asset.assetId === keyAssetIds.modern) {
    return [
      ["人物稳定", "五官、发型、体态与运动服是否始终稳定"],
      ["任务口径", "接电话、大屏、闸口相关镜头是否统一为15分钟救场语境"],
      ["与怀表兼容性", "擦表、开表、托表镜头里人物与怀表比例是否自然"],
      ...common,
    ];
  }
  return [
    ["人物稳定", "五官、发型、粗糙皮肤、瘦弱体态和旧衣补丁是否始终稳定"],
    ["清寒感", "是否明确看出营养不良、粗糙皮肤、旧衣补丁和家境清寒"],
    ["道具兼容性", "怀表、密信是否真正进入关键镜头且比例合理"],
    ...common,
  ];
}

function crossDependencyRows(rows) {
  return rows
    .filter((row) => row.refs.length)
    .map((row) => [
      row.rowName,
      row.refs.join("；"),
      row.wave,
      "硬依赖",
      "是",
      "生成后需回填链接",
    ]);
}

function buildSpecWorkbook(spec, options = { preview: false, includeCrossSheet: false }) {
  const workbook = Workbook.create();
  const executionSheet = workbook.worksheets.add("执行清单");
  const rulesSheet = workbook.worksheets.add("统一规则");
  const qaSheet = workbook.worksheets.add("批次与验收");
  const packOrder = Array.from(new Set(spec.rows.map((row) => row.pack))).join(" -> ");

  styleTitle(executionSheet, "A1", `《时间的梦境》${spec.family} AIXTV 生图执行清单`, "A1:G1");
  const metaRows = [
    ["项目", "《时间的梦境》"],
    ["资产ID", spec.assetId],
    ["素材主体", spec.assetName],
    ["素材级别", `${spec.level.toUpperCase()}级`],
    ["关联视频段", spec.segments.join(",")],
    ["推荐生产顺序", packOrder],
    ["素材行数", `${spec.rows.length} 行`],
  ];
  executionSheet.getRange("A2:B8").values = metaRows;
  stylePairBlock(executionSheet, "A2:A8", "B2:B8");
  setGrid(executionSheet, [sectionHeaders, ...spec.rows.map(toSheetRow)], "A9");
  styleExecutionGrid(executionSheet, 9, spec.rows.length + 9 - 1);

  const ruleRows = spec.ruleRows;
  styleTitle(rulesSheet, "A1", "统一规则", "A1:B1");
  setGrid(rulesSheet, [["类别", "内容"], ...ruleRows], "A3");
  styleTwoColumnGrid(rulesSheet, 3, ruleRows.length + 3, 160, 780);

  styleTitle(qaSheet, "A1", "批次与验收", "A1:C1");
  setGrid(qaSheet, [["批次", "包含素材", "说明"], ...spec.batchRows], "A3");
  styleThreeColumnGrid(qaSheet, 3, spec.batchRows.length + 3, [120, 520, 260]);
  qaSheet.getRange("A9:B9").values = [["验收类别", "验收问题"]];
  qaSheet.getRange("A9:B9").format = tableHeaderFormat("accent5");
  setGrid(qaSheet, spec.checklistRows, "A10");
  qaSheet.getRange(`A10:B${9 + spec.checklistRows.length}`).format = dataGridFormat();
  qaSheet.getRange("A:A").format.columnWidthPx = 160;
  qaSheet.getRange("B:B").format.columnWidthPx = 700;
  qaSheet.getRange("C:C").format.columnWidthPx = 260;
  qaSheet.getRange("A:C").format.autofitRows();
  qaSheet.freezePanes.freezeRows(3);

  if (options.includeCrossSheet) {
    const crossSheet = workbook.worksheets.add("跨表依赖");
    styleTitle(crossSheet, "A1", "跨表依赖", "A1:F1");
    const crossRows = crossDependencyRows(spec.rows);
    setGrid(
      crossSheet,
      [["本表素材名", "上游素材名", "所属波次", "依赖类型", "是否先生成", "回填要求"], ...crossRows],
      "A3",
    );
    crossSheet.getRange("A3:F3").format = tableHeaderFormat("accent4");
    crossSheet.getRange(`A4:F${3 + crossRows.length}`).format = dataGridFormat();
    crossSheet.getRange("A:A").format.columnWidthPx = 260;
    crossSheet.getRange("B:B").format.columnWidthPx = 420;
    crossSheet.getRange("C:F").format.columnWidthPx = 130;
    crossSheet.getRange("A:F").format.autofitRows();
    crossSheet.freezePanes.freezeRows(3);
  }

  return workbook;
}

function toSheetRow(row) {
  return [row.rowName, row.ratio, row.purpose, row.prompt, row.refText, row.acceptance, row.status];
}

function setGrid(sheet, rows, startCell) {
  const range = sheet.getRange(startCell).getResizedRange(rows.length - 1, rows[0].length - 1);
  range.values = rows;
  return range;
}

function styleTitle(sheet, cell, text, mergedRange) {
  sheet.getRange(mergedRange).merge();
  sheet.getRange(cell).values = [[text]];
  sheet.getRange(mergedRange).format = {
    fill: { type: "solid", color: { type: "theme", value: "accent1", transform: { darken: 10 } } },
    font: { name: "Calibri", size: 14, bold: true, color: "#FFFFFF" },
    horizontalAlignment: "left",
    verticalAlignment: "center",
  };
  sheet.getRange("1:1").format.rowHeightPx = 30;
}

function tableHeaderFormat(themeValue) {
  return {
    fill: { type: "solid", color: { type: "theme", value: themeValue, transform: { darken: 10 } } },
    font: { name: "Calibri", size: 11, bold: true, color: "#FFFFFF" },
    horizontalAlignment: "center",
    verticalAlignment: "center",
    wrapText: true,
  };
}

function dataGridFormat() {
  return {
    borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
    wrapText: true,
    verticalAlignment: "top",
    font: { name: "Calibri", size: 10, color: "tx1" },
  };
}

function stylePairBlock(sheet, leftRange, rightRange) {
  sheet.getRange(leftRange).format = {
    fill: "lt2",
    font: { bold: true, color: "tx1" },
    borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
  };
  sheet.getRange(rightRange).format = {
    wrapText: true,
    borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
  };
  sheet.getRange("A:A").format.columnWidthPx = 160;
  sheet.getRange("B:B").format.columnWidthPx = 760;
}

function styleExecutionGrid(sheet, headerRow, lastRow) {
  sheet.getRange(`A${headerRow}:G${headerRow}`).format = tableHeaderFormat("accent2");
  sheet.getRange(`A${headerRow + 1}:G${lastRow}`).format = dataGridFormat();
  sheet.getRange(`G${headerRow + 1}:G${lastRow}`).format = {
    ...dataGridFormat(),
    fill: { type: "solid", color: "#FFF4CC" },
    font: { name: "Calibri", size: 10, bold: true, color: "#7A5C00" },
    horizontalAlignment: "center",
    verticalAlignment: "center",
  };
  sheet.getRange("A:A").format.columnWidthPx = 280;
  sheet.getRange("B:B").format.columnWidthPx = 130;
  sheet.getRange("C:C").format.columnWidthPx = 170;
  sheet.getRange("D:D").format.columnWidthPx = 620;
  sheet.getRange("E:E").format.columnWidthPx = 360;
  sheet.getRange("F:F").format.columnWidthPx = 240;
  sheet.getRange("G:G").format.columnWidthPx = 90;
  sheet.getRange("A:G").format.autofitRows();
  sheet.freezePanes.freezeRows(headerRow);
}

function styleTwoColumnGrid(sheet, headerRow, lastRow, col1, col2) {
  sheet.getRange(`A${headerRow}:B${headerRow}`).format = tableHeaderFormat("accent3");
  sheet.getRange(`A${headerRow + 1}:B${lastRow}`).format = dataGridFormat();
  sheet.getRange("A:A").format.columnWidthPx = col1;
  sheet.getRange("B:B").format.columnWidthPx = col2;
  sheet.getRange("A:B").format.autofitRows();
  sheet.freezePanes.freezeRows(headerRow);
}

function styleThreeColumnGrid(sheet, headerRow, lastRow, widths) {
  sheet.getRange(`A${headerRow}:C${headerRow}`).format = tableHeaderFormat("accent4");
  sheet.getRange(`A${headerRow + 1}:C${lastRow}`).format = dataGridFormat();
  sheet.getRange("A:A").format.columnWidthPx = widths[0];
  sheet.getRange("B:B").format.columnWidthPx = widths[1];
  sheet.getRange("C:C").format.columnWidthPx = widths[2];
  sheet.getRange("A:C").format.autofitRows();
  sheet.freezePanes.freezeRows(headerRow);
}

function makeGenericSpec(asset) {
  const rows = genericRows(asset);
  registerRows(asset.assetId, {
    sceneAnchor: rows[0],
    sceneState: rows[1],
    sceneInteraction: rows[2],
    nodeAnchor: rows[0],
    nodeState: rows[1],
    nodeInteraction: rows[2],
  });
  return {
    ...asset,
    rows,
    ruleRows: genericRules(asset),
    checklistRows: genericChecklist(asset, rows),
    batchRows: genericBatches(rows),
  };
}

function rowWaveSortValue(wave) {
  return ["W0", "W1", "W2", "W3", "W4"].indexOf(wave);
}

function buildMasterWorkbook(assetSpecs, globalRows) {
  const workbook = Workbook.create();
  const controlSheet = workbook.worksheets.add("资产总控");
  const topoSheet = workbook.worksheets.add("依赖拓扑");
  const batchSheet = workbook.worksheets.add("批次总览");
  const ruleSheet = workbook.worksheets.add("命名与链接规则");
  const crossSheet = workbook.worksheets.add("跨表引用索引");

  styleTitle(controlSheet, "A1", "《时间的梦境》全素材生图总控", "A1:N1");
  const controlRows = globalRows.map((row, index) => {
    const spec = specs.get(row.assetId);
    const upstreamAssetIds = Array.from(new Set(row.refs.map((ref) => ref.assetId))).join("；") || "无";
    const upstreamRowNames = row.refs.map((ref) => ref.rowName).join("；") || "无";
    return [
      index + 1,
      row.wave,
      row.assetId,
      row.assetName,
      spec.category,
      path.basename(spec.outputPath),
      row.rowName,
      spec.assetId in keyExportTargets ? "是" : "否",
      upstreamAssetIds,
      upstreamRowNames,
      row.refs.length ? "硬依赖" : "首行或独立底板",
      row.purpose,
      "待生成",
      spec.outputPath,
    ];
  });
  setGrid(
    controlSheet,
    [[
      "全局顺序号",
      "所属波次",
      "资产ID",
      "资产名",
      "资产类别",
      "执行表文件名",
      "执行表内素材名",
      "是否重生成",
      "上游资产ID",
      "上游素材名",
      "依赖说明",
      "用途",
      "状态",
      "输出路径",
    ], ...controlRows],
    "A3",
  );
  controlSheet.getRange("A3:N3").format = tableHeaderFormat("accent2");
  controlSheet.getRange(`A4:N${3 + controlRows.length}`).format = dataGridFormat();
  [70, 90, 170, 180, 110, 220, 260, 90, 160, 320, 160, 240, 90, 340].forEach((width, index) => {
    const col = String.fromCharCode(65 + index);
    controlSheet.getRange(`${col}:${col}`).format.columnWidthPx = width;
  });
  controlSheet.getRange("A:N").format.autofitRows();
  controlSheet.freezePanes.freezeRows(3);

  styleTitle(topoSheet, "A1", "依赖拓扑", "A1:F1");
  const topoRows = globalRows.map((row) => [
    row.rowName,
    row.wave,
    row.assetId,
    row.assetName,
    row.refs.map((ref) => ref.rowName).join("；") || "无",
    row.refs.length,
  ]);
  setGrid(
    topoSheet,
    [["素材名", "所属波次", "资产ID", "资产名", "直接依赖素材", "直接依赖数"], ...topoRows],
    "A3",
  );
  topoSheet.getRange("A3:F3").format = tableHeaderFormat("accent3");
  topoSheet.getRange(`A4:F${3 + topoRows.length}`).format = dataGridFormat();
  [280, 90, 170, 170, 460, 100].forEach((width, index) => {
    const col = String.fromCharCode(65 + index);
    topoSheet.getRange(`${col}:${col}`).format.columnWidthPx = width;
  });
  topoSheet.getRange("A:F").format.autofitRows();
  topoSheet.freezePanes.freezeRows(3);

  styleTitle(batchSheet, "A1", "批次总览", "A1:C1");
  const grouped = new Map();
  globalRows.forEach((row) => {
    if (!grouped.has(row.wave)) grouped.set(row.wave, []);
    grouped.get(row.wave).push(row.rowName);
  });
  const batchRows = Array.from(grouped.entries())
    .sort((a, b) => rowWaveSortValue(a[0]) - rowWaveSortValue(b[0]))
    .map(([wave, names]) => [wave, names.length, names.join("；")]);
  setGrid(batchSheet, [["波次", "素材行数", "包含素材名"], ...batchRows], "A3");
  batchSheet.getRange("A3:C3").format = tableHeaderFormat("accent4");
  batchSheet.getRange(`A4:C${3 + batchRows.length}`).format = dataGridFormat();
  batchSheet.getRange("A:A").format.columnWidthPx = 100;
  batchSheet.getRange("B:B").format.columnWidthPx = 100;
  batchSheet.getRange("C:C").format.columnWidthPx = 740;
  batchSheet.getRange("A:C").format.autofitRows();
  batchSheet.freezePanes.freezeRows(3);

  styleTitle(ruleSheet, "A1", "命名与链接规则", "A1:B1");
  const ruleRows = [
    ["素材名格式", "序号+等级-对象-包类型字母-用途"],
    ["包类型字母", "A=锚点包；S=状态包；I=互动包；M=氛围包；F=关键帧包；C=场景包；N=节点包"],
    ["参考图链接规则", "首行填“无”；其余使用“待填：<素材名> 的出图链接”；多参考图用分号连接。"],
    ["总控排序原则", "凡是要作为别的素材参考图链接的资产，必须先生成；关键帧永远排在其上游人物/道具/场景之后。"],
    ["怀表参考文件名", "时间的梦境_怀表AIXTV生图执行清单"],
    ["重生成重点", "怀表 / 密信 / 民国主角 / 现代主角四个关键表已按新的依赖逻辑重生成。"],
  ];
  setGrid(ruleSheet, [["类别", "内容"], ...ruleRows], "A3");
  styleTwoColumnGrid(ruleSheet, 3, ruleRows.length + 3, 180, 780);

  styleTitle(crossSheet, "A1", "跨表引用索引", "A1:E1");
  const crossRows = globalRows
    .filter((row) => row.refs.length)
    .map((row) => [
      row.rowName,
      row.assetId,
      row.refs.map((ref) => `${ref.assetId}:${ref.rowName}`).join("；"),
      row.wave,
      row.purpose,
    ]);
  setGrid(crossSheet, [["本表素材名", "所属资产ID", "上游素材", "所属波次", "用途"], ...crossRows], "A3");
  crossSheet.getRange("A3:E3").format = tableHeaderFormat("accent5");
  crossSheet.getRange(`A4:E${3 + crossRows.length}`).format = dataGridFormat();
  [260, 170, 460, 90, 260].forEach((width, index) => {
    const col = String.fromCharCode(65 + index);
    crossSheet.getRange(`${col}:${col}`).format.columnWidthPx = width;
  });
  crossSheet.getRange("A:E").format.autofitRows();
  crossSheet.freezePanes.freezeRows(3);

  return workbook;
}

function resolveRefRows(rows) {
  return rows.map((row) => ({
    ...row,
    refs: row.refs.map((refName) => {
      for (const spec of specs.values()) {
        const found = spec.rows.find((candidate) => candidate.rowName === refName);
        if (found) {
          return { assetId: found.assetId, rowName: found.rowName };
        }
      }
      throw new Error(`Unresolved reference row: ${refName}`);
    }),
  }));
}

function topologicalOrder(resolvedRows) {
  const graph = new Map();
  const indegree = new Map();
  const rowMap = new Map();
  resolvedRows.forEach((row) => {
    rowMap.set(row.rowName, row);
    indegree.set(row.rowName, row.refs.length);
    graph.set(row.rowName, []);
  });
  resolvedRows.forEach((row) => {
    row.refs.forEach((ref) => {
      graph.get(ref.rowName).push(row.rowName);
    });
  });

  const queue = Array.from(indegree.entries())
    .filter(([, degree]) => degree === 0)
    .map(([name]) => rowMap.get(name))
    .sort((a, b) => {
      const waveDiff = rowWaveSortValue(a.wave) - rowWaveSortValue(b.wave);
      if (waveDiff !== 0) return waveDiff;
      return a.rowName.localeCompare(b.rowName, "zh-Hans-CN");
    });

  const ordered = [];
  while (queue.length) {
    queue.sort((a, b) => {
      const waveDiff = rowWaveSortValue(a.wave) - rowWaveSortValue(b.wave);
      if (waveDiff !== 0) return waveDiff;
      return a.rowName.localeCompare(b.rowName, "zh-Hans-CN");
    });
    const current = queue.shift();
    ordered.push(current);
    for (const nextName of graph.get(current.rowName)) {
      indegree.set(nextName, indegree.get(nextName) - 1);
      if (indegree.get(nextName) === 0) {
        queue.push(rowMap.get(nextName));
      }
    }
  }

  if (ordered.length !== resolvedRows.length) {
    throw new Error("Dependency graph contains a cycle.");
  }
  return ordered;
}

function buildIndexMarkdown(assetSpecs, masterPath) {
  const lines = [
    "# 《时间的梦境》素材生图 Excel 索引",
    "",
    `- 总控文件：\`${masterPath}\``,
    "- 四个关键重生成文件：",
  ];
  [keyAssetIds.watch, keyAssetIds.letter, keyAssetIds.republic, keyAssetIds.modern].forEach((assetId) => {
    const spec = assetSpecs.get(assetId);
    lines.push(`  - \`${spec.outputPath}\``);
  });
  lines.push("- 其余资产分表：");
  Array.from(assetSpecs.values())
    .filter((spec) => !keyExportTargets[spec.assetId])
    .sort((a, b) => a.assetId.localeCompare(b.assetId))
    .forEach((spec) => {
      lines.push(`  - \`${spec.outputPath}\``);
    });
  return `${lines.join("\n")}\n`;
}

async function exportWorkbook(workbook, xlsxPath, previewPath = "") {
  await fs.mkdir(path.dirname(xlsxPath), { recursive: true });
  if (previewPath) {
    const preview = await workbook.render({ sheetName: "执行清单", range: "A1:G20", scale: 1.2, format: "png" });
    await fs.mkdir(path.dirname(previewPath), { recursive: true });
    await fs.writeFile(previewPath, Buffer.from(await preview.arrayBuffer()));
  }
  const output = await SpreadsheetFile.exportXlsx(workbook);
  await output.save(xlsxPath);
  if (path.basename(xlsxPath) !== "时间的梦境_全素材生图总控.xlsx") {
    colorizeReferenceLinks(xlsxPath);
  }
}

async function exportMasterWorkbook(workbook, xlsxPath, previewPath) {
  await fs.mkdir(path.dirname(xlsxPath), { recursive: true });
  const preview = await workbook.render({ sheetName: "资产总控", range: "A1:N24", scale: 1.1, format: "png" });
  await fs.writeFile(previewPath, Buffer.from(await preview.arrayBuffer()));
  const output = await SpreadsheetFile.exportXlsx(workbook);
  await output.save(xlsxPath);
}

async function removeGeneratedFiles(dir) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    await Promise.all(entries.map(async (entry) => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await removeGeneratedFiles(fullPath);
        const remain = await fs.readdir(fullPath);
        if (!remain.length) {
          await fs.rmdir(fullPath);
        }
        return;
      }
      if (entry.isFile() && fullPath.endsWith(".xlsx")) {
        await fs.unlink(fullPath);
      }
    }));
  } catch (error) {
    if (error && error.code === "ENOENT") return;
    throw error;
  }
}

function colorizeReferenceLinks(xlsxPath) {
  execFileSync(bundledPython, [colorizeScriptPath, xlsxPath], {
    cwd: path.dirname(colorizeScriptPath),
    stdio: "pipe",
  });
}

async function main() {
  await fs.mkdir(outputRoot, { recursive: true });
  await fs.mkdir(individualDir, { recursive: true });
  await removeGeneratedFiles(individualDir);

  const markdown = await fs.readFile(storyMasterPath, "utf8");
  const assets = parseAssetTable(markdown).map(baseAssetSpec);

  const watchAsset = assets.find((asset) => asset.assetId === keyAssetIds.watch);
  const letterAsset = assets.find((asset) => asset.assetId === keyAssetIds.letter);
  const modernAsset = assets.find((asset) => asset.assetId === keyAssetIds.modern);
  const republicAsset = assets.find((asset) => asset.assetId === keyAssetIds.republic);

  specs.set(watchAsset.assetId, {
    ...watchAsset,
    rows: enrichKeyRows(watchAsset.assetId, buildWatchRows(watchAsset)),
  });
  specs.get(watchAsset.assetId).ruleRows = keyRules(watchAsset);
  specs.get(watchAsset.assetId).checklistRows = keyChecklist(watchAsset, specs.get(watchAsset.assetId).rows);
  specs.get(watchAsset.assetId).batchRows = genericBatches(specs.get(watchAsset.assetId).rows);

  specs.set(letterAsset.assetId, {
    ...letterAsset,
    rows: enrichKeyRows(letterAsset.assetId, buildLetterRows(letterAsset)),
  });
  specs.get(letterAsset.assetId).ruleRows = keyRules(letterAsset);
  specs.get(letterAsset.assetId).checklistRows = keyChecklist(letterAsset, specs.get(letterAsset.assetId).rows);
  specs.get(letterAsset.assetId).batchRows = genericBatches(specs.get(letterAsset.assetId).rows);

  assets
    .filter((asset) => !Object.values(keyAssetIds).includes(asset.assetId))
    .forEach((asset) => {
      specs.set(asset.assetId, makeGenericSpec(asset));
    });

  specs.set(modernAsset.assetId, {
    ...modernAsset,
    rows: enrichKeyRows(modernAsset.assetId, buildModernRows(modernAsset)),
  });
  specs.get(modernAsset.assetId).ruleRows = keyRules(modernAsset);
  specs.get(modernAsset.assetId).checklistRows = keyChecklist(modernAsset, specs.get(modernAsset.assetId).rows);
  specs.get(modernAsset.assetId).batchRows = genericBatches(specs.get(modernAsset.assetId).rows);

  specs.set(republicAsset.assetId, {
    ...republicAsset,
    rows: enrichKeyRows(republicAsset.assetId, buildRepublicRows(republicAsset)),
  });
  specs.get(republicAsset.assetId).ruleRows = keyRules(republicAsset);
  specs.get(republicAsset.assetId).checklistRows = keyChecklist(republicAsset, specs.get(republicAsset.assetId).rows);
  specs.get(republicAsset.assetId).batchRows = genericBatches(specs.get(republicAsset.assetId).rows);

  for (const spec of specs.values()) {
    spec.rows = resolveRefRows(spec.rows);
  }

  const allResolvedRows = Array.from(specs.values()).flatMap((spec) => spec.rows);
  const globalOrder = topologicalOrder(allResolvedRows);

  const masterWorkbook = buildMasterWorkbook(specs, globalOrder);
  const masterPath = path.join(outputRoot, "时间的梦境_全素材生图总控.xlsx");
  const masterPreviewPath = path.join(outputRoot, "时间的梦境_全素材生图总控_预览.png");
  await exportMasterWorkbook(masterWorkbook, masterPath, masterPreviewPath);

  for (const spec of specs.values()) {
    const isKey = Boolean(keyExportTargets[spec.assetId]);
    const workbook = buildSpecWorkbook(spec, { includeCrossSheet: isKey });
    if (isKey) {
      const target = keyExportTargets[spec.assetId];
      const primaryOutputPath = target ? path.join(target.exportDir, target.exportFileName) : spec.outputPath;
      const primaryPreviewPath = target ? path.join(target.exportDir, target.previewName) : "";
      await exportWorkbook(workbook, primaryOutputPath, primaryPreviewPath);
      if (target?.legacyExportDir) {
        await exportWorkbook(
          workbook,
          path.join(target.legacyExportDir, target.exportFileName),
          path.join(target.legacyExportDir, target.previewName),
        );
      }
      spec.outputPath = primaryOutputPath;
    } else {
      await exportWorkbook(workbook, spec.outputPath);
    }
  }

  const readmePath = path.join(outputRoot, "README.md");
  await fs.writeFile(readmePath, buildIndexMarkdown(specs, masterPath), "utf8");

  const inspect = await masterWorkbook.inspect({
    kind: "table",
    range: "资产总控!A1:N20",
    include: "values",
    tableMaxRows: 20,
    tableMaxCols: 14,
  });
  const errors = await masterWorkbook.inspect({
    kind: "match",
    searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
    options: { useRegex: true, maxResults: 100 },
    summary: "master workbook error scan",
  });

  console.log(
    JSON.stringify(
      {
        masterPath,
        masterPreviewPath,
        readmePath,
        assetWorkbookCount: specs.size,
        keyOutputs: Object.fromEntries(
          Object.entries(keyExportTargets).map(([assetId, target]) => [
            assetId,
            path.join(target.exportDir, target.exportFileName),
          ]),
        ),
        inspect: inspect.ndjson,
        errors: errors.ndjson,
      },
      null,
      2,
    ),
  );
}

await main();
