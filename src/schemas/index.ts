import { z } from "zod";
import original from "../data/prime.json";
const n = z.number(),
  maybe = n.nullable(),
  s = z.string(),
  p = n.min(0).max(1);
const time = s.refine((x) => Number.isFinite(Date.parse(x)));
const base = z.object({
  match_id: n.int(),
  start_time_utc: time,
  tournament_name: s,
  round: s,
  surface: s,
  p1_name: s,
  p2_name: s,
  p1_win_probability: p,
  p2_win_probability: p,
  confidence: p,
  predicted_winner: s,
});
const fixture = base.extend({
  p1_id: maybe,
  p2_id: maybe,
  p1_rank: maybe,
  p2_rank: maybe,
  match_strength: n,
  schedule_precision: z
    .enum(["time", "not_before", "date_only", "tba"])
    .optional(),
  confidence_label: s,
});
const form = z.object({
  wins: n,
  losses: n,
  form: s,
  matches: n,
  aces: maybe,
  double_faults: maybe,
  service_points_won_pct: maybe,
  return_points_won_pct: maybe,
  break_points_saved_pct: maybe,
});
const profile = z.object({
  atp_rank: maybe,
  elo: maybe,
  elo_rank: maybe,
  surface_elo: maybe,
  surface_elo_rank: maybe,
  last_5: form,
  last_10: form,
  surface_last_10: form,
  career: form,
});
export const prediction = fixture.extend({
  state_as_of_utc: time.nullable(),
  p1_profile: profile,
  p2_profile: profile,
  h2h: z.object({
    matches: n,
    p1_wins: n,
    p2_wins: n,
    surface_matches: n,
    p1_surface_wins: n,
    p2_surface_wins: n,
  }),
  p1_season: n.optional(),
  p2_season: n.optional(),
  h2h_through_season: n.optional(),
});
const previous = base.extend({
  scheduled_start_time_utc: time.nullish(),
  actual_played_at_utc: time.nullish(),
  captured_at_utc: time.nullish(),
  state_as_of_utc: time.nullish(),
  round_at_prediction: s.nullish(),
  match_status: s,
  prediction_correct: z.boolean().nullable(),
  actual_winner: s,
  actual_side: z.enum(["p1", "p2"]).optional(),
  predicted_side: z.enum(["p1", "p2"]).optional(),
  winner_sets: maybe.optional(),
  loser_sets: maybe.optional(),
  round_verified_after_match: z.boolean().optional(),
});
export const upcomingSchema = z
  .object({
    generated_at_utc: time,
    matches: fixture.array(),
    predictions: z.record(s, prediction),
  })
  .refine(({ matches, predictions }) =>
    matches.every((m) => {
      const d = predictions[m.match_id];
      return (
        d?.match_id === m.match_id &&
        d.p1_season == null &&
        d.p2_season == null &&
        d.p1_name === m.p1_name &&
        d.p2_name === m.p2_name &&
        d.start_time_utc === m.start_time_utc
      );
    }),
  );
// Manually verified ATP fixtures can also carry negative IDs.
export const previousSchema = z
  .object({ generated_at_utc: time, matches: previous.array() })
  .transform((d) => ({
    ...d,
    matches: d.matches.filter(
      (m) => !/\blaver\s+cup\b/i.test(m.tournament_name),
    ),
  }));
export const surfaces = ["Overall", "Hard", "Clay", "Grass"] as const;
export type Surface = (typeof surfaces)[number];
const rating = z.tuple([s, n, maybe, maybe, maybe]);
export const eloSchema = z.object({
  stateAsOf: time,
  current: rating.array(),
  seasons: z.record(s, rating.array()),
  peaks: z.record(z.enum(surfaces), z.tuple([s, n, n, n]).array()),
});
export type Prediction = z.infer<typeof prediction>;
export type Result = z.infer<typeof previous>;
export type Archive = z.infer<typeof eloSchema>;
export type Match = z.infer<typeof fixture>;
export const prime = prediction.array().parse(original.matches);
