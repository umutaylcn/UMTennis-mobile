"""Read existing local singles results into an offline player index. No model imports."""
import base64
import csv
import json
import re
import unicodedata
import zlib
from collections import defaultdict
from datetime import datetime
from pathlib import Path

import pandas as pd

MOBILE = Path(__file__).resolve().parents[1]
ROOT = MOBILE.parent
ATP = ROOT / "tennis-sackmann-archive-main-aneeshers/tennis-sackmann-archive-main/atp"
DATA = ROOT / "backend-service/data"
players = defaultdict(list)
ALIASES = {
    "daniel adolfo vallejo": "adolfo daniel vallejo",
    "yunchaokete bu": "bu yunchaokete",
    "coleman chak lam wong": "coleman wong",
}
# Full names confirmed for these specific abbreviations in the 2026 tour
# results. Never use surname + initial as an identity across seasons.
TOUR_NAMES = {
    "Yunchaokete Bu": "Bu Yunchaokete",
    "Ruud C.": "Casper Ruud", "van Assche L.": "Luca Van Assche",
    "Struff J-L.": "Jan Lennard Struff", "Molcan A.": "Alex Molcan",
    "Baez S.": "Sebastian Baez", "Vallejo D.": "Adolfo Daniel Vallejo",
    "Carreno-Busta P.": "Pablo Carreno Busta", "Kopriva V.": "Vit Kopriva",
    "Auger-Aliassime F.": "Felix Auger Aliassime",
}


def key(name):
    name = unicodedata.normalize("NFKD", name).replace("ı", "i").replace("ß", "ss")
    name = re.sub(r"[\u0300-\u036f]", "", name).lower()
    normalized = re.sub("[^a-z0-9]+", " ", name).strip()
    return ALIASES.get(normalized, normalized)


def number(value):
    return round(float(value), 2) if value != "" and pd.notna(value) else None


def pct(n, d):
    if n is not None and d and 0 <= n <= d:
        return round(n * 100 / d, 2)


def archive_stats(row, side):
    def service(prefix):
        a, b, points = [number(row[prefix + "_" + k]) for k in ("1stWon", "2ndWon", "svpt")]
        return pct(a + b, points) if a is not None and b is not None else None
    other = service("l" if side == "w" else "w")
    ace, df, saved, faced = [number(row[side + "_" + k]) for k in ("ace", "df", "bpSaved", "bpFaced")]
    return [ace, df, service(side), round(100 - other, 2) if other is not None else None, pct(saved, faced)]


def record(date, title, surface, stage, names, status, scores, lines, stats, tournament=None):
    if surface not in {"Hard", "Clay", "Grass", "Carpet"} or "Laver Cup" in title:
        return
    for i, name in enumerate(names):
        rows = players[key(name)]
        order = [i, 1-i]
        rows.append([date, title, surface, stage, names[1-i], i == 0, status,
                     [scores[j] for j in order], [[pair[j] for j in order] for pair in lines],
                     [stats[j] for j in order], tournament])


def csv_stats(row, side):
    return [number(row[side + "_" + col]) for col in (
        "aces", "double_faults", "service_points_won_perc", "return_points_won_perc", "break_points_saved_perc")]


def recent():
    # The trusted local results table already contains resolved ATP names.
    # No project pipeline, Elo, features or predictions are run.
    source = pd.read_pickle(DATA / "processed/atp_backfill_2026_current.pkl")
    with (DATA / "external/2026-atp-season.csv").open(encoding="utf-8-sig") as file:
        csv_rows = {r["match_id"]: r for r in csv.DictReader(file) if r["tour_type"] == "1"}
    # Turin's group matches have different IDs in the schedule and box-score
    # feed. Only accept one record with the same UTC day and ordered players.
    groups = defaultdict(list)
    for r in csv_rows.values():
        if r["tournament"] != "Finals - Turin ATP (indoor)" or r["winner_code"] not in ("1","2"):
            continue
        sides = ("home", "away") if r["winner_code"] == "1" else ("away", "home")
        day = pd.Timestamp(int(r["date_timestamp"]), unit="s", tz="UTC").date()
        groups[(day, *(key(r[s + "_name"]) for s in sides))].append(r)

    def abbreviated(name):
        parts = key(name).split()
        return parts[-1] + " " + parts[0][0]

    for m in source.sort_values("played_at_utc", ascending=False).itertuples():
        row = csv_rows.get(str(m.provider_match_id))
        if not row and m.tourney_name == "Finals - Turin" and pd.isna(m.round):
            candidates = groups[(m.played_at_utc.date(), abbreviated(m.winner_name), abbreviated(m.loser_name))]
            if len(candidates) == 1:
                row = candidates[0]
        stats, lines = [[None]*5, [None]*5], []
        scores = [number(m.winner_sets), number(m.loser_sets)]
        if row and row["winner_code"] in ("1", "2") and row["status"] == "FINISHED":
            sides = ["home", "away"] if row["winner_code"] == "1" else ["away", "home"]
            if scores == [number(row[k+"_set_score"]) for k in sides]:
                stats = [csv_stats(row, k) for k in sides]
                for n in range(1, 6):
                    pair = [number(row[f"{k}_set_{n}_score"]) for k in sides]
                    if None not in pair:
                        lines.append(pair)
        stage = m.round if pd.notna(m.round) else ("RR" if m.tourney_name == "Finals - Turin" else "")
        record(m.played_at_utc.isoformat(), m.tourney_name, m.surface, stage,
               [TOUR_NAMES.get(n, n) for n in (m.winner_name, m.loser_name)], m.match_status, scores, lines, stats)


def historic():
    for year in range(2026, 1989, -1):
        with (ATP / f"atp_matches_{year}.csv").open(encoding="utf-8-sig") as file:
            rows = sorted(csv.DictReader(file), key=lambda r: (r["tourney_date"], int(r["match_num"] or 0)), reverse=True)
        for row in rows:
            score = row["score"]
            if not score or re.search("W/O|DEF|ABN|WALKOVER", score, re.I):
                continue
            if row["tourney_level"] == "D" or row["tourney_name"] in {"ATP Cup", "United Cup", "World Team Cup", "Hopman Cup"}:
                continue
            date = datetime.strptime(row["tourney_date"], "%Y%m%d").date().isoformat()
            if date > "2026-05-25":
                continue
            names = [row["winner_name"], row["loser_name"]]
            if not all(names):
                continue
            lines = [[int(a), int(b)] for a, b in re.findall(r"(\d+)-(\d+)", score)]
            if not lines:
                continue
            status = "retirement" if "RET" in score else "completed"
            scores = [sum(pair[i] > pair[1-i] for pair in lines) for i in [0, 1]] if status == "completed" else [None, None]
            record(date, row["tourney_name"], row["surface"], row["round"], names, status, scores,
                   lines, [archive_stats(row, k) for k in ("w", "l")], row["tourney_id"])


def pack(rows):
    # Each player's block is independent. Avoid inflating the entire archive
    # into JS objects when opening a single match or player.
    data = json.dumps(rows, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    return "z1:" + base64.b64encode(zlib.compress(data.encode("utf-8"), 9)).decode("ascii")


if __name__ == "__main__":
    recent()
    historic()
    payload = {name: pack(rows) for name, rows in sorted(players.items())}
    path = MOBILE / "src/data/profile-results.json"
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(len(players), "players,", sum(map(len, players.values())), "player results")
