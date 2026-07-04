(function () {
  'use strict';

  function cleanFileName(file) {
    var name = file && typeof file.name === 'string' ? file.name : '未命名文档.docx';
    return name.trim() || '未命名文档.docx';
  }

  function removeExtension(name) {
    return name.replace(/\.[^.]+$/, '');
  }

  function readableName(name) {
    return removeExtension(name)
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function inferTopic(file) {
    var raw = readableName(cleanFileName(file));
    var topic = raw
      .replace(/(毕业论文|开题报告|答辩稿|终稿|初稿|论文|文档)$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return topic || raw || '研究主题';
  }

  function formatBytes(size) {
    var bytes = Number(size);
    if (!Number.isFinite(bytes) || bytes < 0) return '未知大小';
    if (bytes < 1024) return Math.round(bytes) + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  }

  function documentType(file) {
    var type = file && typeof file.type === 'string' && file.type.trim()
      ? file.type.trim()
      : 'application/octet-stream';
    if (/word|document|officedocument/i.test(type)) return 'Word 文档';
    if (/pdf/i.test(type)) return 'PDF 文档';
    if (/text/i.test(type)) return '文本文件';
    return type;
  }

  function currentDateCn() {
    var now = new Date();
    return now.getFullYear() + ' 年 ' + (now.getMonth() + 1) + ' 月';
  }

  function analyzeWordDocumentMock(file) {
    var safeFile = file || {};
    var fileName = cleanFileName(safeFile);
    var topic = inferTopic(safeFile);
    var sizeText = formatBytes(safeFile.size);
    var typeText = documentType(safeFile);

    return {
      'title-cn': topic,
      'subtitle-cn': '——基于上传文档 "' + fileName + '" 的演示分析',
      'title-en': 'Mock Analysis of ' + topic,
      'subtitle-en': 'Generated from browser-side file metadata',
      'faculty': '经济学院金融学系',
      'author': '待填写',
      'advisor': '待填写',
      'date': currentDateCn(),

      'background':
        '本演示基于浏览器端 File 对象生成，不读取文档正文，仅使用文件名、大小和类型形成可预览的答辩材料结构。' +
        '上传文件为 **' + fileName + '**，文件大小约 **' + sizeText + '**，识别类型为 **' + typeText + '**。' +
        '后续接入真实大模型后，可替换为对论文正文、表格、参考文献与实证结果的完整解析。',
      'question':
        topic + ' 的核心研究问题是什么？\n' +
        '现有文献或实践场景中存在哪些未解决缺口？\n' +
        '文档中的研究设计、数据与结论是否能够支撑主要判断？',
      'content':
        '引言与研究背景：说明选题来源与现实意义\n' +
        '文献综述与理论机制：梳理已有研究并提出假设\n' +
        '研究设计：说明样本、变量、模型与数据来源\n' +
        '实证分析：呈现描述统计、基准回归与稳健性检验\n' +
        '结论与政策建议：总结发现并提出后续方向',
      'significance':
        '理论意义：围绕 **' + topic + '** 构建可检验的研究框架，帮助识别已有研究中的边界与缺口。\n' +
        '方法意义：将文档信息转化为结构化 PPT 字段，便于后续生成答辩材料。\n' +
        '实践意义：为论文修改、答辩准备和导师沟通提供一版可快速迭代的草稿。',
      'innovation':
        '研究视角创新：从上传文档标题中提取主题，自动生成一套答辩叙事框架。\n' +
        '流程创新：将文档分析结果直接映射到 PPT 表单字段，减少重复录入。\n' +
        '扩展创新：保留大模型 API 替换点，后续可接入真实正文解析与证据抽取。',

      'lit-1':
        '相关研究通常从理论机制、经验证据与政策含义三个角度讨论 **' + topic + '**。\n' +
        '已有文献为变量选择、模型设定和机制分析提供了基础。\n' +
        '但不同样本、时期和测度方式可能导致结论差异。\n' +
        '本研究需要进一步明确相对于既有研究的边际贡献。',
      'lit-2':
        '围绕研究对象的制度背景和现实约束，文献强调外部环境变化会影响主体行为。\n' +
        '部分研究关注直接影响，部分研究关注间接传导机制。\n' +
        '后续可从上传正文中提取关键作者、年份和观点，形成更精确的综述。',
      'lit-3':
        '方法类文献为样本筛选、变量构造和识别策略提供参考。\n' +
        '稳健性检验、异质性分析和内生性处理是论文答辩中的重点问题。\n' +
        '真实解析阶段应优先校验模型公式、变量口径和数据来源一致性。',
      'lit-4':
        '当前 mock 结果仅用于演示字段映射，不代表真实文献结论。\n' +
        '接入大模型后，应根据文档正文抽取研究缺口、理论贡献和参考文献证据。\n' +
        '最终 PPT 需要保留作者人工复核与修改空间。\n' +
        '本演示先保证生成链路可用，再逐步提升分析质量。',

      'inst-intro':
        '制度背景部分建议按「背景起点 -> 政策演进 -> 约束变化 -> 研究切入」的顺序组织。',
      'inst-stages':
        '阶段一 | 背景识别 | 从文件名与摘要中定位研究主题和现实问题\n' +
        '阶段二 | 机制整理 | 提炼核心变量、影响路径和研究假设\n' +
        '阶段三 | 实证检验 | 对照样本、变量、模型与结果表\n' +
        '阶段四 | 结论凝练 | 将实证发现转化为答辩表达与政策建议',

      'h1': 'H1：' + topic + ' 与核心结果变量之间存在显著关系，具体方向需要结合正文模型与回归结果确认。',
      'h2': 'H2：外部环境或调节变量会影响 ' + topic + ' 的作用强度，可能形成异质性或机制差异。',
      'sample-period': '待从文档正文识别',
      'sample-size': '待从样本说明或描述统计表识别',
      'data-source': '待从数据来源章节识别',
      'data-method': '待从研究设计章节识别；当前 mock 仅使用文件元数据',
      'vars':
        '被解释变量 | Outcome | 待从正文变量定义表识别\n' +
        '核心解释变量 | CoreVar | 与 ' + topic + ' 相关的核心变量\n' +
        '机制变量 | Mechanism | 待从理论机制或调节效应章节识别\n' +
        '控制变量 | Controls | 待从模型设定中提取',
      'eq1': 'Outcome_{i,t} = alpha + beta * CoreVar_{i,t} + gamma * Controls_{i,t} + FE + epsilon_{i,t}',
      'eq2': 'Outcome_{i,t} = alpha + beta * CoreVar_{i,t} + theta * Mechanism_{i,t} + gamma * Controls_{i,t} + FE + epsilon_{i,t}',

      'desc':
        'File Size | ' + sizeText + ' | -- | -- | --\n' +
        'File Type | ' + typeText + ' | -- | -- | --\n' +
        'Topic Length | ' + topic.length + ' | -- | -- | --\n' +
        'Mock Confidence | 0.60 | -- | -- | --\n' +
        'Fields Generated | 38 | -- | -- | --',
      'reg':
        'CoreVar | 待识别 | 待识别 | 待识别 | 待识别\n' +
        'Controls | 待识别 | 待识别 | 待识别 | 待识别\n' +
        'Fixed Effects | 待识别 | 待识别 | 待识别 | 待识别\n' +
        'N | 待识别 | 待识别 | 待识别 | 待识别\n' +
        'Adj.R2 | 待识别 | 待识别 | 待识别 | 待识别',
      'reg-concl':
        '当前 mock 未读取正文，无法判断回归方向与显著性；真实接入后应从结果表中抽取核心系数、显著性和经济含义。',
      'mech':
        '机制检验需要确认理论路径、机制变量和交互项设置。\n' +
        '建议优先检查正文是否清楚解释变量之间的传导关系。\n' +
        '真实解析阶段可自动标记显著系数和机制成立条件。',
      'robust':
        '稳健性检验建议覆盖替换变量、替换样本、替换模型和极端值处理。\n' +
        '当前 mock 仅提示检查项，不替代正文证据。\n' +
        '生成 PPT 前应人工核对稳健性结果是否支持主结论。',
      'endo':
        '内生性处理建议检查反向因果、遗漏变量和测量误差。\n' +
        '若文档包含工具变量、DID 或滞后项设计，应在答辩中单独解释识别逻辑。\n' +
        '当前 mock 未能判断识别策略有效性。',
      'hetero':
        '异质性分析可按地区、主体类型、规模、时期或政策强度分组。\n' +
        '建议将最有解释力的一组异质性结果放入主展示页。\n' +
        '真实解析阶段应从正文表格中抽取分组结论。',

      'concl':
        '本文围绕 **' + topic + '** 构建了可用于答辩展示的初步框架。\n' +
        '当前版本基于文件元数据生成，尚未读取真实正文内容。\n' +
        '后续接入大模型后，可自动提取摘要、变量、模型、结果和政策建议。\n' +
        '最终结论需要以论文正文、数据表和作者确认内容为准。',
      'policy':
        '一、优先补全文档中的研究问题、数据来源与核心结果。\n' +
        '二、将实证发现转化为可答辩的结论表达，避免只罗列表格。\n' +
        '三、对政策建议和研究不足进行人工复核，确保与正文证据一致。\n' +
        '四、在真实 API 接入后保留人工编辑入口，避免自动生成内容直接定稿。',
      'future':
        '当前 mock 未解析正文、图表和参考文献。\n' +
        '后续可接入文档解析、OCR、表格识别和大模型摘要能力。\n' +
        '建议增加字段置信度、证据来源定位和用户确认机制。\n' +
        '可进一步支持多版本分析结果对比与一键回填表单。'
    };
  }

  function callLLMForDocumentAnalysis(file, options) {
    void options;
    // Future replacement point:
    // Replace this mock return with a real API call that uploads/extracts the
    // document content, asks the LLM to produce DEMO_DATA-compatible fields,
    // and returns the validated object.
    return analyzeWordDocumentMock(file);
  }

  window.analyzeWordDocumentMock = analyzeWordDocumentMock;
  window.callLLMForDocumentAnalysis = callLLMForDocumentAnalysis;
})();
