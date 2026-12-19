import type { upcomingSchema } from "../schemas";
import type { z } from "zod";

// The regular app never imports the test fixtures.
export type PreviewSchedule = (now: number) => z.output<typeof upcomingSchema>;
export const previewSchedule: PreviewSchedule | undefined = undefined;
