#!/usr/bin/env python3
"""箱根駅伝公式サイト「過去の記録」から、掲載されている全大会の出場校データを取得する。

取得元: https://www.hakone-ekiden.jp/record/tournaments.php （各大会の詳細ページ）

使い方:
  python scripts/scrape_history.py
  python scripts/scrape_history.py --offline   # キャッシュのみ

出力: src/data/history-teams.ts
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
OUT = Path(__file__).parent.parent / "src" / "data" / "history-teams.ts"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36"

# 簡体字への変換（固有名詞の表記ゆれを吸収するための最小限の対応表）
ZH_CHARS = {
    "國": "国", "學": "学", "澤": "泽", "駒": "驹", "創": "创", "東": "东",
    "業": "业", "際": "际", "舘": "馆", "慶": "庆", "應": "应", "亞": "亚",
    "細": "细", "櫻": "樱", "髙": "高", "経": "经", "済": "济", "專": "专",
    "門": "门", "體": "体", "師": "师", "範": "范", "術": "术", "農": "农",
    "醫": "医", "歯": "齿", "薬": "药", "濱": "滨", "総": "总", "鐵": "铁",
    "傳": "传", "龍": "龙", "岡": "冈", "縣": "县", "關": "关", "聯": "联",
    "選": "选", "抜": "拔", "実": "实", "館": "馆", "蔵": "藏", "稲": "稻",
    "橋": "桥", "葉": "叶", "衛": "卫", "紅": "红", "芸": "艺", "戸": "户",
    "剣": "剑", "靜": "静", "氣": "气", "﨑": "崎", "邊": "边", "德": "德",
    "順": "顺", "亜": "亚", "義": "义", "価": "价", "浜": "滨", "専": "专",
    "関": "关", "駿": "骏",
}

# 個別に調整する表記
ZH_OVERRIDES = {
    "東京高等師範学校": "东京高等师范学校",
    "東京文理科大学": "东京文理科大学",
    "東京体育専門学校": "东京体育专科学校",
    "日本歯科医専門学校": "日本齿科医专科学校",
    "日本体育専門学校": "日本体育专科学校",
    "東京学芸大学": "东京学艺大学",
    "東大農学部実科": "东大农学部实科",
    "関東学生連合": "关东学生联合队",
    "関東学連選抜": "关东学联选拔队",
    "日本学連選抜": "日本学联选拔队",
    "神奈川師範学校": "神奈川师范学校",
}


def to_zh(name: str) -> str:
    if name in ZH_OVERRIDES:
        return ZH_OVERRIDES[name]
    return "".join(ZH_CHARS.get(ch, ch) for ch in name)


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
    time.sleep(0.35)
    return path.read_bytes()


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--offline", action="store_true")
    args = ap.parse_args()

    from bs4 import BeautifulSoup

    index = BeautifulSoup(fetch(f"{BASE}/record/tournaments.php", "all_tn.html", args.offline), "lxml")
    editions: list[tuple[int, int, int]] = []  # (no, year, tn)
    for a in index.find_all("a", href=True):
        m = re.search(r"tournament-detail\.php\?tn=(\d+)", a["href"])
        if not m:
            continue
        text = a.get_text(" ", strip=True)
        mm = re.search(r"第(\d+)回（(\d+)年）", text)
        if mm:
            editions.append((int(mm.group(1)), int(mm.group(2)), int(m.group(1))))

    editions.sort(key=lambda x: x[0], reverse=True)
    print(f"大会数: {len(editions)}")

    rows_by_edition: list[dict] = []
    anomalies: list[tuple[int, str]] = []

    for no, year, tn in editions:
        soup = BeautifulSoup(
            fetch(f"{BASE}/record/tournament-detail.php?tn={tn}", f"tn-{tn}.html", args.offline),
            "lxml",
        )
        table = soup.select("table")[0] if soup.select("table") else None
        if table is None:
            anomalies.append((no, "no table"))
            continue
        teams = []
        for tr in table.select("tr")[1:]:
            cells = [c.get_text(" ", strip=True) for c in tr.find_all(["th", "td"])]
            if len(cells) < 3:
                continue
            rank, name, total = cells[0], cells[1], cells[2]
            outbound = cells[3] if len(cells) > 3 else ""
            ret = cells[4] if len(cells) > 4 else ""
            if not re.fullmatch(r"\d+|参考|失格|棄権|オープン|中止", rank):
                anomalies.append((no, f"rank={rank} {name}"))
            teams.append({"rank": rank, "name": name, "total": total, "outbound": outbound, "ret": ret})
        rows_by_edition.append({"no": no, "year": year, "teams": teams})

    print(f"取得した大会: {len(rows_by_edition)}")
    total_rows = sum(len(e["teams"]) for e in rows_by_edition)
    print(f"参加チーム行数: {total_rows}")
    print(f"異常な順位セル: {len(anomalies)}")
    for a in anomalies[:10]:
        print("  ", a)

    # 大学名の一覧（出場回数の多い順）
    counts: dict[str, int] = {}
    for e in rows_by_edition:
        for t in e["teams"]:
            counts[t["name"]] = counts.get(t["name"], 0) + 1
    unis = sorted(counts, key=lambda n: (-counts[n], n))
    index_of = {name: i for i, name in enumerate(unis)}
    print(f"大学数: {len(unis)}")

    editions_out = []
    for e in rows_by_edition:
        editions_out.append(
            {
                "no": e["no"],
                "year": e["year"],
                "teams": [
                    {
                        "r": t["rank"],
                        "u": index_of[t["name"]],
                        "t": t["total"],
                        "o": t["outbound"],
                        "h": t["ret"],
                    }
                    for t in e["teams"]
                ],
            }
        )

    OUT.write_text(
        "/* このファイルは scripts/scrape_history.py が生成します。手で編集しないでください。 */\n\n"
        "export type HistoryTeamRow = {\n"
        "  /** 順位（'参考' '失格' '棄権' を含む） */\n"
        "  r: string\n"
        "  /** UNIVERSITIES のインデックス */\n"
        "  u: number\n"
        "  /** 総合タイム */\n"
        "  t: string\n"
        "  /** 往路タイム */\n"
        "  o: string\n"
        "  /** 復路タイム */\n"
        "  h: string\n"
        "}\n\n"
        "export type HistoryEdition = {\n"
        "  no: number\n"
        "  year: number\n"
        "  teams: HistoryTeamRow[]\n"
        "}\n\n"
        "export const HISTORY_UNIVERSITIES: { ja: string; zh: string }[] = "
        + json.dumps([{"ja": n, "zh": to_zh(n)} for n in unis], ensure_ascii=False, indent=1)
        + "\n\n"
        "export const HISTORY_EDITIONS: HistoryEdition[] = "
        + json.dumps(editions_out, ensure_ascii=False, separators=(",", ":"))
        + "\n\nexport const HISTORY_META = "
        + json.dumps(
            {
                "generatedAt": time.strftime("%Y-%m-%d"),
                "editions": len(editions_out),
                "teams": sum(len(e["teams"]) for e in editions_out),
                "source": f"{BASE}/record/tournaments.php",
            },
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    print(f"written: {OUT}")
    print(f"size: {OUT.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    sys.exit(main())
