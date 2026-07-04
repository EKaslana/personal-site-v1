/* ==========================================================================
 * 浙大答辩 PPT 生成器
 * 使用 PptxGenJS 在浏览器端生成符合浙大模板规范的 .pptx 文件
 *
 * 设计常量：
 *   - 浙大蓝 #003F88 / 深蓝 #1F3864 / 米色 #D0B296 / 浅蓝 #D9E5F2
 *   - 16:9 画布 13.333 × 7.5 英寸
 *   - 左侧蓝色侧边栏 2.2 英寸（封面/目录/结束页除外）
 *   - 中文：微软雅黑（fallback 雅黑），英文：Arial
 *   - ❑ 项目符号、五边形蓝箭头小标题、浅蓝色假设/结论框
 * ========================================================================== */

(function () {
  /* ---------- 配色 ---------- */
  const ZJU_BLUE     = '003F88';
  const ZJU_BLUE_DK  = '1F3864';
  const BEIGE        = 'D0B296';
  const LIGHT_BLUE   = 'D9E5F2';
  const HL_BLUE      = '003F88';
  const TEXT_DARK    = '262626';
  const TEXT_GRAY    = '595959';
  const WHITE        = 'FFFFFF';

  /* ---------- 字体 ---------- */
  const FONT_CN = '微软雅黑';
  const FONT_EN = 'Arial';

  /* ---------- 画布 ---------- */
  const SLIDE_W    = 13.333;
  const SLIDE_H    = 7.5;
  const SIDEBAR_W  = 2.2;
  const CONTENT_X  = SIDEBAR_W + 0.35;
  const CONTENT_W  = SLIDE_W - CONTENT_X - 0.5;

  const CHAPTERS = ['绪论', '文献综述', '制度背景', '研究设计', '实证分析', '结论与展望'];

  /* ============================================================
   * 工具函数
   * ============================================================ */

  // 公式中的 _{xxx} 转 Unicode 下标，^{xxx} 转上标
  const SUB_MAP = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ', 'k': 'ₖ',
    'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ', 'p': 'ₚ',
    'r': 'ᵣ', 's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ', 'v': 'ᵥ', 'x': 'ₓ',
    ',': ',', '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
  };
  const SUP_MAP = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
  };
  function toScript(str, map) {
    return str.split('').map(ch => map[ch] || ch).join('');
  }
  function formatEquation(eq) {
    if (!eq) return '';
    // 先处理 _{...} 和 ^{...}。允许嵌套逗号、字母、数字。
    let out = eq.replace(/_\{([^}]+)\}/g, (_, g) => toScript(g, SUB_MAP));
    out = out.replace(/\^\{([^}]+)\}/g, (_, g) => toScript(g, SUP_MAP));
    // 单字符下标上标：X_a → X<a下标>
    out = out.replace(/_([a-zA-Z0-9])/g, (_, g) => toScript(g, SUB_MAP));
    out = out.replace(/\^([a-zA-Z0-9])/g, (_, g) => toScript(g, SUP_MAP));
    return out;
  }

  // 把含 **粗体** 标记的字符串解析为 PptxGenJS 富文本数组
  // 加粗部分会高亮为 HL_BLUE
  function parseRich(text, baseOpts) {
    if (!text) return [{ text: '', options: baseOpts }];
    const parts = [];
    const re = /\*\*([^*]+)\*\*/g;
    let last = 0, m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) {
        parts.push({ text: text.slice(last, m.index), options: { ...baseOpts } });
      }
      parts.push({
        text: m[1],
        options: { ...baseOpts, bold: true, color: HL_BLUE },
      });
      last = re.lastIndex;
    }
    if (last < text.length) {
      parts.push({ text: text.slice(last), options: { ...baseOpts } });
    }
    return parts;
  }

  // 添加 ❑ 项目符号列表（每条可带粗体标记）
  function addBulletList(slide, x, y, w, h, items, opts) {
    opts = opts || {};
    const size = opts.size || 14;
    const lineSpacing = opts.lineSpacing || (size * 1.5);
    const paraSpaceAfter = opts.paraSpaceAfter == null ? 8 : opts.paraSpaceAfter;

    const richParas = [];
    items.forEach((line, idx) => {
      // 每条以 ❑ 开头
      const para = [
        { text: '❑  ', options: { fontFace: FONT_CN, fontSize: size, bold: false, color: ZJU_BLUE } },
        ...parseRich(line, { fontFace: FONT_CN, fontSize: size, color: TEXT_DARK }),
      ];
      // 段落级控制
      para[0].options.breakLine = false;
      // 最后一段不加间距
      if (idx < items.length - 1) {
        para[para.length - 1].options.breakLine = true;
        para[para.length - 1].options.paraSpaceAfter = paraSpaceAfter;
      }
      richParas.push(...para);
    });

    slide.addText(richParas, {
      x, y, w, h,
      valign: 'top',
      lineSpacingMultiple: 1.4,
      margin: 0,
      isTextBox: true,
    });
  }

  // 蓝色五边形箭头小标题（▶ 形状） —— 用 chevron 朝右更像真实箭头标牌
  function addArrowTitle(slide, x, y, text, opts) {
    opts = opts || {};
    const w = opts.w || 5.5;
    const h = opts.h || 0.45;
    // chevron 形状朝右像旗帜/箭头标签
    slide.addShape('chevron', {
      x, y, w, h,
      fill: { color: ZJU_BLUE },
      line: { color: ZJU_BLUE, width: 0 },
    });
    // 文字放在矩形主体内（左侧大块），留出右侧 chevron 尖端
    slide.addText(text, {
      x: x + 0.2, y, w: w - 0.6, h,
      fontFace: FONT_CN, fontSize: opts.size || 16, bold: true, color: WHITE,
      valign: 'middle', align: 'left', margin: 0,
    });
  }

  // 侧边栏（蓝色背景 + logo + 6 章导航 + 当前章高亮）
  function addSidebar(slide, currentChapterIdx) {
    // 蓝色底
    slide.addShape('rect', {
      x: 0, y: 0, w: SIDEBAR_W, h: SLIDE_H,
      fill: { color: ZJU_BLUE },
      line: { type: 'none' },
    });

    // 顶部 logo 区域：白色圆角底 + 蓝色 logo（避免蓝色 logo 在蓝色侧栏上看不见）
    slide.addShape('roundRect', {
      x: 0.2, y: 0.3, w: SIDEBAR_W - 0.4, h: 0.7,
      fill: { color: WHITE }, line: { type: 'none' },
      rectRadius: 0.06,
    });
    if (window.ZJU_ASSETS && window.ZJU_ASSETS.logo) {
      slide.addImage({
        data: window.ZJU_ASSETS.logo,
        x: 0.3, y: 0.4, w: SIDEBAR_W - 0.6, h: 0.5,
      });
    }

    // logo 下方装饰横线
    slide.addShape('rect', {
      x: 0.3, y: 1.15, w: SIDEBAR_W - 0.6, h: 0.02,
      fill: { color: BEIGE }, line: { type: 'none' },
    });

    // 章节导航
    const startY = 1.6;
    const gapY = 0.7;
    for (let i = 0; i < CHAPTERS.length; i++) {
      const cy = startY + i * gapY;
      const isCurrent = (i === currentChapterIdx);

      // 章节编号 01-06
      slide.addText(`0${i + 1}`, {
        x: 0.25, y: cy, w: 0.55, h: 0.5,
        fontFace: FONT_EN, fontSize: 18, bold: true,
        color: isCurrent ? BEIGE : 'A8B8D0',
        valign: 'middle', align: 'left', margin: 0,
      });

      // 章节中文名
      slide.addText(CHAPTERS[i], {
        x: 0.8, y: cy, w: 1.3, h: 0.5,
        fontFace: FONT_CN, fontSize: 13,
        bold: isCurrent, color: WHITE,
        valign: 'middle', align: 'left', margin: 0,
      });

      // 高亮三角（当前章）
      if (isCurrent) {
        slide.addShape('triangle', {
          x: SIDEBAR_W - 0.05, y: cy + 0.13, w: 0.18, h: 0.24,
          fill: { color: BEIGE }, line: { type: 'none' },
          rotate: 270, // 指向左
        });
      }
    }

    // 底部页脚标识
    slide.addText('浙江大学  ZHEJIANG UNIVERSITY', {
      x: 0.15, y: SLIDE_H - 0.55, w: SIDEBAR_W - 0.3, h: 0.3,
      fontFace: FONT_CN, fontSize: 9,
      color: 'A8B8D0', align: 'center', valign: 'middle', margin: 0,
    });
  }

  // 正文页头（章号 + 章名 + 副标题 + 下划装饰）
  function addPageHeader(slide, chapterIdx, subTitle) {
    const x = CONTENT_X;
    // 章号
    slide.addText(`0${chapterIdx + 1}`, {
      x, y: 0.35, w: 0.8, h: 0.6,
      fontFace: FONT_EN, fontSize: 32, bold: true, color: ZJU_BLUE,
      valign: 'middle', margin: 0,
    });
    // 章名
    slide.addText(CHAPTERS[chapterIdx], {
      x: x + 0.85, y: 0.4, w: 3.5, h: 0.55,
      fontFace: FONT_CN, fontSize: 22, bold: true, color: ZJU_BLUE,
      valign: 'middle', margin: 0,
    });
    // 副标题（蓝色五边形箭头）
    if (subTitle) {
      addArrowTitle(slide, x, 1.1, subTitle, { w: 4.2, h: 0.45, size: 15 });
    }
    // 底部细米色装饰线
    slide.addShape('rect', {
      x, y: 1.0, w: CONTENT_W, h: 0.02,
      fill: { color: BEIGE }, line: { type: 'none' },
    });
  }

  // 浅蓝色假设/结论框
  function addLightBlueBox(slide, x, y, w, h, label, content) {
    slide.addShape('roundRect', {
      x, y, w, h,
      fill: { color: LIGHT_BLUE },
      line: { color: ZJU_BLUE, width: 0.75 },
      rectRadius: 0.05,
    });
    const parts = [];
    if (label) {
      parts.push({ text: label + '  ', options: { fontFace: FONT_CN, fontSize: 14, bold: true, color: ZJU_BLUE } });
    }
    const rich = parseRich(content, { fontFace: FONT_CN, fontSize: 13, color: TEXT_DARK });
    parts.push(...rich);
    slide.addText(parts, {
      x: x + 0.2, y: y + 0.1, w: w - 0.4, h: h - 0.2,
      valign: 'middle', lineSpacingMultiple: 1.4, margin: 0,
    });
  }

  /* ============================================================
   * 各类 Slide 构造
   * ============================================================ */

  // 1) 封面
  function addCover(pptx, data) {
    const s = pptx.addSlide();
    s.background = { color: 'F5F8FC' };

    // 远山背景（覆盖整页作为米色/水墨山水）
    if (window.ZJU_ASSETS && window.ZJU_ASSETS.bg) {
      s.addImage({
        data: window.ZJU_ASSETS.bg,
        x: 0, y: 0, w: SLIDE_W, h: SLIDE_H,
        sizing: { type: 'cover', w: SLIDE_W, h: SLIDE_H },
      });
      // 上半部白色半透明遮罩，让 logo 区域清爽
      s.addShape('rect', {
        x: 0, y: 0, w: SLIDE_W, h: 2.1,
        fill: { color: 'FFFFFF', transparency: 25 },
        line: { type: 'none' },
      });
    }

    // 顶部 logo
    if (window.ZJU_ASSETS && window.ZJU_ASSETS.logo) {
      const logoW = 4.2;
      s.addImage({
        data: window.ZJU_ASSETS.logo,
        x: (SLIDE_W - logoW) / 2, y: 0.55, w: logoW, h: 1.0,
      });
    }

    // 米色装饰线
    s.addShape('rect', {
      x: 0.6, y: 2.2, w: 12.1, h: 0.04,
      fill: { color: BEIGE }, line: { type: 'none' },
    });

    // 深蓝大色块（标题区）
    s.addShape('rect', {
      x: 0.6, y: 3.0, w: 12.1, h: 2.0,
      fill: { color: ZJU_BLUE_DK }, line: { type: 'none' },
    });

    // 中文主标题
    s.addText(data.titleCn || '论文题目', {
      x: 0.8, y: 3.15, w: 11.7, h: 1.0,
      fontFace: FONT_CN, fontSize: 36, bold: true, color: WHITE,
      valign: 'middle', align: 'center', margin: 0,
    });
    // 中文副标题
    if (data.subtitleCn) {
      s.addText(data.subtitleCn, {
        x: 0.8, y: 4.15, w: 11.7, h: 0.6,
        fontFace: FONT_CN, fontSize: 18, color: 'CDDBEE',
        valign: 'middle', align: 'center', margin: 0,
      });
    }

    // 米色装饰线
    s.addShape('rect', {
      x: 0.6, y: 5.05, w: 12.1, h: 0.04,
      fill: { color: BEIGE }, line: { type: 'none' },
    });

    // 英文副标题
    if (data.titleEn) {
      s.addText(data.titleEn, {
        x: 0.8, y: 5.15, w: 11.7, h: 0.5,
        fontFace: FONT_EN, fontSize: 14, italic: true, color: TEXT_GRAY,
        align: 'center', valign: 'middle', margin: 0,
      });
    }

    // 底部信息（学院/作者/导师/日期）
    const infoY = 6.05;
    const cells = [
      ['学院', data.faculty || ''],
      ['作者', data.author || ''],
      ['导师', data.advisor || ''],
      ['日期', data.date || ''],
    ];
    const cellW = 2.6;
    const totalW = cellW * cells.length + 0.3 * (cells.length - 1);
    const startX = (SLIDE_W - totalW) / 2;
    cells.forEach((c, i) => {
      const cx = startX + i * (cellW + 0.3);
      s.addText(c[0], {
        x: cx, y: infoY, w: cellW, h: 0.32,
        fontFace: FONT_CN, fontSize: 11, color: ZJU_BLUE, bold: true,
        align: 'center', valign: 'middle', margin: 0,
      });
      s.addText(c[1], {
        x: cx, y: infoY + 0.32, w: cellW, h: 0.42,
        fontFace: FONT_CN, fontSize: 15, color: TEXT_DARK, bold: true,
        align: 'center', valign: 'middle', margin: 0,
      });
    });
  }

  // 2) 目录页
  function addTOC(pptx) {
    const s = pptx.addSlide();
    s.background = { color: WHITE };

    // 左侧大标题区
    s.addText('目  录', {
      x: 0.8, y: 1.5, w: 5, h: 1.2,
      fontFace: FONT_CN, fontSize: 60, bold: true, color: ZJU_BLUE,
      valign: 'middle', margin: 0,
    });
    s.addText('CONTENTS', {
      x: 0.8, y: 2.7, w: 5, h: 0.4,
      fontFace: FONT_EN, fontSize: 18, color: BEIGE,
      letterSpacing: 4, margin: 0,
    });
    s.addShape('rect', {
      x: 0.8, y: 3.25, w: 1.5, h: 0.05,
      fill: { color: ZJU_BLUE }, line: { type: 'none' },
    });

    // 右侧 6 章网格 (3列 × 2行)——垂直充满整页
    const startX = 5.6;
    const startY = 0.9;
    const cellW = 2.4;
    const cellH = 2.4;
    const gapX = 0.2;
    const gapY = 0.8;

    for (let i = 0; i < CHAPTERS.length; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const cx = startX + col * (cellW + gapX);
      const cy = startY + row * (cellH + gapY);

      // 圆点
      s.addShape('ellipse', {
        x: cx + cellW / 2 - 0.4, y: cy + 0.2, w: 0.8, h: 0.8,
        fill: { color: ZJU_BLUE }, line: { type: 'none' },
      });
      s.addText(`0${i + 1}`, {
        x: cx + cellW / 2 - 0.4, y: cy + 0.2, w: 0.8, h: 0.8,
        fontFace: FONT_EN, fontSize: 22, bold: true, color: WHITE,
        align: 'center', valign: 'middle', margin: 0,
      });

      // 章名
      s.addText(CHAPTERS[i], {
        x: cx, y: cy + 1.15, w: cellW, h: 0.5,
        fontFace: FONT_CN, fontSize: 16, bold: true, color: ZJU_BLUE,
        align: 'center', valign: 'middle', margin: 0,
      });

      // 米色细线
      s.addShape('rect', {
        x: cx + cellW / 2 - 0.35, y: cy + 1.7, w: 0.7, h: 0.03,
        fill: { color: BEIGE }, line: { type: 'none' },
      });
    }
  }

  // 通用：带侧边栏的章节内容页（一个标题 + 一段子主标题 + 项目符号列表）
  function addChapterContent(pptx, chapterIdx, subTitle, items, opts) {
    opts = opts || {};
    const s = pptx.addSlide();
    s.background = { color: WHITE };
    addSidebar(s, chapterIdx);
    addPageHeader(s, chapterIdx, subTitle);
    // 内容区
    const contentY = 1.85;
    const contentH = SLIDE_H - contentY - 0.55;
    if (items && items.length) {
      addBulletList(s, CONTENT_X, contentY, CONTENT_W, contentH, items, {
        size: opts.size || 15,
        paraSpaceAfter: opts.paraSpaceAfter || 8,
      });
    } else if (opts.bodyText) {
      s.addText(parseRich(opts.bodyText, { fontFace: FONT_CN, fontSize: opts.size || 15, color: TEXT_DARK }), {
        x: CONTENT_X, y: contentY, w: CONTENT_W, h: contentH,
        valign: 'top', lineSpacingMultiple: 1.5, margin: 0,
      });
    }
    addPageFooter(s, chapterIdx);
    return s;
  }

  // 页脚
  function addPageFooter(slide, chapterIdx) {
    slide.addText(`${CHAPTERS[chapterIdx]}  |  浙江大学硕士学位论文答辩`, {
      x: CONTENT_X, y: SLIDE_H - 0.4, w: CONTENT_W, h: 0.3,
      fontFace: FONT_CN, fontSize: 9, color: TEXT_GRAY,
      align: 'right', valign: 'middle', margin: 0,
    });
  }

  /* ============================================================
   * 各章正文
   * ============================================================ */

  // 第一章 绪论 (3 页)
  function addChapter1(pptx, data) {
    // 1) 研究背景
    addChapterContent(pptx, 0, '一、研究背景与问题提出', null, {
      bodyText: data.background,
      size: 15,
    });
    // 2) 研究问题 + 主要内容
    {
      const s = pptx.addSlide();
      s.background = { color: WHITE };
      addSidebar(s, 0);
      addPageHeader(s, 0, '二、研究问题与主要内容');
      const colW = (CONTENT_W - 0.3) / 2;
      addArrowTitle(s, CONTENT_X, 1.85, '研究问题', { w: 2.5, h: 0.4, size: 14 });
      addBulletList(s, CONTENT_X, 2.35, colW, 4.5, data.questions || [], { size: 14, paraSpaceAfter: 10 });
      addArrowTitle(s, CONTENT_X + colW + 0.3, 1.85, '主要内容', { w: 2.5, h: 0.4, size: 14 });
      addBulletList(s, CONTENT_X + colW + 0.3, 2.35, colW, 4.5, data.contents || [], { size: 14, paraSpaceAfter: 10 });
      addPageFooter(s, 0);
    }
    // 3) 研究意义与创新点
    {
      const s = pptx.addSlide();
      s.background = { color: WHITE };
      addSidebar(s, 0);
      addPageHeader(s, 0, '三、研究意义与创新点');
      const halfH = (SLIDE_H - 1.85 - 0.55 - 0.3) / 2;
      addArrowTitle(s, CONTENT_X, 1.85, '研究意义', { w: 3.0, h: 0.4, size: 14 });
      addBulletList(s, CONTENT_X, 2.35, CONTENT_W, halfH - 0.5, data.significance || [], { size: 14, paraSpaceAfter: 8 });
      const y2 = 1.85 + halfH + 0.3;
      addArrowTitle(s, CONTENT_X, y2, '创新点', { w: 3.0, h: 0.4, size: 14 });
      addBulletList(s, CONTENT_X, y2 + 0.5, CONTENT_W, halfH - 0.5, data.innovation || [], { size: 14, paraSpaceAfter: 8 });
      addPageFooter(s, 0);
    }
  }

  // 第二章 文献综述 (4 页)
  function addChapter2(pptx, data) {
    const blocks = [
      { sub: '一、政府债务与银行风险',          items: data.lit1 || [] },
      { sub: '二、专项债与资本补充',            items: data.lit2 || [] },
      { sub: '三、政府—银行风险联动',          items: data.lit3 || [] },
      { sub: '四、文献评述与研究缺口',          items: data.lit4 || [] },
    ];
    blocks.forEach(b => addChapterContent(pptx, 1, b.sub, b.items, { size: 14, paraSpaceAfter: 10 }));
  }

  // 第三章 制度背景 (1 页)
  function addChapter3(pptx, data) {
    const s = pptx.addSlide();
    s.background = { color: WHITE };
    addSidebar(s, 2);
    addPageHeader(s, 2, '我国专项债制度演进');

    // 顶部简介
    s.addText(parseRich(data.instIntro || '', { fontFace: FONT_CN, fontSize: 13, color: TEXT_DARK }), {
      x: CONTENT_X, y: 1.85, w: CONTENT_W, h: 0.9,
      valign: 'top', lineSpacingMultiple: 1.4, margin: 0,
    });

    // 阶段卡片（4列）
    const stages = data.instStages || [];
    const startY = 3.0;
    const gapX = 0.15;
    const colW = (CONTENT_W - gapX * (stages.length - 1)) / Math.max(stages.length, 1);
    stages.forEach((st, i) => {
      const cx = CONTENT_X + i * (colW + gapX);
      // 顶部色块（年份）
      s.addShape('rect', {
        x: cx, y: startY, w: colW, h: 0.55,
        fill: { color: ZJU_BLUE }, line: { type: 'none' },
      });
      s.addText(st.year || '', {
        x: cx, y: startY, w: colW, h: 0.55,
        fontFace: FONT_EN, fontSize: 13, bold: true, color: WHITE,
        align: 'center', valign: 'middle', margin: 0,
      });
      // 阶段名
      s.addShape('rect', {
        x: cx, y: startY + 0.55, w: colW, h: 0.6,
        fill: { color: LIGHT_BLUE }, line: { type: 'none' },
      });
      s.addText(st.name || '', {
        x: cx + 0.1, y: startY + 0.55, w: colW - 0.2, h: 0.6,
        fontFace: FONT_CN, fontSize: 13, bold: true, color: ZJU_BLUE,
        align: 'center', valign: 'middle', margin: 0,
      });
      // 描述
      s.addShape('rect', {
        x: cx, y: startY + 1.15, w: colW, h: 2.2,
        fill: { color: 'F5F8FC' },
        line: { color: LIGHT_BLUE, width: 0.5 },
      });
      s.addText(st.desc || '', {
        x: cx + 0.15, y: startY + 1.25, w: colW - 0.3, h: 2.0,
        fontFace: FONT_CN, fontSize: 11, color: TEXT_DARK,
        valign: 'top', lineSpacingMultiple: 1.4, margin: 0,
      });
    });

    addPageFooter(s, 2);
  }

  // 第四章 研究设计 (4 页)
  function addChapter4(pptx, data) {
    // 1) 研究假设
    {
      const s = pptx.addSlide();
      s.background = { color: WHITE };
      addSidebar(s, 3);
      addPageHeader(s, 3, '一、研究假设');
      addLightBlueBox(s, CONTENT_X, 2.1, CONTENT_W, 1.6, 'H1', data.h1 || '');
      addLightBlueBox(s, CONTENT_X, 4.0, CONTENT_W, 1.6, 'H2', data.h2 || '');
      addPageFooter(s, 3);
    }
    // 2) 样本与数据
    {
      const s = pptx.addSlide();
      s.background = { color: WHITE };
      addSidebar(s, 3);
      addPageHeader(s, 3, '二、样本与数据来源');
      const rows = [
        ['样本期间', data.samplePeriod || ''],
        ['样本范围', data.sampleSize || ''],
        ['数据来源', data.dataSource || ''],
        ['处理方法', data.dataMethod || ''],
      ];
      const startY = 2.1;
      const rowH = 0.85;
      rows.forEach((r, i) => {
        const ry = startY + i * (rowH + 0.15);
        s.addShape('rect', {
          x: CONTENT_X, y: ry, w: 2.2, h: rowH,
          fill: { color: ZJU_BLUE }, line: { type: 'none' },
        });
        s.addText(r[0], {
          x: CONTENT_X, y: ry, w: 2.2, h: rowH,
          fontFace: FONT_CN, fontSize: 14, bold: true, color: WHITE,
          align: 'center', valign: 'middle', margin: 0,
        });
        s.addShape('rect', {
          x: CONTENT_X + 2.2, y: ry, w: CONTENT_W - 2.2, h: rowH,
          fill: { color: 'F5F8FC' },
          line: { color: LIGHT_BLUE, width: 0.5 },
        });
        s.addText(parseRich(r[1], { fontFace: FONT_CN, fontSize: 13, color: TEXT_DARK }), {
          x: CONTENT_X + 2.4, y: ry, w: CONTENT_W - 2.4, h: rowH,
          valign: 'middle', margin: 0,
        });
      });
      addPageFooter(s, 3);
    }
    // 3) 变量定义表
    {
      const s = pptx.addSlide();
      s.background = { color: WHITE };
      addSidebar(s, 3);
      addPageHeader(s, 3, '三、变量定义');
      const headerRow = [
        { text: '变量类型', options: { bold: true, color: WHITE, fill: { color: ZJU_BLUE }, align: 'center', valign: 'middle' } },
        { text: '变量名称', options: { bold: true, color: WHITE, fill: { color: ZJU_BLUE }, align: 'center', valign: 'middle' } },
        { text: '度量方法', options: { bold: true, color: WHITE, fill: { color: ZJU_BLUE }, align: 'center', valign: 'middle' } },
      ];
      const dataRows = (data.vars || []).map(v => [
        { text: v.type, options: { color: ZJU_BLUE, bold: true, align: 'left', valign: 'middle' } },
        { text: v.name, options: { color: TEXT_DARK, align: 'left', valign: 'middle' } },
        { text: v.method, options: { color: TEXT_DARK, align: 'left', valign: 'middle' } },
      ]);
      s.addTable([headerRow, ...dataRows], {
        x: CONTENT_X, y: 1.85, w: CONTENT_W,
        colW: [2.2, 2.0, CONTENT_W - 4.2],
        fontFace: FONT_CN, fontSize: 12,
        rowH: 0.5,
        border: { type: 'solid', pt: 0.5, color: 'BFD3E6' },
      });
      addPageFooter(s, 3);
    }
    // 4) 模型设定（公式 4-1、4-2）
    {
      const s = pptx.addSlide();
      s.background = { color: WHITE };
      addSidebar(s, 3);
      addPageHeader(s, 3, '四、模型设定');

      addArrowTitle(s, CONTENT_X, 1.85, '基准模型 4-1', { w: 3.0, h: 0.4, size: 14 });
      s.addShape('rect', {
        x: CONTENT_X, y: 2.35, w: CONTENT_W, h: 0.85,
        fill: { color: LIGHT_BLUE }, line: { color: ZJU_BLUE, width: 0.75 },
      });
      s.addText(formatEquation(data.eq1 || ''), {
        x: CONTENT_X + 0.2, y: 2.35, w: CONTENT_W - 0.4, h: 0.85,
        fontFace: FONT_EN, fontSize: 18, color: ZJU_BLUE_DK,
        align: 'center', valign: 'middle', margin: 0, italic: true,
      });

      addArrowTitle(s, CONTENT_X, 3.5, '机制模型 4-2', { w: 3.0, h: 0.4, size: 14 });
      s.addShape('rect', {
        x: CONTENT_X, y: 4.0, w: CONTENT_W, h: 1.0,
        fill: { color: LIGHT_BLUE }, line: { color: ZJU_BLUE, width: 0.75 },
      });
      s.addText(formatEquation(data.eq2 || ''), {
        x: CONTENT_X + 0.2, y: 4.0, w: CONTENT_W - 0.4, h: 1.0,
        fontFace: FONT_EN, fontSize: 16, color: ZJU_BLUE_DK,
        align: 'center', valign: 'middle', margin: 0, italic: true,
      });

      // 说明
      s.addText([
        { text: '说明：', options: { fontFace: FONT_CN, fontSize: 13, bold: true, color: ZJU_BLUE } },
        { text: 'λᵢ 为银行个体固定效应，μₜ 为年份固定效应；标准误聚类到银行层面。', options: { fontFace: FONT_CN, fontSize: 13, color: TEXT_DARK } },
      ], {
        x: CONTENT_X, y: 5.3, w: CONTENT_W, h: 0.5,
        valign: 'top', lineSpacingMultiple: 1.4, margin: 0,
      });

      addPageFooter(s, 3);
    }
  }

  // 第五章 实证分析 (6 页)
  function addChapter5(pptx, data) {
    // 1) 描述统计
    {
      const s = pptx.addSlide();
      s.background = { color: WHITE };
      addSidebar(s, 4);
      addPageHeader(s, 4, '一、描述性统计');
      const header = ['变量', '均值', '标准差', '最小值', '最大值'].map(t => ({
        text: t, options: { bold: true, color: WHITE, fill: { color: ZJU_BLUE }, align: 'center', valign: 'middle' },
      }));
      const rows = (data.desc || []).map(r => r.map((c, i) => ({
        text: c,
        options: {
          color: i === 0 ? ZJU_BLUE : TEXT_DARK,
          bold: i === 0,
          align: i === 0 ? 'left' : 'center',
          valign: 'middle',
        },
      })));
      s.addTable([header, ...rows], {
        x: CONTENT_X, y: 1.95, w: CONTENT_W,
        colW: [2.0, (CONTENT_W - 2.0) / 4, (CONTENT_W - 2.0) / 4, (CONTENT_W - 2.0) / 4, (CONTENT_W - 2.0) / 4],
        fontFace: FONT_CN, fontSize: 12,
        rowH: 0.42,
        border: { type: 'solid', pt: 0.5, color: 'BFD3E6' },
      });
      addPageFooter(s, 4);
    }

    // 2) 基准回归
    {
      const s = pptx.addSlide();
      s.background = { color: WHITE };
      addSidebar(s, 4);
      addPageHeader(s, 4, '二、基准回归结果');
      const header = ['变量', '(1) OLS', '(2) +Controls', '(3) +FE', '(4) Full'].map(t => ({
        text: t, options: { bold: true, color: WHITE, fill: { color: ZJU_BLUE }, align: 'center', valign: 'middle' },
      }));
      const rows = (data.reg || []).map(r => r.map((c, i) => ({
        text: c,
        options: {
          color: i === 0 ? ZJU_BLUE : (/\*/.test(c) ? ZJU_BLUE_DK : TEXT_DARK),
          bold: i === 0 || /\*/.test(c),
          align: i === 0 ? 'left' : 'center',
          valign: 'middle',
          fontSize: 10,
        },
      })));
      s.addTable([header, ...rows], {
        x: CONTENT_X, y: 1.85, w: CONTENT_W,
        colW: [1.8, (CONTENT_W - 1.8) / 4, (CONTENT_W - 1.8) / 4, (CONTENT_W - 1.8) / 4, (CONTENT_W - 1.8) / 4],
        fontFace: FONT_CN, fontSize: 10,
        rowH: 0.32,
        border: { type: 'solid', pt: 0.5, color: 'BFD3E6' },
      });
      // 结论框
      addLightBlueBox(s, CONTENT_X, SLIDE_H - 1.4, CONTENT_W, 0.85, '结论', data.regConcl || '');
      addPageFooter(s, 4);
    }

    // 3) 机制分析
    addChapterContent(pptx, 4, '三、机制分析：财政压力调节作用', data.mech || [], { size: 14, paraSpaceAfter: 12 });
    // 4) 稳健性检验
    addChapterContent(pptx, 4, '四、稳健性检验（NPL 替换）', data.robust || [], { size: 13, paraSpaceAfter: 10 });
    // 5) 内生性检验
    addChapterContent(pptx, 4, '五、内生性检验（IV-2SLS）', data.endo || [], { size: 14, paraSpaceAfter: 12 });
    // 6) 异质性分析
    addChapterContent(pptx, 4, '六、异质性分析', data.hetero || [], { size: 14, paraSpaceAfter: 12 });
  }

  // 第六章 结论与展望 (3 页)
  function addChapter6(pptx, data) {
    addChapterContent(pptx, 5, '一、研究结论', data.concl || [], { size: 14, paraSpaceAfter: 12 });
    addChapterContent(pptx, 5, '二、政策建议', data.policy || [], { size: 13, paraSpaceAfter: 8 });
    addChapterContent(pptx, 5, '三、研究不足与展望', data.future || [], { size: 14, paraSpaceAfter: 12 });
  }

  // 结束页
  function addEnding(pptx) {
    const s = pptx.addSlide();
    s.background = { color: ZJU_BLUE_DK };

    if (window.ZJU_ASSETS && window.ZJU_ASSETS.bg) {
      s.addImage({
        data: window.ZJU_ASSETS.bg,
        x: 0, y: SLIDE_H * 0.6, w: SLIDE_W, h: SLIDE_H * 0.4,
        transparency: 60,
      });
    }
    // 白色圆角底 + 蓝色 logo（与侧栏一致）
    const logoBoxW = 4.6;
    s.addShape('roundRect', {
      x: (SLIDE_W - logoBoxW) / 2, y: 1.2, w: logoBoxW, h: 1.2,
      fill: { color: WHITE }, line: { type: 'none' },
      rectRadius: 0.08,
    });
    if (window.ZJU_ASSETS && window.ZJU_ASSETS.logo) {
      s.addImage({
        data: window.ZJU_ASSETS.logo,
        x: (SLIDE_W - 4.0) / 2, y: 1.3, w: 4.0, h: 1.0,
      });
    }
    s.addText('谢  谢  聆  听', {
      x: 1, y: 3.0, w: SLIDE_W - 2, h: 1.2,
      fontFace: FONT_CN, fontSize: 60, bold: true, color: WHITE,
      align: 'center', valign: 'middle', margin: 0,
    });
    s.addText('THANKS FOR YOUR ATTENTION', {
      x: 1, y: 4.2, w: SLIDE_W - 2, h: 0.5,
      fontFace: FONT_EN, fontSize: 16, color: BEIGE,
      align: 'center', valign: 'middle', margin: 0,
    });
    s.addShape('rect', {
      x: SLIDE_W / 2 - 0.75, y: 4.85, w: 1.5, h: 0.04,
      fill: { color: BEIGE }, line: { type: 'none' },
    });
    s.addText('恳请各位老师批评指正', {
      x: 1, y: 5.0, w: SLIDE_W - 2, h: 0.5,
      fontFace: FONT_CN, fontSize: 18, color: 'CDDBEE',
      align: 'center', valign: 'middle', margin: 0,
    });
  }

  /* ============================================================
   * 主入口
   * ============================================================ */
  window.generatePPT = async function (data) {
    if (typeof PptxGenJS === 'undefined') {
      throw new Error('PptxGenJS 未加载，请检查网络');
    }
    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';
    pptx.defineLayout({ name: 'ZJU_169', width: SLIDE_W, height: SLIDE_H });
    pptx.layout = 'ZJU_169';
    pptx.title = data.titleCn || '答辩 PPT';
    pptx.author = data.author || '';
    pptx.company = '浙江大学';

    addCover(pptx, data);
    addTOC(pptx);
    addChapter1(pptx, data);
    addChapter2(pptx, data);
    addChapter3(pptx, data);
    addChapter4(pptx, data);
    addChapter5(pptx, data);
    addChapter6(pptx, data);
    addEnding(pptx);

    const fileName = `浙大答辩_${data.author || 'PPT'}_${new Date().toISOString().slice(0, 10)}.pptx`;
    await pptx.writeFile({ fileName });
    return fileName;
  };
})();
