#!/usr/bin/env python3
"""箱根駅伝公式サイトから出場校・選手データを取得して src/data/entries.ts を生成する。

取得元（すべて公式サイト）:
  - 過去の記録 / 大会詳細      : 前回大会（edition.json の rosterEdition）の総合順位・タイム
  - 過去の記録 / 出場選手リスト : 前回大会の区間エントリー（10名×21チーム）
  - 過去の記録 / 大学詳細       : 各区間の区間順位
  - 過去の記録 / 大学一覧       : 出場回数・優勝回数
  - 予選会 チーム成績PDF       : 予選会通過10校の順位・タイム
  - 予選会 総合結果PDF         : 通過校の予選会メンバー（10名）と個人記録

使い方:
  python scripts/scrape_entries.py            # 取得して entries.ts を更新
  python scripts/scrape_entries.py --offline  # キャッシュのみで再生成

キャッシュは scripts/.cache/ に保存される。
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
DATA_DIR = Path(__file__).parent.parent / "src" / "data"
OUT = DATA_DIR / "entries.ts"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36"

# 大会番号・区間エントリーの届数は src/data/edition.json に集約する
CONFIG = json.loads((DATA_DIR / "edition.json").read_text(encoding="utf-8"))
EDITION = CONFIG["entryEdition"]
YEAR = CONFIG["entryYear"]
ROSTER_EDITION = CONFIG["rosterEdition"]
ROSTER_YEAR = CONFIG["rosterYear"]
YOSEN_YEAR = CONFIG["yosenYear"]
ROSTER_SOURCE = f"race{ROSTER_EDITION}"
YOSEN_SOURCE = f"yosen{EDITION}"

# 大学名（日本語）→ 中国語表記
NAME_ZH = {
    "青山学院大学": "青山学院大学",
    "國學院大學": "国学院大学",
    "順天堂大学": "顺天堂大学",
    "早稲田大学": "早稻田大学",
    "中央大学": "中央大学",
    "駒澤大学": "驹泽大学",
    "城西大学": "城西大学",
    "創価大学": "创价大学",
    "帝京大学": "帝京大学",
    "日本大学": "日本大学",
    "東洋大学": "东洋大学",
    "中央学院大学": "中央学院大学",
    "東海大学": "东海大学",
    "専修大学": "专修大学",
    "東京農業大学": "东京农业大学",
    "山梨学院大学": "山梨学院大学",
    "大東文化大学": "大东文化大学",
    "神奈川大学": "神奈川大学",
    "日本体育大学": "日本体育大学",
    "法政大学": "法政大学",
    "関東学生連合": "关东学生联队",
}


def cache_file(url: str, name: str) -> Path:
    """URL ごとにキャッシュ名を分ける。同じ detail.html でも届数が違えば別ファイル。"""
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
    time.sleep(0.4)
    return path.read_bytes()


def soup_of(data: bytes):
    from bs4 import BeautifulSoup

    return BeautifulSoup(data, "lxml")


def secs(clock: str) -> int:
    h, m, s = (int(x) for x in clock.split(":"))
    return h * 3600 + m * 60 + s


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--offline", action="store_true")
    args = ap.parse_args()

    # ---- 1. 前回大会の総合順位 ----
    tr = soup_of(fetch(f"{BASE}/record/tournaments.php", "tournaments.html", args.offline))
    tn = None
    for a in tr.find_all("a", href=True):
        if f"第{ROSTER_EDITION}回" in a.get_text(" ", strip=True):
            m = re.search(r"tn=(\d+)", a["href"])
            if m:
                tn = m.group(1)
    if not tn:
        raise SystemExit(f"第{ROSTER_EDITION}回の大会IDが見つかりません")

    det = soup_of(fetch(f"{BASE}/record/tournament-detail.php?tn={tn}", "detail.html", args.offline))
    standings = {}
    for tr_ in det.select("table tr")[1:]:
        cells = [c.get_text(" ", strip=True) for c in tr_.find_all(["th", "td"])]
        if len(cells) < 5:
            continue
        rank = cells[0]
        name = cells[1]
        standings[name] = {
            "rank": None if rank == "参考" else int(rank),
            "rankLabel": rank,
            "time": cells[2],
            "outbound": cells[3],
            "return": cells[4],
        }

    # ---- 2. 前回大会の区間エントリー ----
    roster_soup = soup_of(
        fetch(
            f"{BASE}/record/tournament-runners.php?tournament_count={ROSTER_EDITION}",
            "runners.html",
            args.offline,
        )
    )
    table = roster_soup.select_one("table.rankingList")
    rosters = {}
    official_ids = {}
    for row in table.select("tbody tr"):
        tds = row.find_all("td")
        name = tds[0].get_text(strip=True)
        href = tds[0].find("a")["href"]
        uid = re.search(r"university_id=(\d+)", href).group(1)
        official_ids[name] = int(uid)
        runners = []
        for section, td in enumerate(tds[1:], start=1):
            a = td.find("a")
            label = a.get_text(" ", strip=True)
            m = re.match(r"(\d年)\s+(.+)", label)
            runners.append(
                {
                    "section": section,
                    "grade": m.group(1) if m else "",
                    "name": (m.group(2) if m else label).strip(),
                    "time": td.find("span").get_text(strip=True) if td.find("span") else "",
                    "rid": int(re.search(r"rid=(\d+)", a["href"]).group(1)),
                    "sectionRank": None,
                }
            )
        rosters[name] = runners

    # ---- 3. 区間順位（大学詳細ページ） ----
    for name, runners in rosters.items():
        if name not in official_ids:
            continue
        data = fetch(
            f"{BASE}/record/tournament-university.php?university_id={official_ids[name]}&tn={tn}",
            f"team-{official_ids[name]}.html",
            args.offline,
        )
        team_soup = soup_of(data)
        tables = team_soup.select("table")
        if len(tables) < 2:
            continue
        for tr_ in tables[1].select("tr")[1:]:
            cells = [c.get_text(" ", strip=True) for c in tr_.find_all(["th", "td"])]
            if len(cells) < 4 or not cells[0].isdigit():
                continue
            section = int(cells[0])
            rank = cells[2]
            for runner in runners:
                if runner["section"] == section and rank.isdigit():
                    runner["sectionRank"] = int(rank)

    # ---- 4. 各大学の出場回数・優勝回数 ----
    uni_soup = soup_of(fetch(f"{BASE}/record/universities.php", "universities.html", args.offline))
    for a in uni_soup.find_all("a", href=True):
        m = re.search(r"university\.php\?university_id=(\d+)", a["href"])
        if m:
            official_ids.setdefault(a.get_text(strip=True), int(m.group(1)))

    records = {}
    for name, uid in official_ids.items():
        if name in ("関東学生連合", "関東学連選抜", "日本学連選抜"):
            continue
        data = fetch(f"{BASE}/record/university.php?university_id={uid}", f"univ-{uid}.html", args.offline)
        s = soup_of(data)
        rows = []
        for tr_ in s.select("table tr")[1:]:
            cells = [c.get_text(" ", strip=True) for c in tr_.find_all(["th", "td"])]
            if len(cells) >= 2 and cells[0].startswith("第"):
                rows.append(cells)
        records[name] = {
            "appearances": len(rows),
            "wins": sum(1 for c in rows if c[1] == "1"),
        }

    # ---- 5. 予選会の結果と通過校 ----
    team_url = f"{BASE}/_assets/{YOSEN_YEAR}/{EDITION}yosen_teamresult.pdf"
    team_pdf = cache_file(team_url, "yosen-team.pdf")
    # 通常実行では PDF も再取得する（--offline のときだけキャッシュを使う）。
    fetch(team_url, "yosen-team.pdf", args.offline)
    txt = subprocess.run(
        ["pdftotext", "-enc", "UTF-8", "-layout", str(team_pdf), "-"],
        capture_output=True,
        check=True,
    ).stdout.decode("utf-8")
    qualifiers = []
    for line in txt.splitlines():
        m = re.match(r"\s*(\d{1,2})\s+(\S+大学|\S+連合)\s+(\d+時間\d+分\d+秒)", line)
        if m:
            qualifiers.append({"rank": int(m.group(1)), "name": m.group(2), "time": m.group(3)})
    qualifiers.sort(key=lambda q: q["rank"])

    # ---- 6. 予選会メンバー（総合結果PDFを座標から再構成） ----
    import pymupdf

    sougou_url = f"{BASE}/_assets/{YOSEN_YEAR}/{EDITION}yosen_sougou.pdf"
    pdf = cache_file(sougou_url, "yosen-sougou.pdf")
    fetch(sougou_url, "yosen-sougou.pdf", args.offline)
    doc = pymupdf.open(pdf)
    rows = []
    for page in doc:
        spans = []
        for block in page.get_text("dict")["blocks"]:
            for line in block.get("lines", []):
                for span in line["spans"]:
                    if span["text"].strip():
                        spans.append((span["bbox"][0], span["bbox"][1], span["text"]))
        ys = sorted({round(s[1], 1) for s in spans})
        clusters = []
        for y in ys:
            if clusters and y - clusters[-1][-1] <= 3:
                clusters[-1].append(y)
            else:
                clusters.append([y])
        for cl in clusters:
            rows.append(
                sorted([s for s in spans if any(abs(s[1] - y) < 3.5 for y in cl)], key=lambda s: s[0])
            )

    def is_time(t: str) -> bool:
        return re.fullmatch(r"\d+:\d\d:\d\d", t) is not None

    yosen_teams: dict[str, dict] = {}
    current = None
    for row in rows:
        time_col = [s for s in row if s[0] < 80 and is_time(s[2])]
        if time_col:
            name_col = [s for s in row if 85 < s[0] < 175 and not is_time(s[2])]
            rank_col = [s for s in row if s[0] < 50]
            if name_col and rank_col and re.search(r"(大学|連合)$", name_col[0][2]):
                current = {
                    "rank": int(rank_col[0][2]),
                    "total": time_col[0][2],
                    "name": name_col[0][2],
                    "runners": [],
                }
                yosen_teams[current["name"]] = current
        rank_col = [s for s in row if 150 < s[0] < 195 and s[2].isdigit()]
        time_col2 = [s for s in row if 195 < s[0] < 245 and is_time(s[2])]
        if rank_col and time_col2 and current is not None:
            # 氏名列（ゼッケン番号の右側）。番号が混入した場合は先頭の数字を除去する
            name_text = "".join(s[2] for s in row if 258 < s[0] < 345)
            name_text = re.sub(r"^\d+\s*", "", name_text)
            m = re.search(r"(.+?)\s*\((\d)\)", name_text)
            if m:
                current["runners"].append(
                    {
                        "rank": int(rank_col[0][2]),
                        "time": time_col2[0][2],
                        "grade": m.group(2) + "年",
                        "name": m.group(1).strip(),
                    }
                )

    # 検証: 10名そろい、個人タイムの合計がチーム総合タイムと一致するものだけ採用
    yosen_ok = {}
    for name, team in yosen_teams.items():
        runners = team["runners"]
        if len(runners) != 10 or len({r["name"] for r in runners}) != 10:
            continue
        if sum(secs(r["time"]) for r in runners) != secs(team["total"]):
            continue
        yosen_ok[name] = team

    # ---- 7. 今回の出場校を構成 ----
    seeds = sorted(
        [(v["rank"], k) for k, v in standings.items() if v["rank"] is not None and v["rank"] <= 10],
    )
    teams = []
    for rank, name in seeds:
        teams.append(
            {
                "name": name,
                "nameZh": NAME_ZH.get(name, name),
                "category": "seed",
                "prevRank": rank,
                "prevTime": standings[name]["time"],
                "yosenRank": None,
                "yosenTime": None,
            }
        )
    for q in qualifiers[:10]:
        st = standings.get(q["name"])
        teams.append(
            {
                "name": q["name"],
                "nameZh": NAME_ZH.get(q["name"], q["name"]),
                "category": "qualifier",
                "prevRank": st["rank"] if st and st["rank"] else None,
                "prevTime": st["time"] if st else None,
                "yosenRank": q["rank"],
                "yosenTime": q["time"],
            }
        )
    teams.append(
        {
            "name": "関東学生連合",
            "nameZh": NAME_ZH["関東学生連合"],
            "category": "union",
            "prevRank": None,
            "prevTime": standings.get("関東学生連合", {}).get("time"),
            "yosenRank": None,
            "yosenTime": None,
        }
    )

    for team in teams:
        name = team["name"]
        team["id"] = official_ids.get(name)
        team["officialUrl"] = (
            f"{BASE}/record/university.php?university_id={official_ids[name]}"
            if name in official_ids
            else f"{BASE}/record/universities.php"
        )
        rec = records.get(name)
        team["appearances"] = rec["appearances"] if rec else None
        team["wins"] = rec["wins"] if rec else None

        if name in yosen_ok:
            team["rosterSource"] = YOSEN_SOURCE
            team["rosterLabel"] = f"第{EDITION}回予選会 メンバー"
            team["roster"] = [
                {
                    "section": None,
                    "sectionRank": r["rank"],
                    "grade": r["grade"],
                    "name": r["name"],
                    "time": r["time"],
                    "rid": None,
                }
                for r in yosen_ok[name]["runners"]
            ]
        elif name in rosters:
            team["rosterSource"] = f"race{ROSTER_EDITION}"
            team["rosterLabel"] = f"第{ROSTER_EDITION}回 区間エントリー"
            team["roster"] = rosters[name]
        else:
            team["rosterSource"] = None
            team["rosterLabel"] = None
            team["roster"] = []

    # 予選会メンバーは公式サイトに選手IDがないため、歴代区間エントリーから
    # 同一大学・同一氏名で選手IDを引き当てる（見つからなければ null のまま）
    resolved = 0
    rosters_path = DATA_DIR / "rosters.ts"
    history_path = DATA_DIR / "history-teams.ts"
    if rosters_path.exists() and history_path.exists():
        history_src = history_path.read_text(encoding="utf-8")
        uni_start = history_src.index("HISTORY_UNIVERSITIES: { ja: string; zh: string }[] = ") + len(
            "HISTORY_UNIVERSITIES: { ja: string; zh: string }[] = "
        )
        uni_list = json.loads(history_src[uni_start : history_src.index("export const HISTORY_EDITIONS")].rstrip())
        uni_index = {u["ja"]: i for i, u in enumerate(uni_list)}

        roster_src = rosters_path.read_text(encoding="utf-8")
        r_start = roster_src.index("EDITION_ROSTERS: Record<string, Record<string, RosterRunner[]>> = ") + len(
            "EDITION_ROSTERS: Record<string, Record<string, RosterRunner[]>> = "
        )
        r_end = roster_src.index("export const ROSTER_META")
        edition_rosters = json.loads(roster_src[r_start:r_end])

        def norm(text: str) -> str:
            return re.sub(r"[\s\u3000]+", "", text)

        rid_by_name: dict[tuple[int, str], int] = {}
        for teams_map in edition_rosters.values():
            for idx, runners in teams_map.items():
                for runner in runners:
                    if len(runner) > 4 and runner[4]:
                        rid_by_name.setdefault((int(idx), norm(runner[2])), int(runner[4]))

        for team in teams:
            if team["rosterSource"] != YOSEN_SOURCE:
                continue
            idx = uni_index.get(team["name"])
            if idx is None:
                continue
            for runner in team["roster"]:
                if runner.get("rid") is None:
                    rid = rid_by_name.get((idx, norm(runner["name"])))
                    if rid:
                        runner["rid"] = rid
                        resolved += 1

    print(f"予選会メンバーの選手ID解決: {resolved}名")

    # 並び順: シード（前回順位順）→ 予選会（順位順）→ 連合
    order = {"seed": 0, "qualifier": 1, "union": 2}
    teams.sort(key=lambda t: (order[t["category"]], t["prevRank"] or t["yosenRank"] or 99))

    payload = {
        "edition": EDITION,
        "year": YEAR,
        "rosterEdition": ROSTER_EDITION,
        "rosterYear": ROSTER_YEAR,
        "generatedAt": time.strftime("%Y-%m-%d"),
        "sources": [
            {
                "label": f"第{ROSTER_EDITION}回 大会結果",
                "labelZh": f"第{ROSTER_EDITION}届 大会成绩",
                "url": f"{BASE}/record/tournament-detail.php?tn={tn}",
            },
            {
                "label": f"第{ROSTER_EDITION}回 出場選手リスト",
                "labelZh": f"第{ROSTER_EDITION}届 出场选手名单",
                "url": f"{BASE}/record/tournament-runners.php?tournament_count={ROSTER_EDITION}",
            },
            {
                "label": f"第{EDITION}回 予選会 チーム成績",
                "labelZh": f"第{EDITION}届 预选赛 团队成绩",
                "url": f"{BASE}/_assets/{YOSEN_YEAR}/{EDITION}yosen_teamresult.pdf",
            },
            {
                "label": f"第{EDITION}回 予選会 総合結果",
                "labelZh": f"第{EDITION}届 预选赛 综合成绩",
                "url": f"{BASE}/_assets/{YOSEN_YEAR}/{EDITION}yosen_sougou.pdf",
            },
        ],
        "teams": teams,
    }

    OUT.write_text(
        "/* このファイルは scripts/scrape_entries.py が生成します。手で編集しないでください。 */\n\n"
        "export type TeamCategory = 'seed' | 'qualifier' | 'union'\n\n"
        "export type EntryRunner = {\n"
        f"  /** 区間（第{ROSTER_EDITION}回区間エントリーのみ） */\n"
        "  section: number | null\n"
        "  /** 区間順位 または 予選会個人順位 */\n"
        "  sectionRank: number | null\n"
        "  grade: string\n"
        "  name: string\n"
        "  time: string\n"
        "  /** 公式サイトの選手ページID（区間エントリーのみ） */\n"
        "  rid: number | null\n"
        "}\n\n"
        "export type EntryTeam = {\n"
        "  id: number | null\n"
        "  name: string\n"
        "  nameZh: string\n"
        "  category: TeamCategory\n"
        "  prevRank: number | null\n"
        "  prevTime: string | null\n"
        "  yosenRank: number | null\n"
        "  yosenTime: string | null\n"
        "  appearances: number | null\n"
        "  wins: number | null\n"
        "  officialUrl: string\n"
        "  rosterSource: `race${number}` | `yosen${number}` | null\n"
        "  rosterLabel: string | null\n"
        "  roster: EntryRunner[]\n"
        "}\n\n"
        "export const ENTRY_META = "
        + json.dumps(
            {k: payload[k] for k in ("edition", "year", "rosterEdition", "rosterYear", "generatedAt", "sources")},
            ensure_ascii=False,
            indent=2,
        )
        + " as const\n\n"
        "export const ENTRY_TEAMS: EntryTeam[] = "
        + json.dumps(teams, ensure_ascii=False, indent=2)
        + "\n",
        encoding="utf-8",
    )

    print(f"teams={len(teams)} seed={sum(1 for t in teams if t['category']=='seed')} "
          f"qualifier={sum(1 for t in teams if t['category']=='qualifier')} "
          f"union={sum(1 for t in teams if t['category']=='union')}")
    print(f"rosters: race={sum(1 for t in teams if (t['rosterSource'] or '').startswith('race'))} "
          f"yosen={sum(1 for t in teams if (t['rosterSource'] or '').startswith('yosen'))} "
          f"none={sum(1 for t in teams if not t['rosterSource'])}")
    print(f"区間順位の取得数={sum(1 for t in teams for r in t['roster'] if r['sectionRank'] is not None)}")
    print(f"written: {OUT}")


if __name__ == "__main__":
    sys.exit(main())
