#!/usr/bin/env python3

from __future__ import annotations

import sys
import zipfile
from io import BytesIO
from xml.etree import ElementTree as ET

NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
XML = "{%s}" % NS
ET.register_namespace("x", NS)

PRIMARY_COLOR = "FF1E7F4F"   # modern protagonist references
SECONDARY_COLOR = "FF1F5AA6"  # watch references
ACCENT_COLOR = "FFB35A00"     # supplemental external notes
OTHER_COLOR = "FF7C3AED"      # fallback for other foreign assets


def color_for_asset(text: str) -> str:
    if "现代主角" in text:
        return PRIMARY_COLOR
    if "怀表" in text:
        return SECONDARY_COLOR
    return OTHER_COLOR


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


def build_rich_text(cell: ET.Element, raw_text: str) -> None:
    for child in list(cell):
        cell.remove(child)
    cell.set("t", "inlineStr")
    inline = ET.SubElement(cell, XML + "is")

    if raw_text == "无":
        add_run(inline, raw_text, None)
        return

    prefix = "待填："
    if raw_text.startswith(prefix):
        add_run(inline, prefix, None)
        body = raw_text[len(prefix):]
    else:
        body = raw_text

    segments = body.split("；")
    for idx, segment in enumerate(segments):
        segment = segment.strip()
        if not segment:
            continue
        if idx > 0:
            add_run(inline, "；", None)

        if segment.startswith("可补"):
            add_run(inline, segment, ACCENT_COLOR)
            continue

        suffix = " 的出图链接"
        if segment.endswith(suffix):
            asset_name = segment[: -len(suffix)]
            add_run(inline, asset_name, color_for_asset(asset_name))
            add_run(inline, suffix, None)
        else:
            add_run(inline, segment, color_for_asset(segment))


def patch_workbook(xlsx_path: str) -> None:
    with zipfile.ZipFile(xlsx_path, "r") as zin:
        files = {name: zin.read(name) for name in zin.namelist()}

    root = ET.fromstring(files["xl/worksheets/sheet1.xml"])
    for cell in root.findall(f".//{XML}c"):
        ref = cell.get("r", "")
        if not ref.startswith("E"):
            continue
        try:
            row_num = int(ref[1:])
        except ValueError:
            continue
        if not (9 <= row_num <= 20):
            continue
        value_node = cell.find(XML + "v")
        if value_node is None or value_node.text is None:
            continue
        build_rich_text(cell, value_node.text)

    files["xl/worksheets/sheet1.xml"] = ET.tostring(root, encoding="utf-8", xml_declaration=True)

    buffer = BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as zout:
        for name, data in files.items():
            zout.writestr(name, data)

    with open(xlsx_path, "wb") as f:
        f.write(buffer.getvalue())


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: colorize_reference_links.py <xlsx_path>")
    patch_workbook(sys.argv[1])
