import fs from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputRoot = path.resolve("outputs/all_video_exec");
const segmentsDir = path.join(outputRoot, "segments");
const bundledPython = process.env.CODEX_BUNDLED_PYTHON
  || "/Users/xuyiran/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3";
const colorizeScriptPath = path.resolve("outputs/all_video_exec/colorize_video_links.py");

const sourceFiles = {
  script: path.resolve("outputs/story_master/A-script-20260613-001-v1_时间的梦境_剧本母表.md"),
  shot: path.resolve("outputs/story_master/A-shot-20260613-001-v1_时间的梦境_分镜母表.md"),
  rule: path.resolve("outputs/story_master/A-rule-20260613-001-v1_时间的梦境_分镜提示词生成规则.md"),
  assetMaster: path.resolve("outputs/all_asset_exec/时间的梦境_全素材生图总控.xlsx"),
};

const headers = [
  "镜头名",
  "所属段落",
  "时间切片",
  "镜头功能",
  "详细视频提示词",
  "需要链接的图片",
  "链接图片回填",
  "验收重点",
  "状态",
];

const assetRows = {
  sceneClockWide: "01b-巨型绿植时钟航拍-A-锁定主视觉空间关系",
  sceneClockWeather: "02b-巨型绿植时钟航拍-S-锁定天气与光线版本",
  sceneClockInteraction: "03b-巨型绿植时钟航拍-I-锁定人物可入镜叙事机位",
  sceneGroundClock: "03b-现代广场地面时钟指针近景-I-锁定人物可入镜叙事机位",
  sceneSchool: "03b-民国学堂走廊细雨-I-锁定人物可入镜叙事机位",
  sceneSchoolWeather: "02b-民国学堂走廊细雨-S-锁定天气与光线版本",
  sceneCityRun: "03b-钱江新城细雨奔跑-I-锁定人物可入镜叙事机位",
  sceneAlley: "03b-民国雨巷中到急雨-I-锁定人物可入镜叙事机位",
  sceneBridgeAR: "03b-过街天桥 AR 导航-I-锁定人物可入镜叙事机位",
  sceneArchway: "03b-旧牌坊与断桥远轮廓-I-锁定人物可入镜叙事机位",
  sceneBrokenBridge: "03b-断桥湿滑大雨-I-锁定人物可入镜叙事机位",
  sceneRiverside: "03b-江边栈道雨渐弱-I-锁定人物可入镜叙事机位",
  sceneDock: "03b-钱塘江旧码头暴雨-I-锁定人物可入镜叙事机位",
  sceneStadiumOuter: "03b-大莲花外广场雨停-I-锁定人物可入镜叙事机位",
  sceneStadiumEntrance: "03b-大莲花入口公共时刻-I-锁定人物可入镜叙事机位",
  sceneStadiumInner: "03b-大莲花内通道雨停-I-锁定人物可入镜叙事机位",
  sceneAttic: "03b-民国阁楼暴雨-I-锁定人物可入镜叙事机位",
  sceneTrack: "03b-现代正式赛道转晴-I-锁定人物可入镜叙事机位",
  sceneNightlife: "03b-杭州夜生活转晴-I-锁定人物可入镜叙事机位",
  sceneBench: "03b-休息区长椅与怀表静置-I-锁定人物可入镜叙事机位",
  crowdPeople: "03c-城市普通人群像-I-锁定人物可入镜叙事机位",

  modernWipeWatch: "06s-现代主角-S-锁定广场擦表建立镜头",
  modernPhone: "07s-现代主角-S-锁定接电话抬眼状态",
  modernBigScreen: "08s-现代主角-S-锁定抬头看检录大屏",
  modernHoldWatch: "09s-现代主角-I-锁定手持怀表近景",
  modernRun: "10s-现代主角-I-锁定城市奔跑侧面",
  modernGate: "11s-现代主角-I-锁定冲向闸口动作",
  modernTrack: "12s-现代主角-F-锁定跃入赛道瞬间",
  modernFinal: "13s-现代主角-F-锁定结尾托表回望城市",

  republicSchool: "08s-民国主角-S-锁定学堂接密信并读时状态",
  republicAttic: "09s-民国主角-S-锁定阁楼含泪崩塌状态",
  republicRun: "10s-民国主角-I-锁定雨巷奔跑持怀表",
  republicDock: "11s-民国主角-I-锁定码头递出密信动作",
  republicFall: "12s-民国主角-F-锁定跌倒护表关键帧",
  republicJump: "13s-民国主角-F-锁定翻窗跃入雨夜",

  watchMirror: "04s-怀表-M-锁定镜面反光转场版",
  watch1115: "05s-怀表-S-锁定学堂11点15分读时版",
  watchRepublic: "07s-怀表-I-锁定民国线手持互动",
  watchModern: "08s-怀表-I-锁定现代线手持互动",
  watchRain: "09s-怀表-M-锁定民国雨夜情绪强化版",
  watchCity: "10s-怀表-M-锁定结尾城市倒影基准",
  watchMidnight: "11s-怀表-F-锁定逼近12点关键帧",
  watchFinal: "12s-怀表-F-锁定最终升华镜头",

  letterHand: "06a-密信-I-锁定学堂接信手持状态",
  letterDock: "07a-密信-F-锁定码头递信压线关键帧",
  letterOil: "03a-密信-S-锁定夹层油纸包裹版",
  letterBlood: "04a-密信-S-锁定血雨学堂任务版",
  letterWet: "05a-密信-S-锁定雨夜潮湿晕墨版",

  nodePhone: "03a-手机来电与蓝牙耳机-I-锁定镜头内功能读法",
  nodeClock: "03a-立钟-I-锁定镜头内功能读法",
  nodeShoes: "03a-草鞋踏水洼-I-锁定镜头内功能读法",
  nodeSpy: "03a-街角特务与礼帽-I-锁定镜头内功能读法",
  nodeScreen: "03a-检录大屏-I-锁定镜头内功能读法",
  nodeGate: "03a-检录闸机绿灯-I-锁定镜头内功能读法",
  nodePass: "03a-绿色通道与通行证-I-锁定镜头内功能读法",
  nodeShip: "03a-货船离港-I-锁定镜头内功能读法",
  nodeCompanion: "03a-前线同伴-I-锁定镜头内功能读法",
  propPaper: "04a-报纸悲剧-F-锁定高压剧情瞬间",

  frameFall: "03s-跌倒抓回怀表关键帧-F-锁定图生视频最终送模版",
  frameMirror: "03s-怀表镜面时空转场关键帧-F-锁定图生视频最终送模版",
  frameMidnight: "03s-怀表开盖逼近12点关键帧-F-锁定图生视频最终送模版",
  frameReflection: "03s-怀表映民国青年关键帧-F-锁定图生视频最终送模版",
  frameDust: "03s-水珠转微尘关键帧-F-锁定图生视频最终送模版",
  frameJumpBlend: "03s-跳窗叠化关键帧-F-锁定图生视频最终送模版",
  frameDrone: "03s-无人机夜空编队关键帧-F-锁定图生视频最终送模版",
  frameModernLook: "03s-现代托表回望城市关键帧-F-锁定图生视频最终送模版",
  frameFishChase: "03s-鱼档白光追捕关键帧-F-锁定图生视频最终送模版",
};

const segmentData = [
  {
    id: "01",
    title: "时空的缝隙",
    level: "A",
    timeOwnership: "现代 -> 民国引出",
    function: "建立巨型时钟、怀表和双时空第一道缝隙",
    weather: "现代毛毛细雨；民国学堂外毛毛细雨",
    subject: "现代杭州广场巨型绿植时钟、现代主角、灰色麂皮布、断桥纹机械怀表、民国主角的手、旧式学堂立钟",
    scene: "现代杭州城市广场与玻璃幕墙前；民国杭州旧式学堂走廊与破旧木窗边",
    lighting: "现代清晨自然光、毛毛细雨、地面微湿；民国晦暗天光与细雨敲打木窗棂的沉闷冷感",
    camera: "先高空俯瞰全景，再快速降落到中景，最后微距特写怀表反光并叠化切入民国",
    style: "现代赛博国潮写实；民国水墨江南复古胶片；双时空切换克制自然",
    quality: "4K 超高清，电影质感，细节丰富，反光与金属边缘清晰",
    constraints: "绿植时钟必须从高空一眼成立；怀表必须是同一枚；两边都只能是细雨起步；反光转场不能廉价特效",
    acceptance: "巨型时钟必须清晰可辨，怀表反光转场自然，民国手部寒冷和紧张感成立",
    cuts: [
      {
        token: "0to3",
        window: "0-3 秒",
        use: "巨型时钟航拍建立",
        shotFunction: "用全景建立现代杭州开场空间与时间母题",
        action: "航拍俯瞰巨型绿植花卉时钟，细雨中城市苏醒，时钟图案精准完整，镜头开始缓慢下压准备接近地面。",
        camera: "高空全景俯拍后顺滑下降，保持中心构图，让时钟图案占据视觉主位。",
        constraints: "不要只拍普通花坛；时钟外轮廓和指针必须一眼可读。",
        acceptance: "第一眼就能认出巨型时钟，细雨晨光和杭州现代感同时成立。",
        links: [assetRows.sceneClockWide, assetRows.sceneClockWeather],
      },
      {
        token: "3to7",
        window: "3-7 秒",
        use: "地面擦表进入",
        shotFunction: "把现代主角和怀表引入时钟空间",
        action: "镜头降到地面时钟指针区域，现代主角微微低头，用灰色麂皮布细致擦拭怀表，呼吸平稳，动作克制，像无意间唤醒时间。",
        camera: "中景推进到半身近景，时钟指针绿植作为前景或地面图形依旧可见。",
        constraints: "必须保留灰色麂皮布和地面时钟语境，不要拍成普通人物写真。",
        acceptance: "人物、怀表、地面时钟三者空间关系稳定，具备开场叙事感。",
        links: [assetRows.sceneGroundClock, assetRows.modernWipeWatch, assetRows.watchModern],
      },
      {
        token: "7to11",
        window: "7-11 秒",
        use: "怀表反光推近",
        shotFunction: "把镜头压到怀表微距，为时空转场做准备",
        action: "镜头贴近怀表铜边、表壳纹理和擦拭动作，细雨晨光扫过镜面，亮线由金属边缘掠起，反光越来越强但仍真实可控。",
        camera: "微距特写推近，优先看手指、铜边、镜面和擦拭轨迹，反光作为视觉重心。",
        constraints: "不要让反光遮掉怀表本体；反光必须像真实晨光，不是人造光束特效。",
        acceptance: "怀表本体、手部动作与转场亮线都清楚，足够承接下个镜头叠化。",
        links: [assetRows.watchModern, assetRows.watchMirror, assetRows.frameMirror],
      },
      {
        token: "11to15",
        window: "11-15 秒",
        use: "反光叠化拉入学堂",
        shotFunction: "完成现代到民国的第一道时空叠化",
        action: "反光化作水墨晕染，画面从现代镜面中拉开成民国旧式学堂，粗糙而颤抖的青年手死死攥住同一枚怀表，旧立钟与破木窗冷冷压进来。",
        camera: "用叠化和慢拉开的方式完成时空切换，末端停在民国手与怀表的近景上。",
        constraints: "不能做成超自然穿越特效；必须保留同一枚怀表和学堂冷暗空间。",
        acceptance: "时空切换自然，民国学堂压迫感和同一怀表连续性同时成立。",
        links: [assetRows.frameMirror, assetRows.sceneSchool, assetRows.republicSchool],
      },
    ],
  },
  {
    id: "02",
    title: "宿命的铃声",
    level: "A",
    timeOwnership: "现代 + 民国交叉",
    function: "双主角任务同时压下",
    weather: "现代毛毛细雨；民国毛毛细雨",
    subject: "现代主角、无线蓝牙耳机、手机屏幕、怀表；民国主角、前线同伴、沾血密信、草鞋、怀表",
    scene: "现代杭州城市晨景边缘；民国学堂室内与门口水洼",
    lighting: "现代蓝金晨光与细雨薄雾；民国灰青色阴雨天光与潮湿木质反光",
    camera: "现代近景起手，切到耳机与手机，再匹配到民国草鞋、密信和怀表特写",
    style: "现代克制写实；民国秘密行动电影感；双线交叉推进",
    quality: "4K，面部、手机、密信、怀表都要清晰",
    constraints: "现代不能演成喊叫体育广告；民国不能省略密信上的血雨痕迹；15 分钟与 11:15 都要清楚可读",
    acceptance: "现代 15 分钟与民国 11:15 都要看懂，任务压迫感必须同时成立，细雨状态不能写重",
    cuts: [
      {
        token: "0to3",
        window: "0-3 秒",
        use: "细雨晨景任务前一瞬",
        shotFunction: "在现代线先交代任务按下前的短暂平静",
        action: "现代主角站在细雨晨景边缘，耳机未响之前神情仍克制，手边怀表与城市清晨气息仍在，空气像下一秒就要被打断。",
        camera: "中远景或中景起手，保留人物与晨景关系，再准备推向耳机和手机。",
        constraints: "不要让人物已经过度紧张；必须仍处在段 1 延续的细雨晨光语境。",
        acceptance: "平静被打断前的悬停感成立，现代线与上一段衔接自然。",
        links: [assetRows.modernPhone, assetRows.sceneGroundClock],
      },
      {
        token: "3to7",
        window: "3-7 秒",
        use: "耳机急响手机亮屏",
        shotFunction: "把现代任务口径明确落到镜头里",
        action: "耳机突然响起急促电子铃声，手机亮屏，主角抬眼，听到还有 15 分钟检录后神情从松弛收紧到决心，呼吸明显变化但不过度表演。",
        camera: "近景到特写切换，优先展示耳机、手机屏幕、抬眼和面部变化。",
        constraints: "15 分钟口径必须明确；不要做成激烈咆哮式体育广告镜头。",
        acceptance: "手机、耳机、抬眼和 15 分钟信息一镜成立，现代任务被真正按下。",
        links: [assetRows.modernPhone, assetRows.nodePhone, assetRows.modernWipeWatch],
      },
      {
        token: "7to11",
        window: "7-11 秒",
        use: "草鞋密信怀表特写",
        shotFunction: "把民国线的任务启动压到手部和道具细节上",
        action: "一双泥泞草鞋踏碎水洼冲进门，同伴把带血带雨的密信塞进主角掌心，主角低头看向 11 点 15 分的怀表，手部发冷、动作发紧，时间瞬间收缩。",
        camera: "特写与近景快切，草鞋、水花、密信、怀表读时依次顶到画面前景。",
        constraints: "不能省略血迹和雨水；11:15 必须清楚；不要把学堂写成普通房间。",
        acceptance: "草鞋、密信、怀表三件事物都清楚，民国任务的隐秘与危险感同时成立。",
        links: [assetRows.nodeShoes, assetRows.letterHand, assetRows.watch1115],
      },
      {
        token: "11to15",
        window: "11-15 秒",
        use: "双主角眼神同时被按下",
        shotFunction: "在交叉结构中完成两代青年共同起跑的情绪落点",
        action: "镜头拉回两代青年，现代主角刚接下 15 分钟救场任务，民国主角刚读到 11:15，两个眼神都从犹豫变为承担，像同时听见一声无形发令枪。",
        camera: "交叉近景或对位剪辑，最后用双眼神完成段落收束。",
        constraints: "必须同时看出两个时代、两个任务；不要只剩一个人的表情特写。",
        acceptance: "双线任务同时被按下的感觉成立，跨时代互文清晰。",
        links: [assetRows.modernPhone, assetRows.republicSchool, assetRows.watch1115],
      },
    ],
  },
  {
    id: "03",
    title: "起跑与雨巷",
    level: "A",
    timeOwnership: "现代 + 民国交叉",
    function: "第一次动作匹配，双线正式起跑",
    weather: "现代细雨；民国中到急雨",
    subject: "现代主角、专业跑鞋、湿滑柏油路、钱江新城玻璃幕墙；民国主角、青黑色中山装、布鞋、青石板雨巷",
    scene: "现代杭州钱江新城街区；民国杭州狭窄崎岖雨巷",
    lighting: "现代蔚蓝都市冷光和湿路反光；民国晦暗急雨与粉墙黛瓦压抑感",
    camera: "低机位跟拍、动作匹配切换、侧后跟拍奔跑背影",
    style: "现代速度感写实；民国悲壮写实与胶片颗粒",
    quality: "4K，高动态范围，动作清晰",
    constraints: "现代必须是专业起跑感；民国背影和衣摆要有真实奔逃感，不要像摆拍",
    acceptance: "右臂划镜头的匹配转场成立，现代与民国路面和服装质感明显不同，民国雨势进入中到急雨",
    cuts: [
      {
        token: "0to3",
        window: "0-3 秒",
        use: "双城空间差建立",
        shotFunction: "先把现代街区和民国雨巷的空间差异立住",
        action: "现代玻璃幕墙与湿路冷光一闪而过，民国青石板与粉墙黛瓦紧接着压进来，两种城市质感在同一节奏里对照成立。",
        camera: "快速全景或宽幅建立镜头，对切而不拖沓，保证两端空间差立刻可见。",
        constraints: "不要只剩抽象背景；现代与民国材质必须显著不同。",
        acceptance: "一眼能分清两个时代的道路、建筑和湿度气质。",
        links: [assetRows.sceneCityRun, assetRows.sceneAlley],
      },
      {
        token: "3to7",
        window: "3-7 秒",
        use: "现代蹬地起跑",
        shotFunction: "把现代主角真正送入奔跑状态",
        action: "现代主角猛地转身起跑，鞋底在湿滑柏油上蹬住地面，身体前倾，手臂摆动启动，临时救场者的决断瞬间变成动作。",
        camera: "中景低机位跟拍，重点看蹬地、前倾和城市速度线。",
        constraints: "不要拍成职业赛场起跑器动作；必须是城市中突然起跑。",
        acceptance: "起跑爆发力和城市奔跑语境同时成立。",
        links: [assetRows.modernRun, assetRows.sceneCityRun],
      },
      {
        token: "7to11",
        window: "7-11 秒",
        use: "鞋底摩擦手臂划镜",
        shotFunction: "用动作细节完成匹配剪辑的引爆点",
        action: "鞋底摩擦湿路发出清脆声响，水滴被踢起，现代主角右臂快速扫过镜头，像一把刀把画面切开，为下一拍切向民国狂奔预留运动方向。",
        camera: "特写鞋底与水滴，再切到近景手臂扫镜头，运动模糊可控。",
        constraints: "不能糊成看不清的甩镜头；动作方向必须为后续民国奔跑对上。",
        acceptance: "鞋底、水滴、手臂三层细节都清楚，匹配剪辑入口明确。",
        links: [assetRows.modernRun, assetRows.sceneCityRun],
      },
      {
        token: "11to15",
        window: "11-15 秒",
        use: "切入民国雨巷背影",
        shotFunction: "把现代起跑接成民国孤军狂奔",
        action: "手臂划镜后直接切成民国主角在青石板巷中狂奔的背影，衣摆湿重，呼吸沉，怀表贴身，整条巷子都在把他往前压。",
        camera: "侧后跟拍或略高背身跟拍，保持奔跑重心和背影孤独感。",
        constraints: "不要拍成轻快跑步；必须有湿重衣摆、急雨和逃亡感。",
        acceptance: "民国线悲壮感明显抬升，与现代动作匹配自然。",
        links: [assetRows.republicRun, assetRows.sceneAlley, assetRows.watchRepublic],
      },
    ],
  },
  {
    id: "04",
    title: "城市的光与影",
    level: "A",
    timeOwnership: "现代 + 民国交叉",
    function: "城市共同体托举现代，旧世界开始围剿民国",
    weather: "现代小雨渐弱；民国中到急雨",
    subject: "现代主角、过街天桥、全息 AR 导航箭头、外卖骑手、市民；民国主角、旧式牌坊、断桥远轮廓、礼帽特务、香烟、街角阴影",
    scene: "现代杭州天桥与街面；民国牌坊口与旧街死角",
    lighting: "现代天光变亮，地面反光更暖；民国仍是急雨中冷暗压缩感",
    camera: "现代侧向跟拍与轻仰拍，民国垂直俯瞰后切长焦压缩追踪",
    style: "现代温暖秩序感；民国黑色电影式危险感",
    quality: "4K，人物、AR 箭头和特务面部都清晰",
    constraints: "城市共同体必须显性可见；民国这段仍不能提前进入大雨以上",
    acceptance: "城市善意和秩序必须一眼成立，特务出现明显提升威胁，现代雨势开始减弱",
    cuts: [
      {
        token: "0to3",
        window: "0-3 秒",
        use: "天桥与牌坊空间对照",
        shotFunction: "先让光明和危险的两种空间同时立起来",
        action: "现代过街天桥与 AR 指示方向清晰建立，紧接着民国旧牌坊和断桥远轮廓压入画面，两端都在向前延伸，却通往完全不同的命运。",
        camera: "全景快速建立后对切，先明后暗，让空间差在第一时间成立。",
        constraints: "不要把牌坊拍成旅游景点；现代必须有科技导航和城市秩序感。",
        acceptance: "天桥与牌坊的时代差、秩序差、命运差都能立即看懂。",
        links: [assetRows.sceneBridgeAR, assetRows.sceneArchway],
      },
      {
        token: "3to7",
        window: "3-7 秒",
        use: "现代穿过让路人群",
        shotFunction: "突出整座城市在托举现代主角",
        action: "现代主角沿天桥奔跑，空中 AR 箭头向前延伸，外卖骑手和路人主动驻足侧身让路，城市像默契地为他打开一条线。",
        camera: "侧向中景跟拍，略带轻仰拍，让人物、AR 箭头和让路动作在一个景别里成立。",
        constraints: "不能只拍主角一个人；必须看见让路和共同体反应。",
        acceptance: "现代杭州的善意、秩序与速度在同一镜头中成立。",
        links: [assetRows.sceneBridgeAR, assetRows.crowdPeople, assetRows.modernGate],
      },
      {
        token: "7to11",
        window: "7-11 秒",
        use: "加油与礼帽抬起特写",
        shotFunction: "把城市善意与旧世界恶意压到细节层面对撞",
        action: "市民挥拳喊加油的手势刚落下，礼帽被一只阴冷的手缓缓抬起，香烟被掐灭，特务的眼神从暗处咬上来，两个世界在细节上正面对撞。",
        camera: "特写快切，先看现代鼓励动作，再切民国礼帽与手部细节。",
        constraints: "现代不能变成夸张群众演员表演；民国不能只是站桩坏人摆拍。",
        acceptance: "善意与危险都通过细节被看见，威胁感明显升级。",
        links: [assetRows.crowdPeople, assetRows.nodeSpy, assetRows.sceneArchway],
      },
      {
        token: "11to15",
        window: "11-15 秒",
        use: "特务跟上光影并行",
        shotFunction: "在段尾完成‘被整座城市托举’与‘被整个旧世界围剿’的对位",
        action: "民国主角刚冲出牌坊，特务便压着长焦视线快步跟上；与此同时现代主角仍沿开放的城市路线前进，光明与危险并行存在。",
        camera: "民国长焦压缩追踪收尾，可在剪辑上保留现代一帧余影形成并行感。",
        constraints: "不能让民国追踪显得轻松；必须保持现代线仍在被托举。",
        acceptance: "段尾清楚建立现代被托举、民国被咬住的结构对比。",
        links: [assetRows.nodeSpy, assetRows.sceneArchway, assetRows.sceneBridgeAR],
      },
    ],
  },
  {
    id: "05",
    title: "命运的重压",
    level: "A",
    timeOwnership: "现代 + 民国交叉",
    function: "天气和命运同时拉开差距",
    weather: "现代雨渐弱；民国跌倒后转大雨",
    subject: "民国主角、断桥石阶、怀表、密信、泥水、血迹；现代主角、江边栈道、小水洼、钱塘江、绿化带",
    scene: "民国断桥湿滑路面；现代江边栈道与钱塘江边",
    lighting: "民国大雨反光冰冷；现代云层被金光撕开，世界更明亮",
    camera: "民国手持冲击感近拍，现代稳定器中景推进，对切形成命运反差",
    style: "民国真实苦难感；现代生机被打开的电影感",
    quality: "4K，血迹、泥水、怀表、水花、江面都清晰",
    constraints: "民国眼神必须是对时间的绝望而非单纯痛苦；现代不能像旅游宣传慢镜头",
    acceptance: "民国完成从急雨到大雨的升级，现代显出世界正在为他打开，血迹泥水怀表三者不能丢",
    cuts: [
      {
        token: "0to3",
        window: "0-3 秒",
        use: "断桥与江边空间对照",
        shotFunction: "先把两端命运差距的空间底盘建立起来",
        action: "断桥湿滑石阶和江边栈道在同一段开头被迅速建立，一边冰冷危险，一边逐渐透亮，天气差开始成为命运差。",
        camera: "宽景对切，先冷后暖，保留地面湿度与空间层次。",
        constraints: "不能把现代拍成晴天；现代仍是雨渐弱，不是彻底放晴。",
        acceptance: "空间和天气差异明确，段落情绪方向一开头就立住。",
        links: [assetRows.sceneBrokenBridge, assetRows.sceneRiverside],
      },
      {
        token: "3to7",
        window: "3-7 秒",
        use: "民国摔倒现代踩水并行",
        shotFunction: "用对切把两边命运的落差打出来",
        action: "民国主角在断桥石阶上狠狠摔倒，现代主角同时踩过江边小水洼继续前冲，一边是被命运压倒，一边是世界在为他腾路。",
        camera: "民国近景手持冲击，现代中景稳定推进，对切节奏要干脆有力。",
        constraints: "不能让现代动作显得轻飘；民国摔倒必须有重量感。",
        acceptance: "两边动作对比鲜明，命运落差被镜头真正看见。",
        links: [assetRows.republicFall, assetRows.sceneRiverside, assetRows.modernRun],
      },
      {
        token: "7to11",
        window: "7-11 秒",
        use: "怀表滚落血雨抓回",
        shotFunction: "把段落最强痛点压到怀表与身体细节上",
        action: "怀表滚落泥水，膝盖血迹被暴雨冲开，主角近乎疯狂地扑回去一把抓住怀表，雨、血、泥、表同时撞进画面中心。",
        camera: "极近景与动作特写，优先看怀表滚动轨迹、手部扑抓和血迹被雨冲开的瞬间。",
        constraints: "不能弱化血迹或怀表；核心不是摔伤，而是把时间抢回来。",
        acceptance: "血迹、泥水、怀表和抓回动作都清楚，绝望感成立。",
        links: [assetRows.frameFall, assetRows.watchRepublic, assetRows.republicFall],
      },
      {
        token: "11to15",
        window: "11-15 秒",
        use: "抱表起身与晨光透出",
        shotFunction: "完成这一段的命运反差收束",
        action: "民国主角抱紧怀表起身，大雨彻底压下；现代一侧金色晨光从云层后透出，钱塘江面和绿化带被重新点亮，世界确实在为他打开。",
        camera: "民国近景抬起到中景，现代中景略拉开，用光线变化做收束。",
        constraints: "现代不能一下跳到晴天；民国必须是更冷更重的大雨。",
        acceptance: "‘民国更难、现代更亮’的段尾对比清楚落地。",
        links: [assetRows.republicFall, assetRows.sceneRiverside, assetRows.sceneBrokenBridge],
      },
    ],
  },
  {
    id: "06",
    title: "极限的压线",
    level: "S",
    timeOwnership: "现代 + 民国交叉",
    function: "双线同时逼近时间极限",
    weather: "现代雨停边缘；民国大雨到暴雨码头",
    subject: "民国主角、煤油灯货船、码头圆钟、怀表、怀表夹层油纸密信；现代主角、检录大屏、大莲花白色莲花瓣外立面",
    scene: "钱塘江旧码头；大莲花外广场",
    lighting: "民国暴雨夜、煤油灯、江雾和昏黄压迫感；现代雨停边缘、电子红光和冷白建筑反射",
    camera: "快切圆钟、怀表、脚步、抛信、大屏和眼神，多机位交叉推进",
    style: "紧张压迫、双线节拍一致，双倒计时互文必须强烈",
    quality: "4K，关键帧级清晰度，怀表读时、大屏数字和白色莲花瓣都可读",
    constraints: "必须看清怀表开盖、12 点压线、检录数字和白色莲花瓣轮廓；现代这边雨要基本停住",
    acceptance: "这是三段 S 级关键视频段之一，双倒计时必须形成强互文，现代这边雨要基本停住",
    cuts: [
      {
        token: "0to3",
        window: "0-3 秒",
        use: "码头与大莲花双倒计时建立",
        shotFunction: "先把两端的极限空间同时立住",
        action: "摇晃货船、暴雨旧码头、江雾和大莲花外部白色轮廓同时被建立，观众立刻知道两个时代都已经逼近最后边界。",
        camera: "全景交代两端空间，切换要利落，先让环境压住人。",
        constraints: "不能弱化货船离港感，也不能让大莲花外立面看不清。",
        acceptance: "双空间一开场就有强倒计时压迫，码头与场馆都一眼成立。",
        links: [assetRows.sceneDock, assetRows.sceneStadiumOuter],
      },
      {
        token: "3to7",
        window: "3-7 秒",
        use: "双主角同时冲顶",
        shotFunction: "让人物真正进入最后百米与最后一递的速度区",
        action: "民国主角冲向船头，现代主角冲向倒计时广场，两个身体都在加速，两端都像在抢最后一口气。",
        camera: "中景交叉推进，脚步与呼吸节奏压满，人物和空间关系保持明确。",
        constraints: "必须是两个时代同时冲顶，不要把其中一端弱化成陪衬。",
        acceptance: "人物冲刺力度和双线同时抵达极限的感觉成立。",
        links: [assetRows.republicDock, assetRows.modernBigScreen, assetRows.sceneStadiumOuter],
      },
      {
        token: "7to11",
        window: "7-11 秒",
        use: "怀表弹盖密信飞出大屏跳数",
        shotFunction: "把双倒计时压到最清晰的细节层面",
        action: "怀表盖啪地弹开，黑色指针逼近 12 点，油纸密信飞出手，另一侧电子大屏红色数字无情跳动，三个时间物件一起把命运卡住。",
        camera: "极近景快切，怀表、密信、大屏数字依次顶到最前面。",
        constraints: "12 点、油纸密信和大屏数字都必须清楚可读，不能糊成情绪块。",
        acceptance: "双倒计时互文通过怀表、密信、大屏三个细节被完整建立。",
        links: [assetRows.frameMidnight, assetRows.letterDock, assetRows.nodeScreen, assetRows.letterOil],
      },
      {
        token: "11to15",
        window: "11-15 秒",
        use: "货船入雾百米冲刺收束",
        shotFunction: "在段尾把两边都顶到最极限的位置",
        action: "货船接过密信后瞬间驶入江雾，现代主角同时咬牙顶进最后百米，两个时代都把最后一秒用到了尽头。",
        camera: "拉成中远景收束，货船离去和现代百米冲刺形成并行高潮。",
        constraints: "不要让现代直接跳到赛道起跑；这里仍是场馆外部冲刺压线。",
        acceptance: "段尾能明确读出‘民国完成最后一递，现代逼近最后一门’的双极限结构。",
        links: [assetRows.republicDock, assetRows.nodeShip, assetRows.modernBigScreen, assetRows.modernGate],
      },
    ],
  },
  {
    id: "07",
    title: "不同的代价",
    level: "A",
    timeOwnership: "现代 + 民国交叉",
    function: "民国送信成功但被咬住，现代冲入公共时刻",
    weather: "现代雨停；民国大雨",
    subject: "民国主角、鱼档暗角、手电筒、枪栓、木箱阴影；现代主角、红色安检门、蓝色志愿者服、绿色通道、世界各地观众、通行证",
    scene: "码头鱼档暗处和木箱区；现代奥体中心入口外",
    lighting: "民国湿冷大雨与刺眼手电白光；现代雨停后更清晰的人工光与场馆秩序",
    camera: "民国低角度快切白光与阴影，现代中景推进到入口群像",
    style: "民国追捕惊悚感；现代高效公共事件感",
    quality: "4K，白光、旗帜、通行证和人物面部都要清楚",
    constraints: "现代必须像城市向世界打开；民国不能拍成普通枪战片",
    acceptance: "民国被死死咬住的感觉成立，现代公共时刻和国际化入口感成立，现代不是单人奔跑而是冲入城市高光",
    cuts: [
      {
        token: "0to3",
        window: "0-3 秒",
        use: "鱼档暗区与入口海洋建立",
        shotFunction: "先立住民国追捕现场和现代公共盛事入口",
        action: "鱼档木箱暗区与现代入口海洋般的人流秩序快速建立，两个空间都在张开，但一个通向追杀，一个通向全城与世界的注视。",
        camera: "全景对切，先给空间密度，再推进人物动作。",
        constraints: "现代入口必须有人流秩序，不是空场馆；民国暗区必须有木箱和白光潜伏感。",
        acceptance: "两个空间的密度与方向感都成立，现代公共时刻明显打开。",
        links: [assetRows.sceneDock, assetRows.sceneStadiumEntrance],
      },
      {
        token: "3to7",
        window: "3-7 秒",
        use: "白光亮起与绿色通道冲刺",
        shotFunction: "把危险和公共打开同时推到人物身上",
        action: "民国一侧手电白光突然亮起、枪栓响动，现代一侧主角高举通行证冲向绿色通道，两个时代都在被更大的系统追上或接住。",
        camera: "中景推进，民国用低角度白光压脸，现代用前向推进拉出入口速度。",
        constraints: "白光必须刺人；现代必须看见通行证与绿色通道，不可模糊处理。",
        acceptance: "危险袭来和公共入口打开的双向节拍点清楚可读。",
        links: [assetRows.frameFishChase, assetRows.modernGate, assetRows.nodePass],
      },
      {
        token: "7to11",
        window: "7-11 秒",
        use: "手电通行证旗帜特写",
        shotFunction: "把两端的公共符号与威胁符号压到最前面",
        action: "特写手电筒、拉枪栓的冷白光，切到通行证、红色安检门、挥舞旗帜的人群，现代杭州对世界打开的样子与民国被追咬的样子正面相撞。",
        camera: "特写快切，多物件并置，节奏要更紧。",
        constraints: "现代不能只剩物件，要保留公共事件气氛；民国不能变成枪战爆破。",
        acceptance: "手电、通行证、旗帜和入口秩序都清楚，双线意象鲜明。",
        links: [assetRows.frameFishChase, assetRows.nodePass, assetRows.crowdPeople],
      },
      {
        token: "11to15",
        window: "11-15 秒",
        use: "没入阴影与闪电穿门",
        shotFunction: "完成民国被咬住、现代穿门而入的段尾落点",
        action: "民国主角转身没入木箱阴影，现代主角像闪电一样穿过入口，画面把不同代价一口气收紧：有人刚开始流亡，有人刚冲进盛会。",
        camera: "民国侧重阴影吞没感，现代侧重入口纵深和速度线，结尾对切收束。",
        constraints: "现代必须是冲入城市高光；民国必须明显看出被迫隐没。",
        acceptance: "段尾的代价对比成立，两个方向都足够强烈。",
        links: [assetRows.frameFishChase, assetRows.sceneStadiumEntrance, assetRows.modernGate],
      },
    ],
  },
  {
    id: "08",
    title: "无声的惊雷",
    level: "A",
    timeOwnership: "现代 + 民国交叉",
    function: "民国悲剧落地，现代压线通过",
    weather: "民国暴雨；现代雨停",
    subject: "民国主角、油灯、粗糙报纸、阁楼楼梯、同伴、挂钟、窗外暴雨；现代主角、电子检录机、绿灯、场馆内通道",
    scene: "湿冷昏暗的阁楼避难所；现代大莲花内部检录通道",
    lighting: "民国暴雨、雷声和微弱油灯；现代电子绿光和明亮通道反光",
    camera: "民国缓推近景到特写，现代快速跟拍过闸后反打通道",
    style: "民国压抑悲剧感；现代冷静高效完成感",
    quality: "4K，报纸字迹、泪痕、绿灯、闸机结构都清晰",
    constraints: "民国不能夸张嚎哭；现代必须读出压线通过而不是普通走入",
    acceptance: "民国悲剧必须一眼成立，同伴催促要真正制造逼迫感，现代通过声和绿灯是节拍点",
    cuts: [
      {
        token: "0to3",
        window: "0-3 秒",
        use: "阁楼与内通道空间对照",
        shotFunction: "先把压抑避难所和现代通道的空间质感分开",
        action: "潮湿昏暗阁楼和雨停后的检录通道被快速建立，一边像要塌下来，一边像高效系统最后的入口。",
        camera: "全景或宽景对切，让空间结构、光影和湿度差立刻成立。",
        constraints: "阁楼必须压抑潮湿；现代通道必须明亮高效，不可模糊成普通走廊。",
        acceptance: "两端空间差明显，段落的悲剧/完成双线结构一开头就成立。",
        links: [assetRows.sceneAttic, assetRows.sceneStadiumInner],
      },
      {
        token: "3to7",
        window: "3-7 秒",
        use: "瘫坐读报与冲向检录机",
        shotFunction: "让民国悲剧和现代压线同时进入动作状态",
        action: "民国主角瘫坐地上看向报纸，现代主角冲向电子检录机，两个身体都已经到边缘，只是一个面对失去，一个面对最后一线通过可能。",
        camera: "民国缓推近景，现代快速跟拍推进到闸机前。",
        constraints: "民国不是普通休息坐着；现代不是从容走入，而是明确冲线。",
        acceptance: "悲剧与压线的两种急迫感都被动作层面立住。",
        links: [assetRows.republicAttic, assetRows.sceneStadiumInner, assetRows.nodeGate],
      },
      {
        token: "7to11",
        window: "7-11 秒",
        use: "泪痕催促绿灯特写",
        shotFunction: "把本段两个节拍点压到最清晰的细节上",
        action: "泪水砸在报纸上晕开‘已被处决’字样，同伴惊恐压低声音催快转移，另一侧绿灯亮起、检录机发出通过信号，两个时代都在这一刻被盖章。",
        camera: "特写快切，先泪痕和报纸，再同伴神情，再绿灯与闸机细节。",
        constraints: "报纸字迹必须可读；绿灯必须鲜明，不可被人物挡死。",
        acceptance: "悲剧铅字、同伴催促和闸机绿灯三者都清楚，段落节拍点完整。",
        links: [assetRows.propPaper, assetRows.nodeCompanion, assetRows.nodeGate],
      },
      {
        token: "11to15",
        window: "11-15 秒",
        use: "被迫起身与通过声落下",
        shotFunction: "用两种被系统推着走的命运做段尾落点",
        action: "民国主角被迫起身准备转移，现代主角在最后一秒刷过闸机，清脆通过声落下，两个时代的青年都没有停下来悲伤的时间。",
        camera: "民国近景抬起收束，现代反打通道纵深，让通过声成为结尾钉子。",
        constraints: "现代必须明确已经通过；民国必须明确还得继续逃，不是情绪停顿。",
        acceptance: "段尾能同时读出民国悲剧落地和现代完成压线通过。",
        links: [assetRows.republicAttic, assetRows.nodeGate, assetRows.sceneStadiumInner],
      },
    ],
  },
  {
    id: "09",
    title: "断裂与跃入",
    level: "S",
    timeOwnership: "双时空叠化",
    function: "完成民国流亡与现代起跑的核心匹配剪辑",
    weather: "民国暴雨；现代赛道开始转晴",
    subject: "民国主角、带血泥的怀表、后窗、暴雨水珠；现代主角、起跑器、赛道微尘",
    scene: "民国阁楼后窗外的未知黑暗；现代奥体中心正式赛道",
    lighting: "民国暴雨夜黑与冷闪光；现代灯光璀璨、色彩斑斓、逐渐晴朗的赛道光",
    camera: "慢一拍的纵身跃出、微距水珠、动作匹配、叠化过渡",
    style: "史诗感但克制，不科幻，重在动作匹配与情绪连续",
    quality: "4K，关键帧级，动作冻结与水滴细节清晰",
    constraints: "必须把水珠变微尘做得自然；现代起跑要有发令枪后的爆发力；两边身体方向必须可叠接",
    acceptance: "这是三段 S 级关键视频段之一，水珠到微尘转场必须成为记忆点，现代要明显从暴雨世界切入晴朗赛道世界",
    cuts: [
      {
        token: "0to3",
        window: "0-3 秒",
        use: "暴雨窗外与赛道入口建立",
        shotFunction: "先把两个即将跃出的空间建立起来",
        action: "民国暴雨窗外的黑暗和现代赛道入口的灯光世界被快速并置，观众能立刻感到这不是普通切换，而是一场跨时空接力前的吸气。",
        camera: "全景或宽景建立，两端空间都要留有纵深，便于后续人物起身和跃出。",
        constraints: "现代必须已明显比前面更晴更亮；民国必须保持暴雨黑夜压迫。",
        acceptance: "两个空间的出口感和即将跃出的方向感都成立。",
        links: [assetRows.sceneAttic, assetRows.sceneTrack],
      },
      {
        token: "3to7",
        window: "3-7 秒",
        use: "塞表推窗与赛前起势",
        shotFunction: "把跳窗和赛道爆发前的准备姿态对齐",
        action: "民国主角把带血泥的怀表塞进胸口、起身推窗，现代主角在起跑器前绷紧身体准备爆发，两个人像同一具身体跨越百年蓄力。",
        camera: "中景对位，重点锁定身体重心、手部动作和前冲方向，为后续叠影做轴线。",
        constraints: "不能做成两张独立动作海报；身体方向必须明显相似。",
        acceptance: "两端动作姿态已经具备匹配剪辑基础，怀表动作清楚。",
        links: [assetRows.republicJump, assetRows.modernTrack, assetRows.frameJumpBlend],
      },
      {
        token: "7to11",
        window: "7-11 秒",
        use: "水珠跌落微尘起爆",
        shotFunction: "把整部片最关键的物理转场细节做出来",
        action: "一颗暴雨水珠从民国世界跌落并带着动态模糊下坠，落地瞬间切成现代跑鞋踏起的微尘，水与尘在同一条时间线上完成接力。",
        camera: "微距特写，运动模糊要可控，保证水珠与微尘都清楚且自然转接。",
        constraints: "绝不能做成魔法粒子或抽象特效图；必须是自然物理感。",
        acceptance: "水珠到微尘的过渡成为清晰记忆点，且不显廉价特效。",
        links: [assetRows.frameDust, assetRows.frameJumpBlend, assetRows.modernTrack],
      },
      {
        token: "11to15",
        window: "11-15 秒",
        use: "跳窗与跃出同体接上",
        shotFunction: "完成双时空身体动作的真正叠接",
        action: "民国主角跃出后窗的身体与现代主角轰然跃出起跑器的身体在同一方向、同一重心上接起来，像百年前的黑夜终于在今天跑进光里。",
        camera: "叠化匹配剪辑收束，动作冻结点要准确，让两端像同一身体接上。",
        constraints: "不要拆成两个独立镜头拼贴；必须让重心和方向完整对应。",
        acceptance: "跳窗与跃入赛道的身体匹配自然、强烈、可直接送视频模型。",
        links: [assetRows.frameJumpBlend, assetRows.modernTrack, assetRows.sceneTrack],
      },
    ],
  },
  {
    id: "10",
    title: "盛世的倒影",
    level: "S",
    timeOwnership: "现代收束 + 历史回望",
    function: "完成胜利、城市群像、无人机夜景与怀表倒影收束",
    weather: "转晴",
    subject: "现代主角、终点线、无人机编队、钱江新城灯光秀、车流光河、普通市民、长椅上的怀表、镜中民国青年",
    scene: "现代杭州夜景、大莲花高空视角、休息区长椅",
    lighting: "雨后转晴夜空、无人机灯阵、城市灯海、月光与烟花共同映入怀表镜面",
    camera: "先中近景终点冲线，再高空拉远全城，最后慢慢摇回怀表微距并定格",
    style: "温热克制、城市宣传片级电影感、历史回响感",
    quality: "4K，夜景层次、无人机图案、怀表微距细节兼顾",
    constraints: "倒影不能恐怖灵异；必须看见普通市民与城市夜生活，不只看主角",
    acceptance: "这是三段 S 级关键视频段之一，无人机、灯光秀、车流和普通市民共同构成盛世感，怀表倒影必须温热释怀骄傲",
    cuts: [
      {
        token: "0to3",
        window: "0-3 秒",
        use: "冲线欢呼建立",
        shotFunction: "先把现代主角冲线与全场欢呼立住",
        action: "现代主角冲过终点线，全场欢呼压上来，城市高光时刻被真正点亮，赛道和人群像同时把他托起来。",
        camera: "中远景或全景建立终点线空间，再把欢呼和速度留在画面里。",
        constraints: "不是领奖台庆祝，不要把情绪演成夸张夺冠海报。",
        acceptance: "冲线和欢呼都成立，现代高光时刻清楚到位。",
        links: [assetRows.sceneTrack, assetRows.crowdPeople, assetRows.modernFinal],
      },
      {
        token: "3to7",
        window: "3-7 秒",
        use: "拉向高空扫过无人机与灯海",
        shotFunction: "把个体胜利拉成整座城市的盛会",
        action: "镜头迅速拉向高空，扫过大莲花上空的无人机图案、钱江新城灯海和转晴夜空，让盛世感从人扩张到整座城市。",
        camera: "中景起飞拉远到高空，运镜要顺，不可僵硬跳切。",
        constraints: "无人机图案必须清楚、有结构，不是散乱光点。",
        acceptance: "城市高空视角、无人机编队和灯海一起构成真正的高光盛景。",
        links: [assetRows.frameDrone, assetRows.sceneNightlife, assetRows.sceneTrack],
      },
      {
        token: "7to11",
        window: "7-11 秒",
        use: "车流市民长椅怀表过渡",
        shotFunction: "把宏大城市高光落回普通人的夜生活与怀表静置",
        action: "车流光河、广场上的普通市民、落地窗前的笑脸依次掠过，镜头最后切回休息区长椅上的怀表，让盛会重新沉到一个安静的物件上。",
        camera: "先高处扫街，再切近车流与笑脸，最后平稳落回长椅怀表中近景。",
        constraints: "必须看到普通市民和夜生活，不要只剩炫技夜景或主角个人。",
        acceptance: "盛世感不仅来自奇观，也来自普通人的夜生活，这一层必须明确。",
        links: [assetRows.sceneNightlife, assetRows.crowdPeople, assetRows.sceneBench],
      },
      {
        token: "11to15",
        window: "11-15 秒",
        use: "怀表镜面浮出民国青年",
        shotFunction: "完成全片主题收束与百年对望",
        action: "镜头拉近怀表镜面，月光和烟花同时落入玻璃表镜，镜中隐约浮出百年前民国青年欣慰、释怀、骄傲的微笑，历史终于被今天看见。",
        camera: "慢慢推近怀表微距并定格，保证镜面层次、倒影和怀表旧化都清楚。",
        constraints: "绝不能恐怖灵异；倒影必须温热、克制、像真实历史回望。",
        acceptance: "怀表倒影、民国青年微笑和主题字幕感同时成立，具备终章收束力。",
        links: [assetRows.frameReflection, assetRows.watchFinal, assetRows.modernFinal, assetRows.sceneBench],
      },
    ],
  },
];

function pad(value) {
  return String(value).padStart(2, "0");
}

function sanitizeFileName(name) {
  return name.replace(/[\\/:*?"<>|]/g, "_");
}

function makeLinkFill(names) {
  if (!names.length) return "无";
  return `待填：${names.join("；")} 的出图链接`;
}

function buildPrompt(segment, cut) {
  const sExtra = segment.level === "S"
    ? "本镜头属于本片 S 级高潮段落，必须额外强化双时空互文、关键转场记忆点和高潮验收，不允许因为追求炫技而牺牲剧情可读性。"
    : "本镜头要优先保证剧情清楚和镜头可执行，不要把普通段落拍成脱离剧情的概念奇观。";
  return [
    `段${segment.id}《${segment.title}》${cut.window}镜头。`,
    `主体：${segment.subject}。`,
    `动作：${cut.action}`,
    `场景：${segment.scene}。`,
    `光影与天气：${segment.lighting}，严格继承本段天气口径“${segment.weather}”。`,
    `镜头语言：${cut.camera || segment.camera}`,
    `风格：${segment.style}。`,
    `画质与强化：${segment.quality}，面部清晰不变形，五官一致，人体比例自然，动作流畅连贯无跳帧，手部自然，必要处保留胶片颗粒或蓝金城市反光。`,
    `约束：${segment.constraints}；${cut.constraints}；必须与前后镜头保持同一主角、同一怀表、同一密信的连续性，不能改剧情主线，不能改时代关系，不能做海报式摆拍或廉价特效。`,
    sExtra,
  ].join(" ");
}

function buildAcceptance(segment, cut) {
  return `${cut.acceptance}；全段基准验收：${segment.acceptance}`;
}

function buildRows() {
  const rows = [];
  let index = 1;
  for (const segment of segmentData) {
    for (const cut of segment.cuts) {
      const rowName = `${pad(index)}v-${segment.id}-${cut.token}-${cut.use}`;
      rows.push({
        rowName,
        segmentId: segment.id,
        segmentTitle: segment.title,
        segmentLabel: `段${segment.id}《${segment.title}》`,
        level: segment.level,
        timeWindow: cut.window,
        shotFunction: cut.shotFunction,
        prompt: buildPrompt(segment, cut),
        linkNames: cut.links,
        linkFill: makeLinkFill(cut.links),
        acceptance: buildAcceptance(segment, cut),
        status: "待生成",
      });
      index += 1;
    }
  }
  return rows;
}

function toExecutionRow(row) {
  return [
    row.rowName,
    row.segmentLabel,
    row.timeWindow,
    row.shotFunction,
    row.prompt,
    row.linkNames.join("；"),
    row.linkFill,
    row.acceptance,
    row.status,
  ];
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

function tableHeaderFormat(themeValue = "accent2") {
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
    borders: { preset: "outside", style: "thin", color: "#D1D5DB" },
    wrapText: true,
    verticalAlignment: "top",
  };
  sheet.getRange("A:B").format.columnWidthPx = 220;
  sheet.getRange("B:B").format.columnWidthPx = 820;
  sheet.getRange("A:B").format.autofitRows();
}

function styleExecutionGrid(sheet, headerRow, lastRow) {
  sheet.getRange(`A${headerRow}:I${headerRow}`).format = tableHeaderFormat("accent3");
  sheet.getRange(`A${headerRow + 1}:I${lastRow}`).format = dataGridFormat();
  sheet.getRange("A:A").format.columnWidthPx = 240;
  sheet.getRange("B:B").format.columnWidthPx = 170;
  sheet.getRange("C:C").format.columnWidthPx = 90;
  sheet.getRange("D:D").format.columnWidthPx = 220;
  sheet.getRange("E:E").format.columnWidthPx = 760;
  sheet.getRange("F:F").format.columnWidthPx = 310;
  sheet.getRange("G:G").format.columnWidthPx = 330;
  sheet.getRange("H:H").format.columnWidthPx = 360;
  sheet.getRange("I:I").format.columnWidthPx = 90;
  sheet.getRange("A:I").format.autofitRows();
  sheet.freezePanes.freezeRows(headerRow);
}

function styleTwoColumnGrid(sheet, headerRow, lastRow, widths) {
  sheet.getRange(`A${headerRow}:B${headerRow}`).format = tableHeaderFormat("accent4");
  sheet.getRange(`A${headerRow + 1}:B${lastRow}`).format = dataGridFormat();
  sheet.getRange("A:A").format.columnWidthPx = widths[0];
  sheet.getRange("B:B").format.columnWidthPx = widths[1];
  sheet.getRange("A:B").format.autofitRows();
  sheet.freezePanes.freezeRows(headerRow);
}

function styleOverviewGrid(sheet, headerRow, lastRow) {
  sheet.getRange(`A${headerRow}:G${headerRow}`).format = tableHeaderFormat("accent5");
  sheet.getRange(`A${headerRow + 1}:G${lastRow}`).format = dataGridFormat();
  sheet.getRange("A:A").format.columnWidthPx = 70;
  sheet.getRange("B:B").format.columnWidthPx = 170;
  sheet.getRange("C:C").format.columnWidthPx = 90;
  sheet.getRange("D:D").format.columnWidthPx = 140;
  sheet.getRange("E:E").format.columnWidthPx = 280;
  sheet.getRange("F:F").format.columnWidthPx = 160;
  sheet.getRange("G:G").format.columnWidthPx = 420;
  sheet.getRange("A:G").format.autofitRows();
  sheet.freezePanes.freezeRows(headerRow);
}

function commonRuleRows() {
  return [
    ["项目", "《时间的梦境》"],
    ["执行类型", "图生视频 40 镜头分镜执行表"],
    ["结构口径", "10 段 x 4 切片 = 40 镜头，每段仍对应 15 秒视频段"],
    ["提示词结构", "主体 -> 动作 -> 场景 -> 光影与天气 -> 镜头语言 -> 风格 -> 画质强化 -> 约束"],
    ["现代天气弧线", "细雨 -> 雨渐弱 -> 雨停 -> 转晴"],
    ["民国天气弧线", "细雨 -> 中到急雨 -> 大雨 -> 暴雨"],
    ["链接图优先级", "先场景上游图，再人物动作图，再关键道具或关键帧"],
    ["链接回填规则", "统一写“待填：<素材名1>；<素材名2> 的出图链接”"],
    ["颜色规则", "链接图片回填列保留同名同色、异名异色的富文本着色，普通连接文字保持中性色"],
    ["来源文件", `${sourceFiles.script}；${sourceFiles.shot}；${sourceFiles.rule}；${sourceFiles.assetMaster}`],
    ["禁止偏移", "不得改剧情主线，不得更换主角/怀表/密信设定，不得改年代关系，不得把普通段落做成脱离剧情的概念奇观"],
  ];
}

function segmentRuleRows(segment) {
  return [
    ...commonRuleRows(),
    ["本段段号", segment.id],
    ["本段标题", segment.title],
    ["本段级别", segment.level],
    ["时空归属", segment.timeOwnership],
    ["剧情功能", segment.function],
    ["天气状态", segment.weather],
    ["镜头总要求", segment.constraints],
  ];
}

function batchRowsForMaster(rows) {
  return [
    ["V1", rows.slice(0, 12).map((row) => row.rowName).join("；"), "段01-03，建立双时空、任务按下、正式起跑"],
    ["V2", rows.slice(12, 24).map((row) => row.rowName).join("；"), "段04-06，城市托举、命运重压、双倒计时压线"],
    ["V3", rows.slice(24, 32).map((row) => row.rowName).join("；"), "段07-08，代价显形、悲剧落地、现代压线通过"],
    ["V4", rows.slice(32, 40).map((row) => row.rowName).join("；"), "段09-10，跳窗转赛道、盛世倒影与主题收束"],
  ];
}

function checklistRowsForMaster(rows) {
  return [
    ["镜头数量", `总表必须精确包含 ${rows.length} 行，且每段恰好 4 行`],
    ["提示词结构", "每一行详细视频提示词都必须包含主体、动作、场景、光影、镜头语言、风格、画质、约束 8 类信息"],
    ["链接图精度", "需要链接的图片必须全部使用现有素材执行表里的精确素材名，不得写模糊资产类别"],
    ["回填口径", "链接图片回填列必须统一使用 待填：... 的出图链接 口径，并保留颜色规则"],
    ["剧情一致性", "06、09、10 三个 S 级段落必须正确继承双倒计时、跳窗转赛道、盛世倒影三个高潮锚点"],
    ["天气弧线", "现代与民国天气弧线不得写反，不得在普通段中提前进入下一阶段天气"],
    ["主角与道具连续性", "同一主角、同一怀表、同一密信在 40 行中必须连续稳定"],
  ];
}

function checklistRowsForSegment(segment) {
  return [
    ["镜头数量", `段${segment.id} 必须精确包含 4 个切片镜头`],
    ["剧情落点", segment.function],
    ["天气状态", segment.weather],
    ["镜头约束", segment.constraints],
    ["段落验收", segment.acceptance],
  ];
}

function buildMasterWorkbook(rows) {
  const workbook = Workbook.create();
  const executionSheet = workbook.worksheets.add("执行清单");
  const rulesSheet = workbook.worksheets.add("统一规则");
  const overviewSheet = workbook.worksheets.add("段落总览");
  const qaSheet = workbook.worksheets.add("批次与验收");

  styleTitle(executionSheet, "A1", "《时间的梦境》图生视频总分镜执行表", "A1:I1");
  const metaRows = [
    ["项目", "《时间的梦境》"],
    ["执行范围", "10 段 x 4 切片，共 40 镜头"],
    ["总时长口径", "2分30秒"],
    ["来源母表", "剧本母表 / 分镜母表 / 分镜提示词规则 / 全素材总控"],
    ["链接图来源", "当前 42 份素材生图表"],
    ["输出结构", "1 个总表 + 10 个分段表"],
    ["默认状态", "待生成"],
  ];
  executionSheet.getRange("A2:B8").values = metaRows;
  stylePairBlock(executionSheet, "A2:A8", "B2:B8");
  setGrid(executionSheet, [headers, ...rows.map(toExecutionRow)], "A10");
  styleExecutionGrid(executionSheet, 10, 9 + rows.length);

  styleTitle(rulesSheet, "A1", "统一规则", "A1:B1");
  const ruleRows = commonRuleRows();
  setGrid(rulesSheet, [["类别", "内容"], ...ruleRows], "A3");
  styleTwoColumnGrid(rulesSheet, 3, 3 + ruleRows.length, [180, 860]);

  styleTitle(overviewSheet, "A1", "段落总览", "A1:G1");
  const overviewRows = segmentData.map((segment) => ([
    segment.id,
    segment.title,
    segment.level,
    segment.timeOwnership,
    segment.function,
    segment.weather,
    segment.acceptance,
  ]));
  setGrid(overviewSheet, [["段号", "段名", "级别", "时空归属", "剧情功能", "天气状态", "验收重点"], ...overviewRows], "A3");
  styleOverviewGrid(overviewSheet, 3, 3 + overviewRows.length);

  styleTitle(qaSheet, "A1", "批次与验收", "A1:C1");
  const batchRows = batchRowsForMaster(rows);
  setGrid(qaSheet, [["批次", "包含镜头", "说明"], ...batchRows], "A3");
  qaSheet.getRange("A3:C3").format = tableHeaderFormat("accent4");
  qaSheet.getRange(`A4:C${3 + batchRows.length}`).format = dataGridFormat();
  qaSheet.getRange("A:A").format.columnWidthPx = 100;
  qaSheet.getRange("B:B").format.columnWidthPx = 700;
  qaSheet.getRange("C:C").format.columnWidthPx = 260;
  qaSheet.getRange("A:C").format.autofitRows();
  const checklistRows = checklistRowsForMaster(rows);
  qaSheet.getRange("A10:B10").values = [["验收类别", "验收问题"]];
  qaSheet.getRange("A10:B10").format = tableHeaderFormat("accent5");
  setGrid(qaSheet, checklistRows, "A11");
  qaSheet.getRange(`A11:B${10 + checklistRows.length}`).format = dataGridFormat();
  qaSheet.getRange("A:B").format.autofitRows();
  qaSheet.freezePanes.freezeRows(3);

  return workbook;
}

function buildSegmentWorkbook(segment, rows) {
  const workbook = Workbook.create();
  const executionSheet = workbook.worksheets.add("执行清单");
  const rulesSheet = workbook.worksheets.add("统一规则");
  const qaSheet = workbook.worksheets.add("批次与验收");

  styleTitle(executionSheet, "A1", `《时间的梦境》段${segment.id}《${segment.title}》图生视频分镜执行表`, "A1:I1");
  const metaRows = [
    ["段号", segment.id],
    ["段名", segment.title],
    ["级别", segment.level],
    ["时空归属", segment.timeOwnership],
    ["剧情功能", segment.function],
    ["天气状态", segment.weather],
    ["镜头数", `${rows.length} 行`],
  ];
  executionSheet.getRange("A2:B8").values = metaRows;
  stylePairBlock(executionSheet, "A2:A8", "B2:B8");
  setGrid(executionSheet, [headers, ...rows.map(toExecutionRow)], "A10");
  styleExecutionGrid(executionSheet, 10, 9 + rows.length);

  styleTitle(rulesSheet, "A1", "统一规则", "A1:B1");
  const ruleRows = segmentRuleRows(segment);
  setGrid(rulesSheet, [["类别", "内容"], ...ruleRows], "A3");
  styleTwoColumnGrid(rulesSheet, 3, 3 + ruleRows.length, [180, 860]);

  styleTitle(qaSheet, "A1", "批次与验收", "A1:C1");
  const batchRows = [
    ["S1", rows.slice(0, 2).map((row) => row.rowName).join("；"), "前半段：建立空间并启动动作"],
    ["S2", rows.slice(2).map((row) => row.rowName).join("；"), "后半段：放大细节并完成收束"],
  ];
  setGrid(qaSheet, [["批次", "包含镜头", "说明"], ...batchRows], "A3");
  qaSheet.getRange("A3:C3").format = tableHeaderFormat("accent4");
  qaSheet.getRange("A4:C5").format = dataGridFormat();
  qaSheet.getRange("A:A").format.columnWidthPx = 100;
  qaSheet.getRange("B:B").format.columnWidthPx = 700;
  qaSheet.getRange("C:C").format.columnWidthPx = 260;
  qaSheet.getRange("A:C").format.autofitRows();
  const checklistRows = checklistRowsForSegment(segment);
  qaSheet.getRange("A8:B8").values = [["验收类别", "验收问题"]];
  qaSheet.getRange("A8:B8").format = tableHeaderFormat("accent5");
  setGrid(qaSheet, checklistRows, "A9");
  qaSheet.getRange(`A9:B${8 + checklistRows.length}`).format = dataGridFormat();
  qaSheet.getRange("A:B").format.autofitRows();
  qaSheet.freezePanes.freezeRows(3);

  return workbook;
}

function colorizeVideoLinks(xlsxPath) {
  execFileSync(bundledPython, [colorizeScriptPath, xlsxPath], {
    cwd: path.dirname(colorizeScriptPath),
    stdio: "pipe",
  });
}

async function exportWorkbook(workbook, xlsxPath, previewPath) {
  await fs.mkdir(path.dirname(xlsxPath), { recursive: true });
  if (previewPath) {
    const preview = await workbook.render({ sheetName: "执行清单", range: "A1:I18", scale: 1.1, format: "png" });
    await fs.mkdir(path.dirname(previewPath), { recursive: true });
    await fs.writeFile(previewPath, Buffer.from(await preview.arrayBuffer()));
  }
  const output = await SpreadsheetFile.exportXlsx(workbook);
  await output.save(xlsxPath);
  colorizeVideoLinks(xlsxPath);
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
      if (entry.isFile() && (fullPath.endsWith(".xlsx") || fullPath.endsWith(".png") || fullPath.endsWith(".md"))) {
        await fs.unlink(fullPath);
      }
    }));
  } catch (error) {
    if (error && error.code === "ENOENT") return;
    throw error;
  }
}

function buildReadme(masterPath, segmentPaths) {
  const lines = [
    "# 《时间的梦境》图生视频分镜执行表索引",
    "",
    `- 总表：\`${masterPath}\``,
    "- 分段表：",
    ...segmentPaths.map((segmentPath) => `  - \`${segmentPath}\``),
    "",
    "## 结构说明",
    "",
    "- 总表镜头数：40 行",
    "- 分段表镜头数：每段 4 行",
    "- 列结构：镜头名 / 所属段落 / 时间切片 / 镜头功能 / 详细视频提示词 / 需要链接的图片 / 链接图片回填 / 验收重点 / 状态",
    "- 链接回填列继续沿用同名同色、异名异色富文本着色规则",
  ];
  return `${lines.join("\n")}\n`;
}

async function main() {
  await fs.mkdir(outputRoot, { recursive: true });
  await fs.mkdir(segmentsDir, { recursive: true });
  await removeGeneratedFiles(outputRoot);
  await fs.mkdir(segmentsDir, { recursive: true });

  const allRows = buildRows();

  const masterWorkbook = buildMasterWorkbook(allRows);
  const masterPath = path.join(outputRoot, "时间的梦境_图生视频总分镜执行表.xlsx");
  const masterPreviewPath = path.join(outputRoot, "时间的梦境_图生视频总分镜执行表_预览.png");
  await exportWorkbook(masterWorkbook, masterPath, masterPreviewPath);

  const segmentPaths = [];
  for (const segment of segmentData) {
    const rows = allRows.filter((row) => row.segmentId === segment.id);
    const workbook = buildSegmentWorkbook(segment, rows);
    const folder = path.join(segmentsDir, `段${segment.id}_${sanitizeFileName(segment.title)}`);
    const xlsxPath = path.join(folder, `段${segment.id}_${sanitizeFileName(segment.title)}_图生视频分镜执行表.xlsx`);
    const previewPath = path.join(folder, `段${segment.id}_${sanitizeFileName(segment.title)}_图生视频分镜执行表_预览.png`);
    await exportWorkbook(workbook, xlsxPath, previewPath);
    segmentPaths.push(xlsxPath);
  }

  const readmePath = path.join(outputRoot, "README.md");
  await fs.writeFile(readmePath, buildReadme(masterPath, segmentPaths), "utf8");

  const inspect = await masterWorkbook.inspect({
    kind: "table",
    sheetId: "执行清单",
    range: "A1:I16",
    include: "values",
    tableMaxRows: 16,
    tableMaxCols: 9,
  });

  console.log(JSON.stringify({
    masterPath,
    masterPreviewPath,
    readmePath,
    segmentWorkbookCount: segmentPaths.length,
    totalShotRows: allRows.length,
    segmentPaths,
    inspect: inspect.ndjson,
  }, null, 2));
}

await main();
