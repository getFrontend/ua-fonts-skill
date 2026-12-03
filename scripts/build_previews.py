#!/usr/bin/env python3
"""Build gallery previews (Variant A: open-license CDN repo + static SVG specimens).

License-safe pipeline for the 57 manual_only Ukrainian fonts:
1. Open licenses allowing redistribution (`OFL-1.1`, `CC-BY-4.0`, `CC-BY-SA-4.0`):
   - Emits a WOFF2 file into `<cdn-dir>/fonts/<id>/` (uses official WOFF2 if present,
     otherwise converts TTF/OTF -> WOFF2 via fontTools) alongside bundled license files.
   - Configures `preview.mode = "gallery_cdn"` pointing at jsDelivr for `<cdn-repo>@<cdn-ref>`.
2. `CC-BY-ND-4.0` (NoDerivatives):
   - Copies an official `.woff2` byte-for-byte WITHOUT modification or subsetting.
   - If the official archive contains only OTF/TTF (no WOFF2), refuses to create a
     derivative WOFF2 and automatically falls back to a static SVG specimen instead.
3. Custom-Freeware, Commercial-Freemium, Commercial-Demo, Custom-Public-Beta:
   - Never redistributes font binaries.
   - Renders glyph outlines directly to a lightweight, theme-aware (`currentColor`)
     SVG specimen in `assets/specimens/<id>.svg` (`preview.mode = "static_specimen"`).

In all cases, runs `scripts/check_glyphs.py` on the real local font binary and
(with `--update-catalog`) records `glyph_check` and `preview` in `data/fonts.json`
without ever modifying `license.verified_by_human`.
"""

from __future__ import annotations

import argparse
import datetime
import json
import re
import shutil
import sys
import tempfile
import zipfile
from pathlib import Path
from typing import Any
from urllib.parse import quote

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CATALOG = REPO_ROOT / "data" / "fonts.json"
DEFAULT_SPECIMENS_DIR = REPO_ROOT / "assets" / "specimens"

# Allow importing analyze_font from sibling check_glyphs.py
sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_glyphs import analyze_font  # noqa: E402

OPEN_CONVERTIBLE_LICENSES = {"OFL-1.1", "CC-BY-4.0", "CC-BY-SA-4.0"}
OPEN_ND_LICENSES = {"CC-BY-ND-4.0"}
FONT_EXTENSIONS = {".woff2", ".ttf", ".otf", ".woff"}
LICENSE_FILENAME_RE = re.compile(r"(license|ofl|eula|readme|copying|attribution)", re.IGNORECASE)

SPECIMEN_LINE_1 = "«Чуєш їх, доцю, га?"
SPECIMEN_LINE_2 = "Прощайся без ґольфів!»"
SPECIMEN_ALPHABET = "Аа Бб Вв Гг Ґґ Дд Ее Єє Жж Зз Ии Іі Її · ʼ ’ «» — ₴"
SPECIMEN_FULL_TEXT = "«Чуєш їх, доцю, га? Прощайся без ґольфів!»"


def load_catalog(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def save_catalog(path: Path, data: dict[str, Any]) -> None:
    data["updated_at"] = datetime.date.today().isoformat()
    with path.open("w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=2)
        fh.write("\n")


def extract_generic_fallback(fallback_stack: str) -> str:
    parts = [p.strip() for p in fallback_stack.split(",") if p.strip()]
    if parts and parts[-1] in {"sans-serif", "serif", "monospace", "cursive", "fantasy"}:
        return parts[-1]
    return "sans-serif"


def score_font_candidate(path: Path) -> tuple[int, int, int, int, str]:
    """Rank font files so Regular/Normal WOFF2/TTF/OTF is picked first."""
    stem = path.stem.lower()
    ext = path.suffix.lower()

    ext_rank = {".woff2": 0, ".ttf": 1, ".otf": 2, ".woff": 3}.get(ext, 9)

    is_italic = 1 if any(tok in stem for tok in ("italic", "oblique", "slant")) else 0
    is_regular = 0 if any(tok in stem for tok in ("regular", "roman", "book", "normal", "400")) else (
        1 if any(tok in stem for tok in ("medium", "semibold", "bold")) else 2
    )
    # Deprioritize macOS resource forks or variable/symbol auxiliary files when a regular exists
    is_aux = 1 if any(tok in stem for tok in ("symbol", "icon", "name", "macos")) else 0
    return (is_aux, is_italic, is_regular, ext_rank, str(path))


def collect_files_for_font(input_dir: Path, font_id: str, temp_root: Path) -> list[Path]:
    """Find local font files for `font_id` inside `<input_dir>/<font_id>/` or `<font_id>.zip`."""
    candidates: list[Path] = []

    folder = input_dir / font_id
    zip_file = input_dir / f"{font_id}.zip"

    search_roots: list[Path] = []
    if folder.is_dir():
        search_roots.append(folder)
        # Also extract any nested zip archives inside the font folder
        for nested_zip in sorted(folder.glob("*.zip")):
            dest = temp_root / f"{font_id}_nested_{nested_zip.stem}"
            dest.mkdir(parents=True, exist_ok=True)
            with zipfile.ZipFile(nested_zip, "r") as zf:
                zf.extractall(dest)
            search_roots.append(dest)
    if zip_file.is_file():
        dest = temp_root / font_id
        dest.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(zip_file, "r") as zf:
            zf.extractall(dest)
        search_roots.append(dest)

    for root in search_roots:
        for p in root.rglob("*"):
            if not p.is_file():
                continue
            if "__MACOSX" in p.parts or p.name.startswith("._"):
                continue
            candidates.append(p)
    return candidates


def pick_best_font_file(files: list[Path], *, woff2_only: bool = False) -> Path | None:
    fonts = [
        p for p in files
        if p.suffix.lower() in ({".woff2"} if woff2_only else FONT_EXTENSIONS)
    ]
    if not fonts:
        return None
    fonts.sort(key=score_font_candidate)
    return fonts[0]


def convert_to_woff2(src: Path, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    if src.suffix.lower() == ".woff2":
        shutil.copy2(src, dst)
        return
    font = TTFont(str(src))
    try:
        font.flavor = "woff2"
        font.save(str(dst))
    finally:
        font.close()


def extract_kern_map(font: TTFont) -> dict[tuple[str, str], int]:
    """Extract basic pair kerning from legacy `kern` table if present."""
    pairs: dict[tuple[str, str], int] = {}
    if "kern" not in font:
        return pairs
    try:
        for subtable in font["kern"].kernTables:
            if hasattr(subtable, "kernTable") and isinstance(subtable.kernTable, dict):
                for (left, right), val in subtable.kernTable.items():
                    if isinstance(left, str) and isinstance(right, str):
                        pairs[(left, right)] = int(val)
    except Exception:  # noqa: BLE001
        pass
    return pairs


def render_text_line_paths(
    font: TTFont,
    text: str,
    *,
    font_size: float,
    x_start: float,
    baseline_y: float,
    max_width: float,
    kern_map: dict[tuple[str, str], int],
) -> tuple[list[str], float]:
    """Convert a line of text into SVG <path> d-strings using fontTools glyph outlines."""
    cmap = font.getBestCmap() or {}
    glyph_set = font.getGlyphSet()
    hmtx = font["hmtx"].metrics
    upm = float(font["head"].unitsPerEm or 1000)

    # First resolve glyphs and measure total advance in font units
    glyph_names: list[str | None] = []
    for ch in text:
        cp = ord(ch)
        gname = cmap.get(cp)
        # Graceful fallback for all-caps display fonts or apostrophe variant
        if gname is None and ch.islower():
            gname = cmap.get(ord(ch.upper()))
        if gname is None and ch == "\u02BC":
            gname = cmap.get(0x2019) or cmap.get(0x0027)
        if gname is None and ch == "\u2019":
            gname = cmap.get(0x02BC) or cmap.get(0x0027)
        glyph_names.append(gname if gname in glyph_set else None)

    total_units = 0.0
    prev_g: str | None = None
    for gname in glyph_names:
        if gname is None:
            total_units += upm * 0.35
            prev_g = None
            continue
        if prev_g is not None:
            total_units += kern_map.get((prev_g, gname), 0)
        adv, _ = hmtx.get(gname, (int(upm * 0.5), 0))
        total_units += adv
        prev_g = gname

    scale = font_size / upm
    if total_units * scale > max_width and total_units > 0:
        scale = max_width / total_units

    def compact_num(val: float) -> str:
        s = f"{val:.1f}".rstrip("0").rstrip(".")
        return "0" if s in ("", "-0") else s

    paths: list[str] = []
    cursor_x = x_start
    prev_g = None
    for gname in glyph_names:
        if gname is None:
            cursor_x += upm * 0.35 * scale
            prev_g = None
            continue
        if prev_g is not None:
            cursor_x += kern_map.get((prev_g, gname), 0) * scale

        pen = SVGPathPen(glyph_set, ntos=compact_num)
        tpen = TransformPen(pen, (scale, 0, 0, -scale, cursor_x, baseline_y))
        glyph_set[gname].draw(tpen)
        d = pen.getCommands()
        if d:
            paths.append(d)

        adv, _ = hmtx.get(gname, (int(upm * 0.5), 0))
        cursor_x += adv * scale
        prev_g = gname

    return paths, cursor_x - x_start


def generate_specimen_svg(font_path: Path, out_svg: Path) -> None:
    """Render a crisp, theme-aware (`currentColor`) vector SVG specimen with zero font binaries."""
    font = TTFont(str(font_path))
    try:
        kern_map = extract_kern_map(font)
        view_w = 760.0
        pad_x = 4.0
        max_w = view_w - pad_x * 2

        line1_paths, _ = render_text_line_paths(
            font,
            SPECIMEN_LINE_1,
            font_size=40.0,
            x_start=pad_x,
            baseline_y=46.0,
            max_width=max_w,
            kern_map=kern_map,
        )
        line2_paths, _ = render_text_line_paths(
            font,
            SPECIMEN_LINE_2,
            font_size=40.0,
            x_start=pad_x,
            baseline_y=96.0,
            max_width=max_w,
            kern_map=kern_map,
        )
        alpha_paths, _ = render_text_line_paths(
            font,
            SPECIMEN_ALPHABET,
            font_size=18.0,
            x_start=pad_x,
            baseline_y=136.0,
            max_width=max_w,
            kern_map=kern_map,
        )

        primary_d = " ".join(line1_paths + line2_paths)
        alpha_d = " ".join(alpha_paths)

        svg = (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {int(view_w)} 152" '
            f'fill="currentColor" role="img">\n'
            f'  <g>\n'
            f'    <path d="{primary_d}"/>\n'
            f'  </g>\n'
            f'  <g opacity="0.65">\n'
            f'    <path d="{alpha_d}"/>\n'
            f'  </g>\n'
            f'</svg>\n'
        )
        out_svg.parent.mkdir(parents=True, exist_ok=True)
        out_svg.write_text(svg, encoding="utf-8")
    finally:
        font.close()


def write_cdn_manifest(cdn_dir: Path, catalog: dict[str, Any]) -> None:
    rows: list[dict[str, str]] = []
    for entry in catalog.get("fonts", []):
        fid = entry["id"]
        fdir = cdn_dir / "fonts" / fid
        if not fdir.is_dir():
            continue
        woff2s = sorted(fdir.glob("*.woff2"))
        if not woff2s:
            continue
        rows.append(
            {
                "id": fid,
                "family": entry["family"],
                "spdx": entry["license"]["spdx"],
                "rel_path": woff2s[0].relative_to(cdn_dir).as_posix(),
                "source_url": entry["source_url"],
            }
        )
    if not rows:
        return
    manifest_md = cdn_dir / "MANIFEST.md"
    lines = [
        "# Ukrainian Type — Open-License Preview CDN Manifest",
        "",
        "This repository hosts **open-license** (`OFL-1.1`, `CC-BY-4.0`, `CC-BY-SA-4.0`, `CC-BY-ND-4.0`) "
        "WOFF2 preview binaries for the [Ukrainian Type gallery](https://getfrontend.github.io/ua-fonts-skill/).",
        "",
        "- `CC-BY-ND-4.0` files are unmodified original author WOFF2 binaries.",
        "- All commercial, freemium, demo, and custom-freeware fonts are excluded from this CDN and rendered as vector SVG specimens instead.",
        "",
        "| Font ID | Family | License | File | Canonical Source |",
        "| --- | --- | --- | --- | --- |",
    ]
    for item in sorted(rows, key=lambda x: x["id"]):
        lines.append(
            f"| `{item['id']}` | {item['family']} | `{item['spdx']}` | "
            f"`{item['rel_path']}` | {item['source_url']} |"
        )
    lines.append("")
    manifest_md.write_text("\n".join(lines), encoding="utf-8")


def list_targets(catalog: dict[str, Any]) -> None:
    manual = [
        f for f in catalog.get("fonts", [])
        if (f.get("preview") or {}).get("mode", "manual_only") == "manual_only"
    ]
    cdn_open = [f for f in manual if f["license"]["spdx"] in (OPEN_CONVERTIBLE_LICENSES | OPEN_ND_LICENSES)]
    svg_only = [f for f in manual if f["license"]["spdx"] not in (OPEN_CONVERTIBLE_LICENSES | OPEN_ND_LICENSES)]

    print(f"=== Open-license CDN targets ({len(cdn_open)} fonts) ===")
    for f in cdn_open:
        spdx = f["license"]["spdx"]
        nd_note = " [ND: original WOFF2 only, else SVG]" if spdx in OPEN_ND_LICENSES else ""
        print(f"  {f['id']:24s} | {spdx:14s} | {f['source_url']}{nd_note}")

    print(f"\n=== Vector SVG specimen targets ({len(svg_only)} fonts) ===")
    for f in svg_only:
        spdx = f["license"]["spdx"]
        print(f"  {f['id']:24s} | {spdx:26s} | {f['source_url']}")


def build_glyph_check_record(report: dict[str, Any], checked_source: str) -> dict[str, Any]:
    missing_upper = report["missing_required"]["upper"]
    missing_lower = report["missing_required"]["lower"]
    missing_punct = {item["codepoint"] for item in report["missing_required"]["punctuation"]}
    return {
        "checked_date": datetime.date.today().isoformat(),
        "checked_source": checked_source,
        "has_all_ukrainian_letters": (len(missing_upper) == 0 and len(missing_lower) == 0),
        "has_u02bc_apostrophe": "U+02BC" not in missing_punct,
        "has_u2019_apostrophe": "U+2019" not in missing_punct,
        "has_stress_mark_u0301": bool(report["summary"]["has_stress_mark_u0301"]),
        "has_hryvnia_u20b4": bool(report["summary"]["has_hryvnia_u20b4"]),
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Process downloaded official Ukrainian font archives into Variant A previews (open-license CDN WOFF2 + vector SVG specimens) and run check_glyphs.py."
    )
    parser.add_argument(
        "--catalog",
        type=Path,
        default=DEFAULT_CATALOG,
        help="Path to data/fonts.json (default: data/fonts.json)",
    )
    parser.add_argument(
        "--list-targets",
        action="store_true",
        help="List all manual_only fonts grouped by CDN-eligible vs SVG-only and exit.",
    )
    parser.add_argument(
        "--input-dir",
        type=Path,
        help="Directory containing `<font-id>/` subfolders or `<font-id>.zip` archives downloaded from official sources.",
    )
    parser.add_argument(
        "--cdn-dir",
        type=Path,
        help="Local checkout of the open-license CDN repo (e.g. ../ua-fonts-cdn) to write WOFF2 + LICENSE files.",
    )
    parser.add_argument(
        "--cdn-repo",
        default="getFrontend/ua-fonts-cdn",
        help="GitHub owner/repo for jsDelivr URLs (default: getFrontend/ua-fonts-cdn).",
    )
    parser.add_argument(
        "--cdn-ref",
        default="main",
        help="Pinned git commit SHA or tag in --cdn-repo for jsDelivr URLs (default: main; prefer full commit SHA).",
    )
    parser.add_argument(
        "--specimens-dir",
        type=Path,
        default=DEFAULT_SPECIMENS_DIR,
        help="Directory for generated SVG specimens (default: assets/specimens).",
    )
    parser.add_argument(
        "--svg-only",
        action="store_true",
        help="Generate vector SVG specimens for all matched fonts (skip CDN WOFF2 output).",
    )
    parser.add_argument(
        "--render-single-svg",
        nargs=2,
        metavar=("FONT_FILE", "OUT_SVG"),
        help="Quickly render a single font file into an SVG specimen (useful for testing).",
    )
    parser.add_argument(
        "--update-catalog",
        action="store_true",
        help="Write glyph_check and preview updates back to data/fonts.json (never modifies license.verified_by_human).",
    )
    args = parser.parse_args(argv)

    if args.render_single_svg:
        src_font = Path(args.render_single_svg[0])
        out_svg = Path(args.render_single_svg[1])
        generate_specimen_svg(src_font, out_svg)
        print(f"[OK] Rendered vector SVG specimen: {out_svg} ({out_svg.stat().st_size} bytes)")
        return 0

    catalog = load_catalog(args.catalog)

    if args.list_targets:
        list_targets(catalog)
        return 0

    if not args.input_dir or not args.input_dir.is_dir():
        parser.error("--input-dir is required and must be an existing directory (or use --list-targets).")

    cdn_manifest_entries: list[dict[str, str]] = []
    processed = 0
    updated_catalog = False

    with tempfile.TemporaryDirectory(prefix="ua_fonts_preview_") as tmp:
        temp_root = Path(tmp)

        for entry in catalog.get("fonts", []):
            fid = entry["id"]
            files = collect_files_for_font(args.input_dir, fid, temp_root)
            if not files:
                continue

            spdx = entry["license"]["spdx"]
            use_cdn = (
                not args.svg_only
                and args.cdn_dir is not None
                and spdx in (OPEN_CONVERTIBLE_LICENSES | OPEN_ND_LICENSES)
            )

            chosen_font: Path | None = None
            mode = "static_specimen"

            if use_cdn and spdx in OPEN_ND_LICENSES:
                # Strict CC-BY-ND-4.0: ONLY unmodified official WOFF2 allowed on CDN
                official_woff2 = pick_best_font_file(files, woff2_only=True)
                if official_woff2 is not None:
                    chosen_font = official_woff2
                    mode = "gallery_cdn"
                else:
                    print(
                        f"[INFO] {fid}: {spdx} has no official .woff2 in archive; "
                        f"skipping derivative conversion and rendering SVG specimen instead."
                    )
                    chosen_font = pick_best_font_file(files)
                    mode = "static_specimen"
            elif use_cdn and spdx in OPEN_CONVERTIBLE_LICENSES:
                chosen_font = pick_best_font_file(files)
                mode = "gallery_cdn"
            else:
                chosen_font = pick_best_font_file(files)
                mode = "static_specimen"

            if chosen_font is None:
                print(f"[WARN] {fid}: folder/archive found in {args.input_dir}, but no font binary inside.")
                continue

            report = analyze_font(chosen_font, allow_u2019_apostrophe_fallback=True)
            glyph_record = build_glyph_check_record(
                report,
                checked_source=f"local-official:{chosen_font.name}",
            )

            if mode == "gallery_cdn" and args.cdn_dir is not None:
                target_dir = args.cdn_dir / "fonts" / fid
                target_dir.mkdir(parents=True, exist_ok=True)
                out_name = f"{chosen_font.stem}.woff2"
                out_woff2 = target_dir / out_name
                convert_to_woff2(chosen_font, out_woff2)

                # Copy license/readme files from the official archive for attribution
                for aux in files:
                    if aux.suffix.lower() in {".txt", ".md", ".pdf", ""} and LICENSE_FILENAME_RE.search(aux.name):
                        shutil.copy2(aux, target_dir / aux.name)

                rel_path = f"fonts/{fid}/{out_name}"
                woff2_url = (
                    f"https://cdn.jsdelivr.net/gh/{args.cdn_repo}@{args.cdn_ref}/"
                    f"{quote(rel_path, safe='/')}"
                )
                generic = extract_generic_fallback(entry["fallback_stack"])
                new_preview = {
                    "mode": "gallery_cdn",
                    "woff2_url": woff2_url,
                    "font_family_css": f"'{entry['family']}', {generic}",
                }
                cdn_manifest_entries.append(
                    {
                        "id": fid,
                        "family": entry["family"],
                        "spdx": spdx,
                        "rel_path": rel_path,
                        "source_url": entry["source_url"],
                    }
                )
                artifact_note = f"CDN WOFF2 -> {out_woff2}"
            else:
                out_svg = args.specimens_dir / f"{fid}.svg"
                generate_specimen_svg(chosen_font, out_svg)
                try:
                    rel_svg = out_svg.resolve().relative_to(REPO_ROOT.resolve()).as_posix()
                except ValueError:
                    rel_svg = f"assets/specimens/{fid}.svg"
                new_preview = {
                    "mode": "static_specimen",
                    "svg_url": rel_svg,
                    "specimen_text": SPECIMEN_FULL_TEXT,
                }
                artifact_note = f"SVG -> {out_svg} ({out_svg.stat().st_size} B)"

            letters_ok = glyph_record["has_all_ukrainian_letters"]
            u02bc = "ʼ✓" if glyph_record["has_u02bc_apostrophe"] else "no-U+02BC"
            hryvnia = "₴✓" if glyph_record["has_hryvnia_u20b4"] else "no-₴"
            print(
                f"[OK] {fid:24s} | {mode:15s} | letters={'33/33' if letters_ok else 'INCOMPLETE'} "
                f"| {u02bc} | {hryvnia} | {artifact_note}"
            )

            if args.update_catalog:
                entry["glyph_check"] = glyph_record
                entry["preview"] = new_preview
                if letters_ok and entry["license"].get("license_url"):
                    entry["status"] = "verified"
                updated_catalog = True

            processed += 1

    if args.cdn_dir is not None and cdn_manifest_entries:
        write_cdn_manifest(args.cdn_dir, catalog)
        print(f"\n[OK] Updated CDN manifest: {args.cdn_dir / 'MANIFEST.md'}")

    if args.update_catalog and updated_catalog:
        save_catalog(args.catalog, catalog)
        print(f"[OK] Updated catalog: {args.catalog}")

    print(f"\nProcessed {processed} font(s).")
    if processed == 0:
        print(
            "Tip: place downloaded official archives as `<input-dir>/<font-id>.zip` "
            "or `<input-dir>/<font-id>/...` (run `--list-targets` to see all 57 IDs)."
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
