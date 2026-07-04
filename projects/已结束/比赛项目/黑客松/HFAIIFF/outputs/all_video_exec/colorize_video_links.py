#!/usr/bin/env python3

from __future__ import annotations

import re
import sys
import zipfile
from io import BytesIO
from xml.etree import ElementTree as ET

NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
XML = "{%s}" % NS
ET.register_namespace("x", NS)

PALETTE = [
    "FF1F5AA6",
    "FFB35A00",
    "FF7C3AED",
    "FFB42318",
    "FF0F766E",
    "FF9333EA",
    "FF2563EB",
    "FFCA8A04",
    "FFBE185D",
    "FF0EA5E9",
    "FF1E7F4F",
]
NOTE_COLOR = "FF6B7280"

ROW_NAME_PATTERN = re.compile(r"^\d{2}[a-z]-([^-]+)-[A-Z]-")
TARGET_COLUMNS = {"F", "G"}


def get_text(cell: ET.Element) -> str:
    value = cell.find(XML + "v")
    if value is not None and value.text is not None:
        return value.text

    inline = cell.find(XML + "is")
    if inline is None:
        return ""

    parts = []
    for node in inline.iter():
        if node.tag == XML + "t" and node.text:
            parts.append(node.text)
    return "".join(parts)


def add_run(parent: ET.Element, text: str, color: str | None = None) -> None:
    if not text:
        return
    run = ET.SubElement(parent, XML + "r")
    if color:
        rpr = ET.SubElement(run, XML + "rPr")
        ET.SubElement(rpr, XML + "color", {"rgb": color})
    t = ET.SubElement(run, XML + "t")
    if text != text.strip() or "  " in text:
        t.set("{http://www.w3.org/XML/1998/namespace}space", "preserve")
    t.text = text


def extract_family(token: str) -> str:
    token = token.strip()
    match = ROW_NAME_PATTERN.match(token)
    if match:
        return match.group(1)
    return token


def split_tokens(raw_text: str) -> list[str]:
    if not raw_text or raw_text == "无":
        return []
    body = raw_text
    if body.startswith("待填："):
        body = body[len("待填：") :]
    tokens = []
    for segment in body.split("；"):
        segment = segment.strip()
        if not segment or segment.startswith("可补"):
            continue
        suffix = " 的出图链接"
        token = segment[: -len(suffix)] if segment.endswith(suffix) else segment
        tokens.append(token)
    return tokens


def build_family_colors(raw_texts: list[str]) -> dict[str, str]:
    color_map: dict[str, str] = {}
    palette_index = 0
    for raw_text in raw_texts:
        for token in split_tokens(raw_text):
            family = extract_family(token)
            if family in color_map:
                continue
            color_map[family] = PALETTE[palette_index % len(PALETTE)]
            palette_index += 1
    return color_map


def rewrite_link_fill(cell: ET.Element, raw_text: str, color_map: dict[str, str]) -> None:
    for child in list(cell):
        cell.remove(child)
    cell.set("t", "inlineStr")
    inline = ET.SubElement(cell, XML + "is")

    if raw_text == "无":
        add_run(inline, raw_text)
        return

    body = raw_text
    if raw_text.startswith("待填："):
        add_run(inline, "待填：")
        body = raw_text[len("待填：") :]

    for idx, segment in enumerate(body.split("；")):
        segment = segment.strip()
        if not segment:
            continue
        if idx > 0:
            add_run(inline, "；")

        if segment.startswith("可补"):
            add_run(inline, segment, NOTE_COLOR)
            continue

        suffix = " 的出图链接"
        token = segment[: -len(suffix)] if segment.endswith(suffix) else segment
        color = color_map.get(extract_family(token))
        add_run(inline, token, color)
        if segment.endswith(suffix):
            add_run(inline, suffix)


def rewrite_plain_names(cell: ET.Element, raw_text: str, color_map: dict[str, str]) -> None:
    for child in list(cell):
        cell.remove(child)
    cell.set("t", "inlineStr")
    inline = ET.SubElement(cell, XML + "is")

    segments = [part.strip() for part in raw_text.split("；") if part.strip()]
    for idx, token in enumerate(segments):
        if idx > 0:
            add_run(inline, "；")
        color = color_map.get(extract_family(token))
        add_run(inline, token, color)


def patch_workbook(xlsx_path: str) -> None:
    with zipfile.ZipFile(xlsx_path, "r") as zin:
        files = {name: zin.read(name) for name in zin.namelist()}

    sheet_name = "xl/worksheets/sheet1.xml"
    root = ET.fromstring(files[sheet_name])

    target_cells: list[tuple[str, ET.Element, str]] = []
    raw_texts: list[str] = []

    for cell in root.findall(f".//{XML}c"):
        ref = cell.get("r", "")
        column = "".join(ch for ch in ref if ch.isalpha())
        row_num_text = "".join(ch for ch in ref if ch.isdigit())
        if column not in TARGET_COLUMNS or not row_num_text:
            continue
        row_num = int(row_num_text)
        if row_num <= 10:
            continue
        raw_text = get_text(cell)
        if not raw_text:
            continue
        target_cells.append((column, cell, raw_text))
        raw_texts.append(raw_text)

    color_map = build_family_colors(raw_texts)
    for column, cell, raw_text in target_cells:
        if column == "G":
            rewrite_link_fill(cell, raw_text, color_map)
        else:
            rewrite_plain_names(cell, raw_text, color_map)

    files[sheet_name] = ET.tostring(root, encoding="utf-8", xml_declaration=True)

    buffer = BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as zout:
        for name, data in files.items():
            zout.writestr(name, data)

    with open(xlsx_path, "wb") as handle:
        handle.write(buffer.getvalue())


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: colorize_video_links.py <xlsx_path>")
    patch_workbook(sys.argv[1])
