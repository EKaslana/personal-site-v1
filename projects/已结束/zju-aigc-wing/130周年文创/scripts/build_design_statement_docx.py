from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


TITLE = "浙江大学建校130周年吉祥物设计说明"
SUBTITLE = "求是鹰·130纪念版"
META = "投稿附件：名称寓意、性格特征、背景故事、设计理念与AI说明（500-800字）"
ACCENT = RGBColor(11, 37, 69)
MUTED = RGBColor(106, 106, 106)


def set_east_asia_font(run, latin: str = "Calibri", east_asia: str = "等线") -> None:
    run.font.name = latin
    run._element.rPr.rFonts.set(qn("w:ascii"), latin)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), latin)
    run._element.rPr.rFonts.set(qn("w:eastAsia"), east_asia)


def set_para_spacing(paragraph, before=0, after=0, line=1.15) -> None:
    fmt = paragraph.paragraph_format
    fmt.space_before = Pt(before)
    fmt.space_after = Pt(after)
    fmt.line_spacing = line


def configure_styles(doc: Document) -> None:
    section = doc.sections[0]
    section.top_margin = Inches(0.6)
    section.bottom_margin = Inches(0.6)
    section.left_margin = Inches(0.85)
    section.right_margin = Inches(0.85)

    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "等线")
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = RGBColor(0, 0, 0)
    normal_fmt = normal.paragraph_format
    normal_fmt.space_before = Pt(0)
    normal_fmt.space_after = Pt(3)
    normal_fmt.line_spacing = 1.02

    for style_name, size, color, before, after in [
        ("Heading 1", 13, ACCENT, 8, 3),
        ("Heading 2", 11.5, ACCENT, 8, 3),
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
        fmt.line_spacing = 1.0


def add_title_block(doc: Document) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_para_spacing(p, after=1, line=1.0)
    run = p.add_run(TITLE)
    set_east_asia_font(run)
    run.font.size = Pt(17)
    run.font.bold = True
    run.font.color.rgb = ACCENT

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_para_spacing(p, after=1, line=1.0)
    run = p.add_run(SUBTITLE)
    set_east_asia_font(run)
    run.font.size = Pt(11.5)
    run.font.bold = True
    run.font.color.rgb = RGBColor(37, 79, 128)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_para_spacing(p, after=5, line=1.0)
    run = p.add_run(META)
    set_east_asia_font(run)
    run.font.size = Pt(8.5)
    run.font.color.rgb = MUTED


def add_center_image(doc: Document, image_path: Path) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_para_spacing(p, after=3, line=1.0)
    run = p.add_run()
    run.add_picture(str(image_path), width=Inches(4.65))

    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_para_spacing(cap, after=4, line=1.0)
    run = cap.add_run("主视觉图（有背景版）")
    set_east_asia_font(run)
    run.font.size = Pt(9)
    run.font.color.rgb = MUTED


def add_paragraph_block(doc: Document, text: str) -> None:
    p = doc.add_paragraph()
    set_para_spacing(p, after=3, line=1.0)
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    run = p.add_run(text)
    set_east_asia_font(run)
    run.font.size = Pt(10)


def main() -> int:
    base = Path(__file__).resolve().parents[1]
    input_md = base / "求是鹰130纪念版-设计说明-800字内.md"
    image_path = base / "求是鹰130纪念版-主视觉图-有背景版.jpg"
    output_docx = base / "浙江大学建校130周年吉祥物设计说明-求是鹰130纪念版.docx"

    paragraphs: list[str] = []
    for raw in input_md.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or line.startswith("##"):
            continue
        paragraphs.append(line)

    doc = Document()
    configure_styles(doc)
    add_title_block(doc)
    if image_path.exists():
        add_center_image(doc, image_path)

    h = doc.add_paragraph("设计说明", style="Heading 1")
    set_para_spacing(h, before=0, after=3, line=1.0)

    for para in paragraphs:
        add_paragraph_block(doc, para)

    output_docx.parent.mkdir(parents=True, exist_ok=True)
    doc.save(output_docx)
    print(output_docx)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
