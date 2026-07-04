from __future__ import annotations

import re
import sys
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION_START
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


TITLE = "浙江大学建校130周年吉祥物投稿草案"
SUBTITLE = "求是鹰·130纪念版"


def set_run_font(run, latin: str = "Calibri", east_asia: str = "等线") -> None:
    run.font.name = latin
    run._element.rPr.rFonts.set(qn("w:ascii"), latin)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), latin)
    run._element.rPr.rFonts.set(qn("w:eastAsia"), east_asia)


def set_paragraph_spacing(paragraph, before=0, after=0, line=1.1) -> None:
    fmt = paragraph.paragraph_format
    fmt.space_before = Pt(before)
    fmt.space_after = Pt(after)
    fmt.line_spacing = line


def clean_inline(text: str) -> str:
    text = re.sub(r"`([^`]+)`", r"\1", text)
    return text.strip()


def add_footer(section) -> None:
    footer = section.footer
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_paragraph_spacing(p, after=0, line=1.0)
    run = p.add_run()
    set_run_font(run)
    run.font.size = Pt(9)
    run.font.color.rgb = RGBColor(110, 110, 110)

    fld_begin = OxmlElement("w:fldChar")
    fld_begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = " PAGE "
    fld_separate = OxmlElement("w:fldChar")
    fld_separate.set(qn("w:fldCharType"), "separate")
    fld_end = OxmlElement("w:fldChar")
    fld_end.set(qn("w:fldCharType"), "end")

    run._r.append(fld_begin)
    run._r.append(instr)
    run._r.append(fld_separate)
    run._r.append(fld_end)


def configure_document(doc: Document) -> None:
    section = doc.sections[0]
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)
    add_footer(section)

    normal = doc.styles["Normal"]
    normal.font.size = Pt(11)
    normal.font.name = "Calibri"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "等线")
    pf = normal.paragraph_format
    pf.space_before = Pt(0)
    pf.space_after = Pt(6)
    pf.line_spacing = 1.1

    for style_name, size, color, before, after in [
        ("Heading 1", 16, RGBColor(46, 116, 181), 16, 8),
        ("Heading 2", 13, RGBColor(46, 116, 181), 12, 6),
        ("Heading 3", 12, RGBColor(31, 77, 120), 8, 4),
    ]:
        style = doc.styles[style_name]
        style.font.name = "Calibri"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:eastAsia"), "等线")
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = color
        fmt = style.paragraph_format
        fmt.space_before = Pt(before)
        fmt.space_after = Pt(after)
        fmt.line_spacing = 1.1


def add_title_block(doc: Document) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(p, after=8, line=1.0)
    run = p.add_run(TITLE)
    set_run_font(run)
    run.font.size = Pt(20)
    run.font.bold = True
    run.font.color.rgb = RGBColor(11, 37, 69)

    p2 = doc.add_paragraph()
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(p2, after=14, line=1.0)
    run = p2.add_run(SUBTITLE)
    set_run_font(run)
    run.font.size = Pt(13)
    run.font.bold = True
    run.font.color.rgb = RGBColor(46, 116, 181)


def add_markdown_content(doc: Document, text: str) -> None:
    for raw_line in text.splitlines():
        line = raw_line.rstrip()
        if not line.strip():
            continue
        if line.startswith("# "):
            continue
        if line.startswith("## "):
            p = doc.add_paragraph(clean_inline(line[3:]), style="Heading 1")
            continue
        if line.startswith("### "):
            p = doc.add_paragraph(clean_inline(line[4:]), style="Heading 2")
            continue
        if line.startswith("- "):
            p = doc.add_paragraph(style="List Bullet")
            p.add_run(clean_inline(line[2:]))
            set_paragraph_spacing(p, after=6, line=1.1)
            for run in p.runs:
                set_run_font(run)
            continue

        p = doc.add_paragraph()
        set_paragraph_spacing(p, after=6, line=1.1)
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        text_line = clean_inline(line)
        # Turn inline hard breaks written with two trailing spaces into real line breaks.
        parts = [part for part in re.split(r" {2,}", text_line) if part]
        for idx, part in enumerate(parts):
            run = p.add_run(part)
            set_run_font(run)
            if idx < len(parts) - 1:
                run.add_break(WD_BREAK.LINE)


def main() -> int:
    if len(sys.argv) != 3:
        print("Usage: build_submission_docx.py <input_md> <output_docx>")
        return 1

    input_md = Path(sys.argv[1])
    output_docx = Path(sys.argv[2])
    text = input_md.read_text(encoding="utf-8")

    doc = Document()
    configure_document(doc)
    add_title_block(doc)
    add_markdown_content(doc, text)
    output_docx.parent.mkdir(parents=True, exist_ok=True)
    doc.save(output_docx)
    print(output_docx)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
