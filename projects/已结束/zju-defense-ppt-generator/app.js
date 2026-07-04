/* ============================================================
   主控逻辑：表单 ↔ 数据 ↔ 生成
   ============================================================ */

// -------- 示例数据（许怡然论文 = 默认 demo） --------
const DEMO_DATA = {
  'title-cn': '地方政府专项债发行与中小银行风险',
  'subtitle-cn': '——基于 2015—2024 年我国中小银行的实证研究',
  'title-en': 'Local Government Special Bond Issuance and Risk of Small and Medium-sized Banks',
  'subtitle-en': 'An Empirical Study Based on Chinese SMBs',
  'faculty': '经济学院金融学系',
  'author': '许怡然',
  'advisor': '章 华',
  'date': '2026 年 3 月',

  'background':
    '近年来，地方政府 **专项债发行规模** 持续攀升，2015 年起步规模 9691 亿元，2024 年攀升至 **4.43 万亿元**，已成为我国基建投融资与稳增长的核心工具。' +
    '与此同时，**中小银行面临资本补充渠道狭窄、不良攀升、净息差收窄** 等多重压力，区域金融稳定问题凸显。' +
    '地方政府与中小银行之间存在 **股权纽带与「隐性担保」预期**，土地财政走弱使财政风险向金融风险的传导更直接、更敏感。',
  'question':
    '专项债发行是否影响中小银行风险？\n' +
    '地方财政压力是否调节这一影响？\n' +
    '不同规模与性质的中小银行影响是否存在差异？',
  'content':
    '引言与文献综述：交代背景与缺口\n' +
    '制度背景与研究假设：理论推导 + 提出 H1、H2\n' +
    '研究设计：样本变量与模型设定\n' +
    '实证分析：基准 + 机制 + 稳健 + 内生 + 异质\n' +
    '结论与政策建议',
  'significance':
    '理论意义：从**专项债这一特定财政工具视角**切入，拓展专项债经济金融效应研究边界，填补专项债与中小银行风险关系的研究空白。\n' +
    '将**地方财政压力**引入分析框架，细化财政政策工具影响银行风险的作用机制。\n' +
    '实践意义：为**优化专项债政策设计、防范化解中小银行风险**提供经验依据。\n' +
    '有助于**防范地方债务风险向金融体系传导**，维护区域金融稳定。',
  'innovation':
    '研究视角创新：将专项债从一般政府债务中剥离，重点考察其对中小银行风险的**宏观溢出效应**。\n' +
    '理论机制创新：引入**地方财政压力**作为调节变量，刻画专项债风险效应的条件差异。\n' +
    '实证发现创新：发现专项债与中小银行风险显著负相关，但**交互项显著为正**，财政压力会削弱风险缓释作用。\n' +
    '异质性发现：小规模银行、城商行、农商行对财政压力下的专项债扩张更为**敏感**。',

  'lit-1':
    '政府债务扩张通过**信贷挤出效应**影响银行资产配置，提高系统性风险（Reinhart & Rogoff, 2010）。\n' +
    '地方政府债务规模显著推高商业银行风险承担（缪小林等, 2019）。\n' +
    '债务结构与期限错配会放大银行流动性压力（毛锐等, 2018）。\n' +
    '已有研究多聚焦债务**总规模**，对专项债这一**特定债务工具**的针对性分析不足。',
  'lit-2':
    '专项债补充资本金政策（2020 年起）有效缓解了中小银行**核心一级资本压力**。\n' +
    '资本补充改善了银行**资产负债结构与风险吸收能力**（巴曙松, 2021）。\n' +
    '但研究多关注直接资本注入效应，对**间接溢出与传导机制**研究较少。\n' +
    '对农村中小银行的资本结构改善存在异质性效果。',
  'lit-3':
    '地方政府与银行之间股权纽带与「隐性担保」预期，使财政风险更易传导至银行体系（Leonello, 2018）。\n' +
    '财政压力高的地区，**道德风险更显著**，银行风险约束被弱化。\n' +
    '主权债务危机期间政府与银行间可能形成**「风险反馈循环」**。\n' +
    '国外研究多基于欧美制度背景，结论难以直接适用于我国场景。',
  'lit-4':
    '现有政府债务研究多聚焦债务总规模影响，**对专项债这一特定债务工具的针对性分析不足**，难以揭示其独特作用机制。\n' +
    '专项债相关研究主要集中在直接补充资本金方面，**专项债发行对中小银行风险的动态传导路径尚未被充分揭示**。\n' +
    '文献并未充分探讨专项债发行中**财政压力与政府隐性担保对中小银行风险影响的作用机制**；国外多基于欧美制度背景，结论难以直接适用于我国场景。\n' +
    '本研究在借鉴已有成果基础上，聚焦**专项债发行 → 中小银行风险**，并以**财政压力**为切入点，弥补现有研究缺口。',

  'inst-intro':
    '我国地方政府专项债制度建设以多阶段渐进式方式展开，遵循「确立法律地位与预算框架 → 优化发行效率与使用范围 → 强化用途管控与风险防范」的发展路径。',
  'inst-stages':
    '2014—2015 | 法律地位确立 | 新《预算法》允许地方政府发行专项债，限额管理体系初步建立\n' +
    '2017—2018 | 品种与机制完善 | 试点收益自平衡品种（土地储备、棚改、收费公路），形成「专项债+项目」模式\n' +
    '2019—2020 | 扩容与用途扩展 | 规模显著扩容并允许用作部分项目资本金；2020 年 7 月允许补充中小银行资本金\n' +
    '2021 至今 | 穿透监管+提质增效 | 强化项目储备、收益审核与穿透式监管，从「重发行规模」转向「重资金质量」',

  'h1': 'H1：专项债发行规模与中小银行风险水平**负相关**——专项债通过支持基建投资改善地方经济基本面，有助于降低中小银行风险。',
  'h2': 'H2：地方**财政压力**会**削弱乃至反转**专项债对银行风险的缓释作用——财政压力越大，专项债与项目的风险传导越显著。',
  'sample-period': '2015—2024 年',
  'sample-size': '110 家中小银行，1027 个有效观测',
  'data-source': 'CSMAR 数据库、中国地方政府债券信息公开平台、Wind',
  'data-method': '上下 1% 缩尾处理；使用 EXCEL、SAS 与 Python 进行数据整理与回归分析',
  'vars':
    '被解释变量 | 中小银行风险 Risk | 风险加权资产 / 总资产，全面反映银行综合风险承担水平\n' +
    '核心解释变量 | 专项债发行额 LGSB | ln(原始专项债发行总额 + 1)，对规模较大的数值进行自然对数变换\n' +
    '机制（调节）变量 | 财政压力 Deficit | (一般公共预算支出 − 一般公共预算收入) / GDP，与政府隐性担保能力呈负相关\n' +
    '替代被解释变量 | 不良贷款率 NPL | 用于稳健性检验，刻画资产质量维度风险\n' +
    '控制变量 | 银行层面 | Size、CR、LDR、BSL、Deposit\n' +
    '控制变量 | 地区层面 | GDP、CPI（上年=100）',
  'eq1': 'Risk_{i,t} = α₀ + α₁·LGSB_{r,t} + β·Controls_{i,t} + λ_i + μ_t + ε_{i,t}',
  'eq2': 'Risk_{i,t} = α₀ + α₁·LGSB_{r,t} + α₂·Deficit_{r,t} + α₃·LGSB×Deficit + β·Controls + λ_i + μ_t + ε',

  'desc':
    'Risk | 64.46 | 8.96 | 36.14 | 89.32\n' +
    'LGSB | 7.28 | 0.77 | 4.23 | 9.16\n' +
    'Deficit | 0.066 | 0.041 | 0.013 | 0.275\n' +
    'NPL | 1.62 | 0.95 | 0.34 | 5.21\n' +
    'Size | 25.31 | 1.42 | 22.46 | 28.93',
  'reg':
    'LGSB | -0.9470*** | -2.2809*** | -1.5821*** | -1.7213***\n' +
    'Size | — | -5.8021*** | — | -4.7615***\n' +
    'CR | — | -0.1342*** | — | -0.0985***\n' +
    'LDR | — | 0.0871*** | — | 0.0612***\n' +
    'BSL | — | 0.0524** | — | 0.0438**\n' +
    'Deposit | — | 0.0762** | — | 0.0581**\n' +
    'GDP | — | -1.2034* | — | -0.8927*\n' +
    'CPI | — | 0.0142 | — | 0.0098\n' +
    'Bank FE | No | No | Yes | Yes\n' +
    'Year FE | No | No | Yes | Yes\n' +
    'N | 1027 | 1027 | 1027 | 1027\n' +
    'Adj.R² | 0.082 | 0.341 | 0.502 | 0.587',
  'reg-concl': '地方政府专项债发行规模与中小银行风险水平**显著负相关**，专项债发行总体上有助于降低中小银行风险。',
  'mech':
    '列(4) LGSB×Deficit = **18.9906***（1% 水平显著为正）。\n' +
    '财政压力高的地区，专项债的风险缓释作用被**削弱**甚至**反转**。\n' +
    'Deficit 主效应 = **-16.7198***，进一步印证财政压力会扭转主效应方向。',
  'robust':
    '替换被解释变量为 NPL 后，结果显示**结构性差异**：\n' +
    '列(1) LGSB = -0.1768***；列(2) 加控制后不显著；列(3)(4) 加双向固定后系数转为**正向显著**（0.2026***、0.1327**），与 Risk 主回归方向不同。\n' +
    '机制检验：列(4) Deficit = -16.7198***，交互项 LGSB × Deficit = **1.9575***。\n' +
    '专项债可能降低风险加权资产维度风险，但在资产质量维度（NPL）可能伴随地方融资扩张、项目偿付压力与区域信用风险暴露。\n' +
    '启示：应区分风险加权资产风险与不良贷款资产质量风险两个维度，避免将专项债的风险缓释作用简单理解为对所有银行风险指标均一致下降。',
  'endo':
    '工具变量：地区滞后期一般公共预算收入（Bartik 思路）。\n' +
    '弱工具变量检验：第一阶段 F 值 = **1508 / 219 / 61 / 56**，远超 Stock-Yogo 临界值 10。\n' +
    'Durbin-Wu-Hausman 检验：p 值 = **0.37–0.86**（未拒绝外生性原假设）。\n' +
    '2SLS 系数符号、量级与基准回归一致，**主结论稳健**。\n' +
    '基准回归不存在严重内生性偏误。',
  'hetero':
    '**小规模银行**对财政压力下的专项债扩张更敏感，风险传导效应更强。\n' +
    '**城商行、农商行**受影响显著大于股份制银行。\n' +
    '高财政压力地区银行的**风险传导更强**，财政—金融风险联动更明显。\n' +
    '差异化监管思路：对小银行、地方法人银行应实施更有针对性的监管。',

  'concl':
    '专项债发行总体上**降低**了中小银行风险加权资产维度风险，验证了 H1。\n' +
    '**财政压力是关键调节变量**，会削弱乃至反转专项债的风险缓释作用，验证了 H2。\n' +
    '替换为 NPL 后，资产质量维度风险可能**上升**，反映专项债效应存在**多维差异**。\n' +
    '银行规模、性质决定了风险传导差异：**小规模、城商行、农商行**受影响更显著。\n' +
    'IV-2SLS 验证基准结论稳健，不存在严重内生性偏误。',
  'policy':
    '一、提高资金使用质量：从扩规模转向提**质量**，优先投向收益稳定、外部性强、能够带动区域经济修复的项目。\n' +
    '二、差异化专项债管理机制：财政压力低、偿债能力强的地区充分发挥稳投资稳信用功能；财政压力高的地区严格限额、严控项目现金流与偿债评估。\n' +
    '三、强化财政—金融信息联动：监管部门应**穿透式监测**专项债项目融资结构、配套融资与相关银行信贷暴露，及时识别风险传导路径并开展压力测试。\n' +
    '四、差异化银行风险监管：对**小规模、城商行、农商行**实施更有针对性的监管，引导其优化资产结构、控制对地方政府相关项目的风险暴露。\n' +
    '五、提升银行项目识别能力：中小银行参与专项债配套融资时，**不应仅依赖政府信用**，应重点评估项目现金流、还款来源、产业支撑能力，加强授信集中度管理。\n' +
    '六、完善政策效果评估体系：将**金融风险指标**纳入地方债务治理框架，跟踪项目收益实现、综合偿债能力、银行资产质量变化，建立财政—金融部门数据共享与风险预警机制。',
  'future':
    '样本期受数据可得性约束，2024 年数据可能存在更新滞后。\n' +
    '微观层面**银行—项目对应数据**缺失，难以直接刻画单家银行对单一专项债项目的风险敞口。\n' +
    '省级面板设定下，**个体异质性识别有限**，部分小区域特征被聚合掩盖。\n' +
    '未来可结合项目层数据深入研究单一项目偿付能力对银行风险的微观传导。\n' +
    '可进一步利用**自然实验**（如增量补充资本金试点）缓解内生性，识别因果关系。'
};

// -------- 工具函数 --------
function $(id) { return document.getElementById(id); }
function setVal(key, val) {
  const el = $('f-' + key);
  if (el) el.value = val;
}
function applyFormData(data) {
  Object.entries(data).forEach(([k, v]) => setVal(k, v));
}
function getVal(key) {
  const el = $('f-' + key);
  return el ? el.value.trim() : '';
}
function getLines(key) {
  return getVal(key)
    .split('\n')
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

// 把表单转为 PPT 数据对象
function collectData() {
  return {
    titleCn:    getVal('title-cn'),
    subtitleCn: getVal('subtitle-cn'),
    titleEn:    getVal('title-en'),
    subtitleEn: getVal('subtitle-en'),
    faculty:    getVal('faculty'),
    author:     getVal('author'),
    advisor:    getVal('advisor'),
    date:       getVal('date'),

    background:   getVal('background'),
    questions:    getLines('question'),
    contents:     getLines('content'),
    significance: getLines('significance'),
    innovation:   getLines('innovation'),

    lit1: getLines('lit-1'),
    lit2: getLines('lit-2'),
    lit3: getLines('lit-3'),
    lit4: getLines('lit-4'),

    instIntro:  getVal('inst-intro'),
    instStages: getLines('inst-stages').map(l => {
      const parts = l.split('|').map(p => p.trim());
      return { year: parts[0] || '', name: parts[1] || '', desc: parts[2] || '' };
    }),

    h1: getVal('h1'),
    h2: getVal('h2'),
    samplePeriod: getVal('sample-period'),
    sampleSize:   getVal('sample-size'),
    dataSource:   getVal('data-source'),
    dataMethod:   getVal('data-method'),
    vars: getLines('vars').map(l => {
      const parts = l.split('|').map(p => p.trim());
      return { type: parts[0] || '', name: parts[1] || '', method: parts[2] || '' };
    }),
    eq1: getVal('eq1'),
    eq2: getVal('eq2'),

    desc: getLines('desc').map(l => l.split('|').map(p => p.trim())),
    reg:  getLines('reg').map(l => l.split('|').map(p => p.trim())),
    regConcl: getVal('reg-concl'),
    mech: getLines('mech'),
    robust: getLines('robust'),
    endo: getLines('endo'),
    hetero: getLines('hetero'),

    concl:  getLines('concl'),
    policy: getLines('policy'),
    future: getLines('future'),
  };
}

// -------- 按钮事件 --------
function loadDemo() {
  applyFormData(DEMO_DATA);
}
function clearAll() {
  document.querySelectorAll('input[type="text"], textarea').forEach(el => el.value = '');
  setUploadStatus('支持 .doc / .docx，当前使用 mock 分析填充');
}

function setUploadStatus(message, type = 'idle') {
  const el = $('word-status');
  const card = document.querySelector('.upload-card');
  if (el) el.textContent = message;
  if (card) {
    card.classList.remove('is-idle', 'is-working', 'is-success', 'is-error');
    card.classList.add('is-' + type);
  }
}

function isWordFile(file) {
  if (!file) return false;
  const name = file.name.toLowerCase();
  return name.endsWith('.doc') || name.endsWith('.docx');
}

async function handleWordFile(file) {
  if (!isWordFile(file)) {
    setUploadStatus('请上传 .doc 或 .docx 格式的 Word 文档。', 'error');
    return;
  }
  if (typeof window.callLLMForDocumentAnalysis !== 'function') {
    setUploadStatus('分析模块未加载，请检查 mock_analyzer.js。', 'error');
    return;
  }

  setUploadStatus(`正在分析：${file.name}`, 'working');
  try {
    const analysis = await window.callLLMForDocumentAnalysis(file, {
      mode: 'mock',
      targetSchema: 'zju-ppt-form-v1',
    });
    applyFormData(analysis);
    setUploadStatus(`已填充：${file.name}（mock 分析）`, 'success');
    const firstField = $('f-title-cn');
    if (firstField) firstField.focus({ preventScroll: true });
  } catch (err) {
    console.error(err);
    setUploadStatus('分析失败：' + (err.message || err), 'error');
  }
}

function bindWordUpload() {
  const dropzone = $('word-dropzone');
  const fileInput = $('word-file');
  const uploadBtn = $('btn-upload-word');
  if (!dropzone || !fileInput || !uploadBtn) return;

  const openPicker = () => fileInput.click();
  uploadBtn.addEventListener('click', openPicker);
  dropzone.addEventListener('click', (event) => {
    if (event.target !== uploadBtn && event.target !== fileInput) openPicker();
  });
  dropzone.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPicker();
    }
  });

  fileInput.addEventListener('change', () => {
    const file = fileInput.files && fileInput.files[0];
    handleWordFile(file);
    fileInput.value = '';
  });

  ['dragenter', 'dragover'].forEach((eventName) => {
    dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropzone.classList.add('is-dragover');
    });
  });
  ['dragleave', 'drop'].forEach((eventName) => {
    dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropzone.classList.remove('is-dragover');
    });
  });
  dropzone.addEventListener('drop', (event) => {
    const file = event.dataTransfer && event.dataTransfer.files[0];
    handleWordFile(file);
  });
}

async function generate() {
  const overlay = $('overlay');
  overlay.classList.remove('hidden');
  try {
    const data = collectData();
    if (!data.titleCn) {
      alert('请至少填写论文标题。');
      overlay.classList.add('hidden');
      return;
    }
    // generator.js 暴露的全局
    await window.generatePPT(data);
  } catch (err) {
    console.error(err);
    alert('生成出错：' + (err.message || err));
  } finally {
    overlay.classList.add('hidden');
  }
}

// -------- 绑定 --------
document.addEventListener('DOMContentLoaded', () => {
  bindWordUpload();
  $('btn-load-demo').addEventListener('click', loadDemo);
  $('btn-clear').addEventListener('click', clearAll);
  $('btn-generate').addEventListener('click', generate);
  $('btn-generate-2').addEventListener('click', generate);

  // 首次访问自动填入示例，方便预览
  if (!localStorage_safe_get('zju_ppt_visited')) {
    loadDemo();
    localStorage_safe_set('zju_ppt_visited', '1');
  }
});

// 兼容沙盒环境（避免 localStorage 抛错）
function localStorage_safe_get(k) {
  try { return localStorage.getItem(k); } catch { return null; }
}
function localStorage_safe_set(k, v) {
  try { localStorage.setItem(k, v); } catch { /* ignore */ }
}
