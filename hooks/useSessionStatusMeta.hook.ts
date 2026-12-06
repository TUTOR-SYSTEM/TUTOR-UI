"use client";

import { useMemo } from "react";

import { useLocale } from "@/hooks/useLocale.hook";
import { sessionStatusDictionary } from "@/lib/i18n/session-status.dictionary";
import {
  EXERCISE_STATUS_CLASS,
  SESSION_STATUS_CLASS,
} from "@/components/sessions/session-shared";
import type { ExerciseStatus, SessionStatus } from "@/types";

/** Status badges with translated labels: `sessionMeta[status]`, `exerciseMeta[status]`. */
export function useSessionStatusMeta() {
  const { language } = useLocale();
  const labels = sessionStatusDictionary[language];

  const sessionMeta = useMemo(
    () =>
      Object.fromEntries(
        (Object.keys(SESSION_STATUS_CLASS) as SessionStatus[]).map((s) => [
          s,
          { label: labels.session[s], className: SESSION_STATUS_CLASS[s] },
        ]),
      ) as Record<SessionStatus, { label: string; className: string }>,
    [labels],
  );

  const exerciseMeta = useMemo(
    () =>
      Object.fromEntries(
        (Object.keys(EXERCISE_STATUS_CLASS) as (ExerciseStatus | "NOT_SUBMITTED")[]).map(
          (s) => [
            s,
            { label: labels.exercise[s], className: EXERCISE_STATUS_CLASS[s] },
          ],
        ),
      ) as Record<ExerciseStatus | "NOT_SUBMITTED", { label: string; className: string }>,
    [labels],
  );

  return { sessionMeta, exerciseMeta };
}
