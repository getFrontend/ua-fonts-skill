#!/usr/bin/env python3
"""Validate data/fonts.json against data/fonts.schema.json and domain rules.

Domain rules enforced beyond JSON Schema:
1. Unique font IDs.
2. `license.verified_by_human: true` is forbidden without a valid `verified_date`
   (YYYY-MM-DD) and a non-null canonical `license_url`.
3. Every font must declare at least one canonical source (`npm`, `github`,
   `google_fonts`, or `official_site`), and no disallowed mirror domains
   (VK, Archive.org, aggregator scrapers) may appear in any URL field.
4. `status: "verified"` requires a recorded `glyph_check` with
   `has_all_ukrainian_letters: true` and a non-null `license_url`.
5. Every `pairs_with` ID must reference a valid font ID in the catalog.
"""

from __future__ import annotations

import argparse
import datetime
import json
import sys
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import jsonschema

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CATALOG = REPO_ROOT / "data" / "fonts.json"
DEFAULT_SCHEMA = REPO_ROOT / "data" / "fonts.schema.json"

DISALLOWED_HOSTS = {
    "vk.com",
    "m.vk.com",
    "vk.ru",
    "m.vk.ru",
    "archive.org",
    "web.archive.org",
    "ffont.ru",
    "ofont.ru",
    "fonts-online.ru",
    "thefonts.ru",
    "dafontfree.io",
    "befonts.com",
    "allfreefonts.co",
    "fontshut.com",
    "justfreefonts.com",
}

CANONICAL_SOURCE_TYPES = {"npm", "github", "google_fonts", "official_site"}


def is_valid_iso_date(value: Any) -> bool:
    if not isinstance(value, str):
        return False
    try:
        datetime.date.fromisoformat(value)
        return True
    except ValueError:
        return False


def check_url(url: str, context: str, errors: list[str]) -> None:
    parsed = urlparse(url)
    if parsed.scheme != "https" or not parsed.netloc:
        errors.append(f"{context}: URL must use https:// with a valid host ({url!r})")
        return
    host = parsed.hostname or ""
    for blocked in DISALLOWED_HOSTS:
        if host == blocked or host.endswith(f".{blocked}"):
            errors.append(
                f"{context}: disallowed mirror/aggregator host '{host}' in {url!r}"
            )


def validate_catalog(catalog_path: Path, schema_path: Path) -> tuple[list[str], dict[str, int]]:
    errors: list[str] = []

    with schema_path.open("r", encoding="utf-8") as sf:
        schema = json.load(sf)
    with catalog_path.open("r", encoding="utf-8") as cf:
        data = json.load(cf)

    validator = jsonschema.Draft202012Validator(schema)
    schema_errors = sorted(validator.iter_errors(data), key=lambda e: list(e.path))
    for err in schema_errors:
        loc = ".".join(str(p) for p in err.path) or "<root>"
        errors.append(f"Schema error at {loc}: {err.message}")

    fonts = data.get("fonts", [])
    if not isinstance(fonts, list):
        return errors, {"total": 0, "verified": 0, "draft": 0}

    seen_ids: set[str] = set()
    all_ids: set[str] = {
        entry.get("id") for entry in fonts if isinstance(entry, dict) and isinstance(entry.get("id"), str)
    }

    verified_count = 0
    draft_count = 0
    ukrainian_free_count = 0
    ukrainian_weights_count = 0
    global_count = 0

    for ref_idx, ref in enumerate(data.get("references", [])):
        if isinstance(ref, dict) and isinstance(ref.get("url"), str):
            check_url(ref["url"], f"references[{ref_idx}].url", errors)

    for idx, entry in enumerate(fonts):
        if not isinstance(entry, dict):
            continue
        fid = entry.get("id", f"<index {idx}>")

        # 1. Unique ID
        if fid in seen_ids:
            errors.append(f"[{fid}]: duplicate font id")
        seen_ids.add(fid)

        # 2. License rules
        lic = entry.get("license", {})
        if isinstance(lic, dict):
            if lic.get("verified_by_human") is True:
                if not is_valid_iso_date(lic.get("verified_date")):
                    errors.append(
                        f"[{fid}]: license.verified_by_human is true but license.verified_date "
                        f"is missing or not a valid YYYY-MM-DD date"
                    )
                if not lic.get("license_url"):
                    errors.append(
                        f"[{fid}]: license.verified_by_human is true but license.license_url is missing"
                    )
            if isinstance(lic.get("license_url"), str):
                check_url(lic["license_url"], f"[{fid}].license.license_url", errors)

        # 3. Canonical sources and disallowed hosts
        sources = entry.get("sources", [])
        canonical_found = False
        if isinstance(sources, list):
            for s_idx, src in enumerate(sources):
                if not isinstance(src, dict):
                    continue
                if src.get("type") in CANONICAL_SOURCE_TYPES:
                    canonical_found = True
                if isinstance(src.get("url"), str):
                    check_url(src["url"], f"[{fid}].sources[{s_idx}].url", errors)
        if not canonical_found:
            errors.append(f"[{fid}]: must declare at least one canonical source")

        if isinstance(entry.get("source_url"), str):
            check_url(entry["source_url"], f"[{fid}].source_url", errors)

        fact_sources = entry.get("fact_sources", {})
        if isinstance(fact_sources, dict):
            for field_name, url in fact_sources.items():
                if isinstance(url, str):
                    check_url(url, f"[{fid}].fact_sources.{field_name}", errors)

        preview = entry.get("preview")
        if isinstance(preview, dict):
            mode = preview.get("mode")
            for key in ("css_url", "woff2_url"):
                if isinstance(preview.get(key), str):
                    check_url(preview[key], f"[{fid}].preview.{key}", errors)
            svg_url = preview.get("svg_url")
            if isinstance(svg_url, str):
                if svg_url.startswith("https://"):
                    check_url(svg_url, f"[{fid}].preview.svg_url", errors)
                else:
                    local_svg = REPO_ROOT / svg_url
                    if not local_svg.is_file():
                        errors.append(
                            f"[{fid}].preview.svg_url: local specimen SVG not found at {svg_url!r}"
                        )
            if mode in ("jsdelivr_github", "gallery_cdn"):
                if not preview.get("woff2_url"):
                    errors.append(
                        f"[{fid}].preview: mode '{mode}' requires 'woff2_url'"
                    )
                if not preview.get("font_family_css"):
                    errors.append(
                        f"[{fid}].preview: mode '{mode}' requires 'font_family_css'"
                    )
            elif mode == "static_specimen":
                if not preview.get("svg_url"):
                    errors.append(
                        f"[{fid}].preview: mode 'static_specimen' requires 'svg_url'"
                    )

        # 4. Status vs glyph_check & license_url
        status = entry.get("status")
        if status == "verified":
            verified_count += 1
            gc = entry.get("glyph_check")
            if not isinstance(gc, dict) or not gc.get("has_all_ukrainian_letters"):
                errors.append(
                    f"[{fid}]: status is 'verified' but glyph_check.has_all_ukrainian_letters is not true"
                )
            if not isinstance(lic, dict) or not lic.get("license_url"):
                errors.append(
                    f"[{fid}]: status is 'verified' but license.license_url is missing"
                )
        elif status == "draft":
            draft_count += 1

        og = entry.get("origin_group")
        if og == "ukrainian_free":
            ukrainian_free_count += 1
        elif og == "ukrainian_free_weights":
            ukrainian_weights_count += 1
        elif og == "global_non_russian":
            global_count += 1

        # 5. Pairing references
        pairs_with = entry.get("pairs_with", [])
        if isinstance(pairs_with, list):
            for target_id in pairs_with:
                if target_id not in all_ids:
                    errors.append(
                        f"[{fid}]: pairs_with references unknown font id '{target_id}'"
                    )
                if target_id == fid:
                    errors.append(f"[{fid}]: pairs_with cannot reference itself")

    stats = {
        "total": len(fonts),
        "verified": verified_count,
        "draft": draft_count,
        "ukrainian_free": ukrainian_free_count,
        "ukrainian_free_weights": ukrainian_weights_count,
        "global_non_russian": global_count,
    }
    return errors, stats


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Validate Ukrainian Type catalog against JSON Schema and provenance rules."
    )
    parser.add_argument(
        "--catalog",
        type=Path,
        default=DEFAULT_CATALOG,
        help="Path to fonts.json (default: data/fonts.json)",
    )
    parser.add_argument(
        "--schema",
        type=Path,
        default=DEFAULT_SCHEMA,
        help="Path to fonts.schema.json (default: data/fonts.schema.json)",
    )
    args = parser.parse_args(argv)

    if not args.catalog.is_file():
        print(f"Error: catalog file not found: {args.catalog}", file=sys.stderr)
        return 2
    if not args.schema.is_file():
        print(f"Error: schema file not found: {args.schema}", file=sys.stderr)
        return 2

    errors, stats = validate_catalog(args.catalog, args.schema)
    if errors:
        print(f"[FAIL] {args.catalog} failed validation with {len(errors)} error(s):")
        for err in errors:
            print(f"  - {err}")
        return 1

    print(
        f"[OK] {args.catalog} is valid "
        f"({stats['total']} fonts: {stats['verified']} verified, {stats['draft']} draft; "
        f"{stats['ukrainian_free']} UA free + {stats['ukrainian_free_weights']} UA free weights + "
        f"{stats['global_non_russian']} global non-Russian)."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
