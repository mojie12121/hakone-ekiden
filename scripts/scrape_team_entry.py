#!/usr/bin/env python3
"""第103回大会のチームエントリー（16名×21チーム）を公式サイトから取得する。

取得元:
  - トピックス（大会別）: チームエントリー一覧の掲載記事
  - 記事内のPDF: 氏名・学年・5000m/10000m/ハーフマラソンの公認最高記録

出力: src/data/team-entry.ts
  { 大学名: [ { grade, name, pb5k, pb10k, pbHalf, rid } ] }
  rid は歴代の区間エントリー（rosters.ts）から同一大学・同一氏名で引き当てる。
  見つからない場合は null（選手プロフィールへのリンクなし）。

使い方:
  python scripts/scrape_team_entry.py            # 取得して team-entry.ts を更新
  python scripts/scrape_team_entry.py --offline  # キャッシュのみで再生成
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import time
from pathlib import Path

import pymupdf

BASE = "https://www.hakone-ekiden.jp"
CACHE = Path(__file__).parent / ".cache"
DATA = Path(__file__).parent.parent / "src" / "data"
OUT = DATA / "team-entry.ts"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36"

CONFIG = json.loads((DATA / "edition.json").read_text(encoding="utf-8"))
EDITION = CONFIG["entryEdition"]
YEAR = CONFIG["entryYear"]


def cache_file(url: str, name: str) -> Path:
    digest = hashlib.sha1(url.encode("utf-8")).hexdigest()[:10]
    stem = re.sub(r"[^A-Za-z0-9._-]+", "-", name).strip("-")[:48] or "cache"
    return CACHE / f"{stem}-{digest}"


def fetch(url: str, name: str, offline: bool = False) -> bytes:
    CACHE.mkdir(parents=True, exist_ok=True)
    path = cache_file(url, name)
    if offline:
        if path.exists():
            return path.read_bytes()
        raise SystemExit(f"キャッシュがありません: {name}")
    subprocess.run(
        ["curl", "-fsSL", "-m", "60", "-A", UA, url, "-o", str(path)],
        check=True,
        capture_output=True,
    )
    time.sleep(0.3)
    return path.read_bytes()


def parse_export(source: str, token: str):
    """検証スクリプトと同じ方法で `export const X = <JSON>` を読み取る。"""
    start = source.index(token)
    from_ = source.index("=", start) + 1
    text = source[from_:].strip()
    depth = 0
    for i, ch in enumerate(text):
        if ch in "[{":
            depth += 1
        elif ch in "]}":
            depth -= 1
            if depth == 0:
                return json.loads(text[: i + 1])
    raise SystemExit(f"{token} の JSON を読み取れませんでした")


def find_pdf_url(offline: bool) -> tuple[str, str]:
    """大会別トピックスからチームエントリー記事を探し、PDFのURLと掲載日を返す。"""
    topics_url = f"{BASE}/topics/{EDITION}.html"
    html = fetch(topics_url, f"topics-{EDITION}.html", offline).decode("utf-8", "replace")
    for block in re.split(r'<li class="datelist-item">', html)[1:]:
        time = re.search(r'<time datetime="(\d{4}-\d{2}-\d{2})">', block)
        link = re.search(r'<a href="([^"]+)"[^>]*>\s*([^<]*チームエントリー[^<]*)</a>', block, re.S)
        if time and link:
            published, article_url = time.group(1), link.group(1)
            break
    else:
        raise SystemExit("チームエントリーのトピックスが見つかりません")
    article = fetch(article_url, f"team-entry-{EDITION}.html", offline).decode("utf-8", "replace")
    pdf = re.search(r'href="([^"]+/_assets/\d{4}/[0-9a-f]+\.pdf)"', article)
    if not pdf:
        raise SystemExit("チームエントリーのPDFが見つかりません")
    return pdf.group(1), published


def char_rows(page) -> list[list[tuple[float, str]]]:
    """文字単位の座標を取得する（氏名がセル内で連結していても列を分けられる）。"""
    chars = []
    for block in page.get_text("rawdict")["blocks"]:
        for line in block.get("lines", []):
            for span in line.get("spans", []):
                for char in span["chars"]:
                    if char["c"].strip() or char["c"] == "\u3000":
                        x, y = char["bbox"][0], char["bbox"][1]
                        chars.append((x, y, char["c"]))
    return chars


def header_x(page, label: str) -> float | None:
    for word in page.get_text("words"):
        if word[4] == label and word[1] < 205:
            return word[0]
    return None


TIME_5_10 = re.compile(r"\d{1,2}:\d{2}\.\d{1,2}")
TIME_HALF = re.compile(r"\d:\d{2}:\d{2}")


def slice_text(band: list[tuple[float, str]], left: float, right: float) -> str:
    return "".join(ch for x, ch in sorted(band, key=lambda item: item[0]) if left <= x < right)


def parse_page(page) -> tuple[str | None, list[dict]]:
    name_head = header_x(page, "氏　　　　名")
    grade_head = header_x(page, "学年")
    h5 = header_x(page, "5000m")
    h10 = header_x(page, "10000m")
    hh = header_x(page, "ﾊｰﾌﾏﾗｿﾝ")
    if None in (name_head, grade_head, h5, h10, hh):
        raise SystemExit("PDFの見出し位置を取得できません")

    chars = char_rows(page)
    team = None
    for word in page.get_text("words"):
        m = re.match(r"^\d+\.(.+)$", word[4])
        if m and word[1] < 180 and word[0] < 200:
            team = m.group(1).strip()
            break

    name_left = name_head - 30
    name_right = name_head + 75
    row_ys = sorted({round(y, 1) for x, y, ch in chars if name_left <= x < name_right and y > 200})
    # 近接した行（同じ行のわずかな座標差）をまとめる
    grouped: list[float] = []
    for y in row_ys:
        if not grouped or y - grouped[-1] > 4:
            grouped.append(y)

    band1 = (h5 + h10) / 2 + 4
    band2 = (h10 + hh) / 2 + 8
    runners = []
    for row_y in grouped:
        band = [(x, ch) for x, y, ch in chars if abs(y - row_y) < 5.5]
        name = re.sub(r" +", " ", slice_text(band, name_left, name_right).replace("\u3000", " ")).strip()
        if not name or "氏" in name:
            continue
        grade_text = slice_text(band, grade_head - 12, grade_head + 16)
        grade_match = re.search(r"[1-6]", grade_text)
        grade = f"{grade_match.group(0)}年" if grade_match else ""
        pb5 = TIME_5_10.search(slice_text(band, h5 - 45, band1))
        pb10 = TIME_5_10.search(slice_text(band, band1, band2))
        pbh = TIME_HALF.search(slice_text(band, band2, 845))
        runners.append(
            {
                "grade": grade,
                "name": name,
                "pb5k": pb5.group(0) if pb5 else None,
                "pb10k": pb10.group(0) if pb10 else None,
                "pbHalf": pbh.group(0) if pbh else None,
            }
        )
    return team, runners


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--offline", action="store_true")
    args = parser.parse_args()

    pdf_url, published = find_pdf_url(args.offline)
    pdf_bytes = fetch(pdf_url, f"team-entry-{EDITION}.pdf", args.offline)
    doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")

    teams_dir = parse_export(
        (DATA / "entries.ts").read_text(encoding="utf-8"),
        "export const ENTRY_TEAMS: EntryTeam[] =",
    )
    names = {team["name"]: team["name"] for team in teams_dir}

    # 歴代区間エントリーから (大学名, 氏名) → rid を引く
    rosters = parse_export(
        (DATA / "rosters.ts").read_text(encoding="utf-8"),
        "export const EDITION_ROSTERS: Record<string, Record<string, RosterRunner[]>> =",
    )
    universities = parse_export(
        (DATA / "history-teams.ts").read_text(encoding="utf-8"),
        "export const HISTORY_UNIVERSITIES: { ja: string; zh: string }[] =",
    )
    rid_by_name: dict[tuple[str, str], int] = {}
    def norm(value: str) -> str:
        return re.sub(r"\s+", "", value)

    for edition_no in sorted(rosters, key=int):
        for index, runners in rosters[edition_no].items():
            university = universities[int(index)]["ja"]
            for runner in runners:
                # [区間, 学年, 氏名, 区間タイム, rid, 区間順位]
                if len(runner) >= 5 and runner[4] is not None:
                    rid_by_name[(norm(university), norm(runner[2]))] = runner[4]
    for team in teams_dir:
        for runner in team["roster"]:
            if runner.get("rid") is not None:
                rid_by_name[(norm(team["name"]), norm(runner["name"]))] = runner["rid"]

    data: dict[str, list[dict]] = {}
    total = 0
    for page in doc:
        team, runners = parse_page(page)
        if team is None:
            raise SystemExit("チーム名を取得できないページがあります")
        key = "関東学生連合" if team.startswith("関東学生連合") else team
        if key not in names:
            raise SystemExit(f"entries.ts に無い大学名です: {team}")
        if len(runners) != 16:
            raise SystemExit(f"{team}: 16名ではありません（{len(runners)}名）")
        for runner in runners:
            runner["rid"] = rid_by_name.get((norm(key), norm(runner["name"])))
        data[key] = runners
        total += len(runners)

    if len(data) != 21:
        raise SystemExit(f"チーム数が21ではありません（{len(data)}）")

    # entries.ts の並び順にそろえる
    ordered = {team["name"]: data[team["name"]] for team in teams_dir}

    meta = {
        "edition": EDITION,
        "year": YEAR,
        "publishedAt": published,
        "generatedAt": time.strftime("%Y-%m-%d"),
        "source": pdf_url,
    }
    body = json.dumps(ordered, ensure_ascii=False, indent=1)
    meta_json = json.dumps(meta, ensure_ascii=False, indent=2)
    OUT.write_text(
        "/* このファイルは scripts/scrape_team_entry.py が生成します。手で編集しないでください。 */\n\n"
        "export type TeamEntryRunner = {\n"
        "  grade: string\n"
        "  name: string\n"
        "  pb5k: string | null\n"
        "  pb10k: string | null\n"
        "  pbHalf: string | null\n"
        "  /** 公式サイトの選手ページID（歴代の区間エントリーから引き当て） */\n"
        "  rid: number | null\n"
        "}\n\n"
        f"export const TEAM_ENTRY_META = {meta_json}\n\n"
        "export const TEAM_ENTRY: Record<string, TeamEntryRunner[]> = "
        f"{body}\n",
        encoding="utf-8",
    )
    rid_count = sum(1 for runners in ordered.values() for runner in runners if runner["rid"])
    print(f"第{EDITION}回 チームエントリー: {len(ordered)}チーム {total}名 / rid 引き当て {rid_count}名")
    print(f"  {OUT.relative_to(DATA.parent.parent)}（掲載日 {published}）")


if __name__ == "__main__":
    main()
