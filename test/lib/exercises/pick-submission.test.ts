import { describe, expect, it } from "vitest";

import { pickSubmission } from "@/lib/exercises/pick-submission";
import type { ExerciseDetail } from "@/types/session.types";

const ex = (id: string, status: ExerciseDetail["status"]) =>
  ({ id, status }) as ExerciseDetail;

describe("pickSubmission", () => {
  it("prefers a submitted record over an assigned one", () => {
    const r = pickSubmission([ex("a", "ASSIGNED"), ex("s", "SUBMITTED")]);
    expect(r.submitted?.id).toBe("s");
    expect(r.target?.id).toBe("s");
  });

  it("targets the assigned record when nothing is submitted yet", () => {
    const r = pickSubmission([ex("a", "ASSIGNED")]);
    expect(r.submitted).toBeNull();
    expect(r.target?.id).toBe("a");
  });

  it("returns nulls for empty input", () => {
    expect(pickSubmission(undefined)).toEqual({ submitted: null, target: null });
  });
});
