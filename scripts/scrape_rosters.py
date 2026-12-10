#!/usr/bin/env python3
"""前回大会までの区間エントリー（選手・区間タイム）を取得し、区間順位を算出する。

取得元: https://www.hakone-ekiden.jp/record/tournament-runners.php?tournament_count=N

出力: src/data/rosters.ts（大会番号 → 大学インデックス → 選手配列）
  [区間, 学年(0=不明), 氏名, 区間タイム(秒), 区間順位]

大学インデックスは src/data/history-teams.ts の HISTORY_UNIVERSITIES と一致させる。
区間順位は同一大会・同一区間のタイムを昇順に並べて算出（同タイムは同順位）。
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
import time
from pathlib import Path

BASE = "https://www.hakone-ekiden.jp"
CACHE = Path(__file__).parent / ".cache"
DATA = Path(__file__).parent.parent / "src" / "data"
OUT = DATA / "rosters.ts"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36"

CONFIG = json.loads((DATA / "edition.json").read_text(encoding="utf-8"))
ROSTER_EDITION = CONFIG["rosterEdition"]


def cache_file(url: str, name: str) -> Path:
    digest = hashlib.sha1(url.encode("utf-8")).hexdigest()[:10]
    stem = re.sub(r"[^A-Za-z0-9._-]+", "-", name).strip("-")[:48] or "cache"
    return CACHE / f"{stem}-{digest}"


def fetch(url: str, name: str, offline: bool = False) -> bytes:
    CACHE.mkdir(parents=True, exist_ok=True)
    path = cache_file(url, name)
    legacy = CACHE / name
    if offline:
        for candidate in (path, legacy):
            if candidate.exists():
                if candidate == legacy and not path.exists():
                    path.write_bytes(candidate.read_bytes())
                return path.read_bytes()
        raise SystemExit(f"キャッシュがありません: {name}")
    # 通常実行は常に再取得する。古いキャッシュを黙って使わない。
    subprocess.run(
        ["curl", "-fsSL", "-m", "40", "-A", UA, url, "-o", str(path)],
        check=True,
        capture_output=True,
    )
    time.sleep(0.3)
    return path.read_bytes()


def parse_time(text: str) -> int | None:
    m = re.search(r"(\d+)時間(\d+)分(\d+)秒", text)
    if m:
        return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + int(m.group(3))
    m = re.search(r"(\d+)分(\d+)秒", text)
    if m:
        return int(m.group(1)) * 60 + int(m.group(2))
    return None


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--offline", action="store_true")
    args = ap.parse_args()

    from bs4 import BeautifulSoup

    hist = (DATA / "history-teams.ts").read_text(encoding="utf-8")
    start = hist.index("HISTORY_UNIVERSITIES: { ja: string; zh: string }[] = ") + len(
        "HISTORY_UNIVERSITIES: { ja: string; zh: string }[] = "
    )
    unis = json.loads(hist[start : hist.index("export const HISTORY_EDITIONS")].rstrip())
    uni_index = {u["ja"]: i for i, u in enumerate(unis)}

    editions: dict[str, dict[str, list]] = {}
    union_indices: set[int] = set()
    missing_uni: set[str] = set()
    total_runners = 0
    no_time = 0

    union_names = {"関東学生連合", "関東学連選抜", "日本学連選抜", "日本学生連合"}

    for no in range(1, ROSTER_EDITION + 1):
        soup = BeautifulSoup(
            fetch(
                f"{BASE}/record/tournament-runners.php?tournament_count={no}",
                f"roster-{no}.html",
                args.offline,
            ),
            "lxml",
        )
        table = soup.select_one("table.rankingList")
        if table is None:
            print(f"  第{no}回: テーブルなし")
            continue
        teams: dict[str, list] = {}
        for tr in table.select("tbody tr"):
            tds = tr.find_all("td")
            if not tds:
                continue
            name = tds[0].get_text(strip=True)
            # 「関東学連選抜（帝京大学）」のような括弧付き表記は同一チームとしてまとめる
            base = re.split(r"[（(]", name)[0].strip()
            if base not in uni_index:
                missing_uni.add(name)
                continue
            if base in union_names:
                union_indices.add(uni_index[base])
            runners = []
            for section, td in enumerate(tds[1:11], start=1):
                link = td.find("a")
                if link is None or not link.get_text(strip=True):
                    # rid=0 の空セル（出場していない区間）
                    continue
                label = link.get_text(" ", strip=True)
                m = re.match(r"(\d年)\s+(.+)", label)
                grade = int(m.group(1)[0]) if m else 0
                person = (m.group(2) if m else label).strip()
                span = td.find("span")
                seconds = parse_time(span.get_text(strip=True)) if span else None
                if seconds is None:
                    no_time += 1
                rid = re.search(r"rid=(\d+)", link.get("href", ""))
                runners.append([section, grade, person, seconds, int(rid.group(1)) if rid else None])
            teams.setdefault(str(uni_index[base]), []).extend(runners)
            total_runners += len(runners)
        editions[str(no)] = teams
        print(f"  第{no:3d}回: {len(teams)}チーム / {sum(len(v) for v in teams.values())}名")

    # --- 区間順位の算出 ---
    rank_checks = 0
    for no, teams in editions.items():
        by_section: dict[int, list[tuple[int, int]]] = {}
        for idx, runners in teams.items():
            # 学連選抜は参考記録のため区間順位の対象外
            if int(idx) in union_indices:
                continue
            for runner in runners:
                if runner[3] is not None:
                    by_section.setdefault(runner[0], []).append((int(idx), runner[3]))
        ranks: dict[tuple[int, int, int], int] = {}
        for section, entries in by_section.items():
            entries.sort(key=lambda x: x[1])
            # 同タイムは同順位（競技順位）。公式記録の区間順位と一致する。
            previous_seconds = None
            previous_rank = 0
            for position, (idx, seconds) in enumerate(entries, start=1):
                rank = previous_rank if seconds == previous_seconds else position
                previous_seconds, previous_rank = seconds, rank
                ranks[(int(idx), section, seconds)] = rank
        for idx, runners in teams.items():
            for runner in runners:
                key = (int(idx), runner[0], runner[3]) if runner[3] is not None else None
                runner.append(ranks.get(key) if key else None)

    # 前回大会は公式の区間順位（entries.ts）と照合する
    try:
        entries_src = (DATA / "entries.ts").read_text(encoding="utf-8")
        pos = entries_src.index("ENTRY_TEAMS: EntryTeam[] = ") + len("ENTRY_TEAMS: EntryTeam[] = ")
        prev_teams = json.loads(entries_src[pos:])
        official = {}
        for team in prev_teams:
            if not (team["rosterSource"] or "").startswith("race"):
                continue
            for r in team["roster"]:
                if r["sectionRank"] is not None:
                    official[(team["name"], r["section"])] = r["sectionRank"]
        computed = {}
        for idx, runners in editions[str(ROSTER_EDITION)].items():
            uname = unis[int(idx)]["ja"]
            for runner in runners:
                computed[(uname, runner[0])] = runner[5]
        mismatches = [(k, official[k], computed.get(k)) for k in official if computed.get(k) != official[k]]
        rank_checks = len(official)
        print(f"区間順位の照合（第{ROSTER_EDITION}回）: {len(official)}件中 不一致 {len(mismatches)}件")
        for m in mismatches[:5]:
            print("   ", m)
    except Exception as exc:  # noqa: BLE001
        print("照合をスキップ:", exc)

    OUT.write_text(
        "/* このファイルは scripts/scrape_rosters.py が生成します。手で編集しないでください。 */\n\n"
        "export type RosterRunner = [\n"
        "  section: number,\n"
        "  grade: number,\n"
        "  name: string,\n"
        "  seconds: number | null,\n"
        "  rid: number | null,\n"
        "  rank: number | null,\n"
        "]\n\n"
        "export const EDITION_ROSTERS: Record<string, Record<string, RosterRunner[]>> = "
        + json.dumps(editions, ensure_ascii=False, separators=(",", ":"))
        + "\n\n"
        "export const ROSTER_META = "
        + json.dumps(
            {
                "editions": len(editions),
                "runners": total_runners,
                "generatedAt": time.strftime("%Y-%m-%d"),
                "source": f"{BASE}/record/tournament-runners.php",
            },
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )

    print(f"大会数: {len(editions)}  選手数: {total_runners}  タイムなし: {no_time}")
    if missing_uni:
        print("未登録の大学名:", sorted(missing_uni))
    print(f"written: {OUT} ({OUT.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    sys.exit(main())
