#!/usr/bin/env python3
"""Check Ukrainian Cyrillic glyph and typography coverage in a font file.

Supports TTF, OTF, WOFF, WOFF2, and variable fonts via fontTools.
Exits with status 0 when all required Ukrainian letters and punctuation are
present, or non-zero (1) when required glyphs are missing (2 on CLI/load error).
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

from fontTools.ttLib import TTFont

UKRAINIAN_UPPER = list("АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ")
UKRAINIAN_LOWER = list("абвгґдеєжзиіїйклмнопрстуфхцчшщьюя")
UKRAINIAN_DISTINCTIVE = ["Ґ", "ґ", "Є", "є", "І", "і", "Ї", "ї"]

REQUIRED_PUNCTUATION: dict[str, str] = {
    "\u02BC": "MODIFIER LETTER APOSTROPHE (ʼ)",
    "\u2019": "RIGHT SINGLE QUOTATION MARK (’)",
    "\u00AB": "LEFT-POINTING DOUBLE ANGLE QUOTATION MARK («)",
    "\u00BB": "RIGHT-POINTING DOUBLE ANGLE QUOTATION MARK (»)",
    "\u201E": "DOUBLE LOW-9 QUOTATION MARK („)",
    "\u201C": "LEFT DOUBLE QUOTATION MARK (“)",
    "\u2014": "EM DASH (—)",
    "\u2013": "EN DASH (–)",
}

OPTIONAL_CHARS: dict[str, str] = {
    "\u0301": "COMBINING ACUTE ACCENT / stress mark (́)",
    "\u20B4": "HRYVNIA SIGN (₴)",
    "\u00A0": "NO-BREAK SPACE",
    "\u2026": "HORIZONTAL ELLIPSIS (…)",
    "\u201D": "RIGHT DOUBLE QUOTATION MARK (”)",
}


def format_char_entry(ch: str, label: str | None = None) -> dict[str, str]:
    entry = {
        "char": ch,
        "codepoint": f"U+{ord(ch):04X}",
    }
    if label:
        entry["name"] = label
    return entry


def inspect_opentype_features(font: TTFont) -> dict[str, Any]:
    features: set[str] = set()
    has_ukr_locl = False
    if "GSUB" in font:
        gsub = font["GSUB"].table
        if getattr(gsub, "FeatureList", None):
            for rec in gsub.FeatureList.FeatureRecord:
                features.add(rec.FeatureTag)
        if getattr(gsub, "ScriptList", None):
            for srec in gsub.ScriptList.ScriptRecord:
                if srec.ScriptTag == "cyrl" and srec.Script.LangSysRecord:
                    for lrec in srec.Script.LangSysRecord:
                        if lrec.LangSysTag.strip() == "UKR":
                            has_ukr_locl = True
    return {
        "has_cyrl_ukr_langsys": has_ukr_locl,
        "stylistic_sets": sorted(f for f in features if f.startswith("ss")),
        "gsub_features_count": len(features),
    }


def inspect_variable_axes(font: TTFont) -> list[dict[str, Any]]:
    if "fvar" not in font:
        return []
    return [
        {
            "tag": axis.axisTag,
            "min": axis.minValue,
            "default": axis.defaultValue,
            "max": axis.maxValue,
        }
        for axis in font["fvar"].axes
    ]


def get_name_field(font: TTFont, name_id: int) -> str | None:
    if "name" not in font:
        return None
    record = font["name"].getBestFamilyName() if name_id == 1 else None
    if record:
        return str(record)
    for rec in font["name"].names:
        if rec.nameID == name_id:
            try:
                return rec.toUnicode()
            except UnicodeDecodeError:
                continue
    return None


def analyze_font(
    font_path: Path,
    *,
    allow_u2019_apostrophe_fallback: bool = False,
    strict_optional: bool = False,
) -> dict[str, Any]:
    font = TTFont(str(font_path))
    try:
        cmap = font.getBestCmap() or {}
        codepoints = set(cmap.keys())

        missing_upper = [
            format_char_entry(ch) for ch in UKRAINIAN_UPPER if ord(ch) not in codepoints
        ]
        missing_lower = [
            format_char_entry(ch) for ch in UKRAINIAN_LOWER if ord(ch) not in codepoints
        ]
        missing_distinctive = [
            format_char_entry(ch)
            for ch in UKRAINIAN_DISTINCTIVE
            if ord(ch) not in codepoints
        ]

        missing_punctuation = [
            format_char_entry(ch, label)
            for ch, label in REQUIRED_PUNCTUATION.items()
            if ord(ch) not in codepoints
        ]

        optional_present = [
            format_char_entry(ch, label)
            for ch, label in OPTIONAL_CHARS.items()
            if ord(ch) in codepoints
        ]
        optional_missing = [
            format_char_entry(ch, label)
            for ch, label in OPTIONAL_CHARS.items()
            if ord(ch) not in codepoints
        ]

        effective_missing_punct = list(missing_punctuation)
        warnings: list[str] = []
        if allow_u2019_apostrophe_fallback:
            has_2019 = 0x2019 in codepoints
            has_02bc = 0x02BC in codepoints
            if not has_02bc and has_2019:
                effective_missing_punct = [
                    item
                    for item in effective_missing_punct
                    if item["codepoint"] != "U+02BC"
                ]
                warnings.append(
                    "U+02BC (ʼ) missing; accepted U+2019 (’) because --allow-u2019-fallback was set."
                )

        required_letters_ok = not missing_upper and not missing_lower
        required_punct_ok = not effective_missing_punct
        optional_ok = not optional_missing

        passed = required_letters_ok and required_punct_ok and (
            optional_ok if strict_optional else True
        )

        axes = inspect_variable_axes(font)
        ot = inspect_opentype_features(font)

        return {
            "file": str(font_path),
            "format": font.flavor or ("OTF" if "CFF " in font or "CFF2" in font else "TTF"),
            "family": get_name_field(font, 1),
            "version": get_name_field(font, 5),
            "is_variable": bool(axes),
            "variable_axes": axes,
            "opentype": ot,
            "passed": passed,
            "summary": {
                "ukrainian_upper": f"{33 - len(missing_upper)}/33",
                "ukrainian_lower": f"{33 - len(missing_lower)}/33",
                "distinctive_ukrainian": f"{8 - len(missing_distinctive)}/8",
                "required_punctuation": (
                    f"{len(REQUIRED_PUNCTUATION) - len(missing_punctuation)}"
                    f"/{len(REQUIRED_PUNCTUATION)}"
                ),
                "optional_typography": (
                    f"{len(optional_present)}/{len(OPTIONAL_CHARS)}"
                ),
                "has_stress_mark_u0301": 0x0301 in codepoints,
                "has_hryvnia_u20b4": 0x20B4 in codepoints,
            },
            "missing_required": {
                "upper": missing_upper,
                "lower": missing_lower,
                "distinctive_ukrainian": missing_distinctive,
                "punctuation": missing_punctuation,
            },
            "optional": {
                "present": optional_present,
                "missing": optional_missing,
            },
            "warnings": warnings,
        }
    finally:
        font.close()


def render_human(report: dict[str, Any]) -> str:
    status = "OK" if report["passed"] else "FAIL"
    s = report["summary"]
    lines = [
        f"[{status}] {report['file']}",
        f"  Family:   {report['family'] or 'unknown'} ({report['format']}"
        + (", variable" if report["is_variable"] else "")
        + ")",
    ]
    if report["version"]:
        lines.append(f"  Version:  {report['version']}")
    if report["variable_axes"]:
        axes_str = ", ".join(
            f"{a['tag']}={a['min']}..{a['max']}" for a in report["variable_axes"]
        )
        lines.append(f"  Axes:     {axes_str}")
    lines.extend(
        [
            f"  Letters:  upper {s['ukrainian_upper']}, lower {s['ukrainian_lower']} "
            f"(ҐЄІЇ/ґєії: {s['distinctive_ukrainian']})",
            f"  Punct:    {s['required_punctuation']} required",
            f"  Optional: {s['optional_typography']} "
            f"(stress U+0301: {'yes' if s['has_stress_mark_u0301'] else 'no'}, "
            f"₴ U+20B4: {'yes' if s['has_hryvnia_u20b4'] else 'no'})",
            f"  OpenType: cyrl/UKR locl={'yes' if report['opentype']['has_cyrl_ukr_langsys'] else 'no'}, "
            f"stylistic sets={','.join(report['opentype']['stylistic_sets']) or 'none'}",
        ]
    )

    mr = report["missing_required"]
    if mr["upper"]:
        chars = " ".join(f"{x['char']}({x['codepoint']})" for x in mr["upper"])
        lines.append(f"  MISSING UPPER ({len(mr['upper'])}): {chars}")
    if mr["lower"]:
        chars = " ".join(f"{x['char']}({x['codepoint']})" for x in mr["lower"])
        lines.append(f"  MISSING LOWER ({len(mr['lower'])}): {chars}")
    if mr["punctuation"]:
        items = ", ".join(f"{x['codepoint']} {x['name']}" for x in mr["punctuation"])
        lines.append(f"  MISSING PUNCTUATION ({len(mr['punctuation'])}): {items}")
    if report["optional"]["missing"]:
        items = ", ".join(
            f"{x['codepoint']} {x['name']}" for x in report["optional"]["missing"]
        )
        lines.append(f"  Optional missing: {items}")
    for w in report["warnings"]:
        lines.append(f"  WARNING: {w}")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Verify Ukrainian Cyrillic & typography glyph coverage in font files."
    )
    parser.add_argument(
        "fonts",
        nargs="+",
        type=Path,
        help="Path(s) to TTF, OTF, WOFF, or WOFF2 font file(s).",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        help="Output machine-readable JSON instead of human-readable text.",
    )
    parser.add_argument(
        "--allow-u2019-fallback",
        action="store_true",
        help="Treat missing U+02BC (ʼ) as warning instead of error when U+2019 (’) is present.",
    )
    parser.add_argument(
        "--strict-optional",
        action="store_true",
        help="Also fail if optional glyphs (U+0301 stress mark, ₴, NBSP, etc.) are missing.",
    )
    args = parser.parse_args(argv)

    reports: list[dict[str, Any]] = []
    any_failed = False

    for path in args.fonts:
        if not path.is_file():
            print(f"Error: file not found: {path}", file=sys.stderr)
            return 2
        try:
            report = analyze_font(
                path,
                allow_u2019_apostrophe_fallback=args.allow_u2019_fallback,
                strict_optional=args.strict_optional,
            )
        except Exception as exc:  # noqa: BLE001
            print(f"Error reading font '{path}': {exc}", file=sys.stderr)
            return 2
        reports.append(report)
        if not report["passed"]:
            any_failed = True

    if args.json:
        payload: Any = reports[0] if len(reports) == 1 else reports
        print(json.dumps(payload, ensure_ascii=False, indent=2))
    else:
        print("\n\n".join(render_human(r) for r in reports))

    return 1 if any_failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
