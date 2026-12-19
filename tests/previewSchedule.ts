import { upcomingSchema, type Prediction } from "../src/schemas";
import type { PreviewSchedule } from "../src/services/previewSchedule";

// Fictional UI examples. Ratings, records and percentages are fixture literals.
type Player = [
  name: string,
  rank: number,
  eloRank: number,
  elo: number,
  courtRank: number,
  courtElo: number,
  form: string,
  surfaceForm: string,
  aces: number,
  faults: number,
  serve: number,
  returns: number,
  saved: number,
];
type Example = [
  day: number,
  hour: number,
  tour: string,
  surface: "Hard" | "Clay" | "Grass",
  round: string,
  stars: number,
  leftPercent: number,
  left: Player,
  right: Player,
  h2h: [number, number, number, number],
  precision?: Prediction["schedule_precision"],
];

// prettier-ignore
const examples: Example[] = [
  [1, 9, "Australian Open", "Hard", "F", 5, 52.4,
    ["Jannik Sinner", 1, 1, 2232, 1, 2186, "WWLWWWWWWW", "WWWWLWWWWW", 8.3, 1.8, 70, 43, 69],
    ["Carlos Alcaraz", 2, 2, 2210, 2, 2157, "WLWWWWLWWW", "WWWLWWWLWW", 5.2, 2.4, 68, 45, 67], [7, 9, 4, 5]],
  [1, 12, "Roland Garros", "Clay", "QF", 4.5, 42,
    ["Casper Ruud", 12, 10, 1932, 4, 2061, "LWLLWWWWWW", "WWLWWLWWWW", 5.7, 1.5, 66, 39, 62],
    ["Alexander Zverev", 3, 3, 2090, 3, 2104, "WWWLWWLWWW", "WWLWWWWWWW", 9.1, 3.9, 69, 37, 65], [3, 4, 2, 2], "not_before"],
  [1, 14, "Wimbledon", "Grass", "QF", 4, 49.8,
    ["Ben Shelton", 7, 7, 1970, 8, 1948, "WLWWLWWWLW", "LWWWWLLWWW", 13, 3.1, 71, 33, 64],
    ["Taylor Fritz", 5, 5, 2011, 5, 2022, "LLWWWWLWWW", "WWWWLLWWWW", 11.6, 2, 70, 36, 68], [1, 2, 0, 1]],
  [1, 18, "Finals - Turin", "Hard", "RR", 3.5, 66.5,
    ["Daniil Medvedev", 8, 8, 1965, 6, 2008, "WLWWLWWWLW", "WWWLWWWLWW", 8.6, 4, 65, 41, 63],
    ["Frances Tiafoe", 16, 18, 1899, 15, 1885, "LWLWWLLWWW", "LLWWLLWWWW", 7.3, 3.2, 64, 37, 60], [5, 1, 4, 1]],
  [2, 10, "Barcelona", "Clay", "R32", 1, 25,
    ["Clément Chidekh", 143, 162, 1480, 172, 1429, "LLLLWLLLWL", "WLWLLWLLLL", 3.2, 4.2, 57, 34, 52],
    ["Mariano Navone", 63, 69, 1689, 36, 1774, "WLLWLWLLWW", "LLWWLWWWLW", 2.8, 2, 59, 39, 56], [0, 0, 0, 0]],
  [2, 12, "Halle", "Grass", "R16", 2.5, 60,
    ["Ugo Humbert", 24, 25, 1844, 17, 1871, "LWWLLWLWLW", "LWLLWWWWLW", 8.3, 2.7, 65, 35, 58],
    ["Cameron Norrie", 39, 42, 1771, 29, 1805, "LLLWWLWWWL", "WWLLWWLLWL", 4.9, 2.4, 62, 38, 63], [2, 2, 1, 1]],
  [2, 14, "Roland Garros", "Clay", "QF", 3, 71,
    ["Lorenzo Musetti", 9, 9, 1952, 7, 1970, "LWWLWWWLWW", "WWLWWWWLWW", 4.9, 2.2, 63, 42, 63],
    ["Francisco Cerúndolo", 22, 24, 1853, 12, 1909, "WLLWWLLWWW", "LLWWWLWWWW", 5.3, 3.1, 62, 40, 61], [2, 1, 1, 1]],
  [2, 19, "Finals - Turin", "Hard", "RR", 4, 34.7,
    ["Alex de Minaur", 6, 6, 1982, 7, 1980, "LWLWWWWLWW", "WWLLWWWWLW", 3.5, 1.7, 64, 44, 66],
    ["Novak Djokovic", 4, 4, 2048, 3, 2097, "WWWWLLWWWW", "WWWLWWWWWW", 7.7, 2, 69, 42, 70], [1, 4, 1, 3]],
  [3, 10, "Halle", "Grass", "R32", 0.5, 53,
    ["Rei Sakamoto", 134, 144, 1508, 135, 1481, "LLWLWLLWLW", "LWWLLLLLWL", 7.1, 4.5, 60, 33, 50],
    ["Jan Kumstat", 194, 195, 1398, 187, 1414, "LWLWLLLWLW", "LWLLLWLLWL", 10.2, 5, 63, 29, 53], [0, 0, 0, 0]],
  [3, 13, "Rome", "Clay", "F", 4, 80.4,
    ["Arthur Fils", 11, 11, 1941, 9, 1930, "WWLWLWWWWW", "WLWLWWWWWW", 6.7, 3.3, 67, 39, 66],
    ["Luciano Darderi", 31, 34, 1803, 21, 1839, "LLLWWWWWWW", "LLWWWWWWWW", 5.9, 2.6, 62, 36, 60], [2, 0, 1, 0]],
  [3, 16, "Queen's Club", "Grass", "SF", 3.5, 38.3,
    ["Matteo Berrettini", 33, 36, 1797, 11, 1910, "LLWLWLWWWW", "WLWWLLWWWW", 12, 2.8, 72, 31, 62],
    ["Jack Draper", 10, 12, 1945, 10, 1924, "LWWLWWLWWW", "LWWWLWWWWW", 9.8, 3.9, 68, 38, 66], [2, 3, 1, 1], "date_only"],
  [3, 18, "Basel", "Hard", "R32", 1.5, 7.5,
    ["Jerome Kym", 158, 168, 1431, 126, 1508, "WLLLLWLLLW", "LWLWLLLWLL", 9.9, 5.3, 61, 31, 51],
    ["Tommy Paul", 15, 16, 1915, 13, 1910, "WLWWLLWLWW", "LWWWLWWLLW", 6.4, 2.3, 67, 38, 63], [0, 0, 0, 0], "tba"],
];

function form(value: string) {
  const wins = value.split("W").length - 1;
  return {
    form: value,
    matches: value.length,
    wins,
    losses: value.length - wins,
    aces: null,
    double_faults: null,
    service_points_won_pct: null,
    return_points_won_pct: null,
    break_points_saved_pct: null,
  };
}
function profile([
  ,
  rank,
  eloRank,
  elo,
  courtRank,
  courtElo,
  recent,
  surface,
  aces,
  faults,
  serve,
  returns,
  saved,
]: Player) {
  return {
    atp_rank: rank,
    elo_rank: eloRank,
    elo,
    surface_elo_rank: courtRank,
    surface_elo: courtElo,
    last_5: form(recent.slice(-5)),
    last_10: form(recent),
    surface_last_10: form(surface),
    career: {
      ...form(""),
      aces,
      double_faults: faults,
      service_points_won_pct: serve,
      return_points_won_pct: returns,
      break_points_saved_pct: saved,
    },
  };
}

export const previewSchedule: PreviewSchedule = (now) => {
  const midnight = new Date(now).setUTCHours(0, 0, 0, 0);
  const matches = examples.map(
    (
      [
        day,
        hour,
        tournament_name,
        surface,
        round,
        match_strength,
        left,
        a,
        b,
        [aw, bw, asw, bsw],
        schedule_precision = "time",
      ],
      i,
    ): Prediction => ({
      match_id: -91000 - i,
      tournament_name,
      surface,
      round,
      match_strength,
      schedule_precision,
      start_time_utc: new Date(
        midnight + (day * 24 + hour) * 3600000,
      ).toISOString(),
      p1_name: a[0],
      p2_name: b[0],
      p1_id: null,
      p2_id: null,
      p1_rank: a[1],
      p2_rank: b[1],
      p1_profile: profile(a),
      p2_profile: profile(b),
      state_as_of_utc: null,
      p1_win_probability: left / 100,
      p2_win_probability: (100 - left) / 100,
      predicted_winner: left > 50 ? a[0] : b[0],
      confidence: Math.max(left, 100 - left) / 100,
      confidence_label: "DEMO",
      h2h: {
        matches: aw + bw,
        p1_wins: aw,
        p2_wins: bw,
        surface_matches: asw + bsw,
        p1_surface_wins: asw,
        p2_surface_wins: bsw,
      },
    }),
  );
  return upcomingSchema.parse({
    generated_at_utc: new Date(midnight).toISOString(),
    matches,
    predictions: Object.fromEntries(matches.map((m) => [m.match_id, m])),
  });
};
