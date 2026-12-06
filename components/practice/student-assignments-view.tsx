"use client";

/**
 * Student view — "Bài tập được giao".
 * Lists the assignments the student sees across their enrolled classes, driven by
 * the real API: sessions (`GET /sessions`) merged with the student's submissions
 * (`GET /exercises?studentId=me`). Each row links to the per-session submit page.
 */

import { useMemo } from "react";
import Link from "next/link";
import { ClipboardCheck, Eye, Loader2, Star, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button.ui";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table.ui";
import { useAllSessions } from "@/lib/services/session.service";
import { useAllExercises } from "@/lib/services/exercise.service";
import { getErrorMessage } from "@/lib/axios";
import { useCurrentUserId } from "@/hooks/useCurrentUserId";
import { useGradesCopy } from "@/hooks/useGradesCopy.hook";
import { fmtDate } from "@/components/sessions/session-shared";
import type {
  StudentSessionListItem,
  ExerciseDetail,
} from "@/types/session.types";
import {
  PRACTICE_STATUS,
  PortalFooter,
  type PracticeStatus,
} from "./practice-shared";

/* ─── Assignment row (derived from a session + optional submission) ─── */

type AssignmentRowData = {
  key: string;
  href: string;
  title: string;
  description: string;
  dueLabel: string;
  status: PracticeStatus;
  score: number | null;
};

function buildAssignmentColumns(
  copy: ReturnType<typeof useGradesCopy>,
): DataTableColumn<AssignmentRowData>[] {
  return [
  {
    key: "title",
    header: copy.student.colAssignment,
    render: (a) => (
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#F1F0FE] dark:bg-[#6366F1]/15 text-[#6366F1] dark:text-[#A5B4FC]">
          <ClipboardCheck className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold text-[#16302b] dark:text-foreground">{a.title}</p>
          <p className="truncate text-xs text-[#5c726d] dark:text-muted-foreground">{a.description}</p>
        </div>
      </div>
    ),
  },
  {
    key: "session",
    header: copy.student.colSession,
    render: (a) => (
      <span className="text-xs font-medium text-[#16302b] dark:text-foreground">{a.dueLabel}</span>
    ),
  },
  {
    key: "status",
    header: copy.student.colStatus,
    align: "center",
    render: (a) => {
      const meta = PRACTICE_STATUS[a.status];
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
            meta.badge,
          )}
        >
          <span className="size-1.5 rounded-full bg-current opacity-70" />
          {copy.practiceStatus[a.status]}
        </span>
      );
    },
  },
  {
    key: "score",
    header: copy.student.colScore,
    align: "center",
    render: (a) =>
      a.status === "GRADED" && a.score !== null ? (
        <span className="inline-flex items-center gap-1 font-bold text-[#4f46e5] dark:text-[#A5B4FC]">
          <Star className="size-3.5 fill-current" />
          {a.score.toFixed(1)}
          <span className="text-xs font-normal text-[#9AAEA9] dark:text-muted-foreground">
            {copy.student.scoreUnit}
          </span>
        </span>
      ) : (
        <span className="text-[#9AAEA9] dark:text-muted-foreground">—</span>
      ),
  },
  {
    key: "action",
    header: copy.student.colAction,
    align: "center",
    render: (a) => (
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="text-[#0E9F8E] dark:text-[#2DD4BF]"
        aria-label={copy.student.viewAssignment}
        title={copy.student.viewAssignment}
      >
        <Link href={a.href}>
          <Eye className="size-4" />
          {copy.student.viewAssignment}
        </Link>
      </Button>
    ),
  },
  ];
}

/* ─── Main view ─── */

export const StudentAssignmentsView = () => {
  const copy = useGradesCopy();
  const studentId = useCurrentUserId();
  const assignmentColumns = buildAssignmentColumns(copy);

  const {
    data: sessionsPayload,
    isLoading: sessionsLoading,
    error: sessionsError,
  } = useAllSessions();

  const sessions = useMemo<StudentSessionListItem[]>(() => {
    return sessionsPayload?.sessions ?? [];
  }, [sessionsPayload]);

  const { data: exercisesRaw, isLoading: exercisesLoading } =
    useAllExercises({ studentId: studentId ?? undefined }, !!studentId);

  const submissionBySession = useMemo(() => {
    const map: Record<string, ExerciseDetail> = {};
    if (!exercisesRaw) return map;
    for (const ex of exercisesRaw) {
      if (ex.sessionId) map[ex.sessionId] = ex;
    }
    return map;
  }, [exercisesRaw]);

  const assignments = useMemo<AssignmentRowData[]>(() => {
    const rows: (AssignmentRowData & { sessionNumber: number })[] = [];
    for (const s of sessions) {
      const submission = submissionBySession[s.id];
      // an assignment exists once homework is visible (session ended with exercise files)
      // or the student has already submitted something for this session.
      const hasAssigned =
        s.status === "COMPLETED" && (s.exerciseUrls?.length ?? 0) > 0;
      if (!submission && !hasAssigned) continue;

      const status: PracticeStatus =
        submission?.status === "GRADED"
          ? "GRADED"
          : submission && submission.status === "SUBMITTED"
            ? "SUBMITTED"
            : "NOT_SUBMITTED";

      rows.push({
        key: s.id,
        href: `/classes/${s.classId}/sessions/${s.id}/exercise`,
        title: s.title || copy.student.sessionTitle(s.sessionNumber),
        description:
          s.description?.trim() ||
          copy.student.descriptionFallback(s.class.name, s.sessionNumber),
        dueLabel: copy.student.dueLabel(fmtDate(s.startAt), s.sessionNumber),
        status,
        score: submission?.score ?? null,
        sessionNumber: s.sessionNumber,
      });
    }
    return rows.sort((a, b) => b.sessionNumber - a.sessionNumber);
  }, [sessions, submissionBySession, copy]);

  const stats = useMemo(() => {
    const graded = assignments.filter((a) => a.status === "GRADED");
    const submitted = assignments.filter(
      (a) => a.status === "SUBMITTED",
    ).length;
    const pending = assignments.filter(
      (a) => a.status === "NOT_SUBMITTED",
    ).length;
    const scores = graded
      .map((a) => a.score)
      .filter((v): v is number => v !== null);
    const avg =
      scores.length > 0
        ? Math.round((scores.reduce((x, y) => x + y, 0) / scores.length) * 10) /
          10
        : null;
    return {
      total: assignments.length,
      submitted,
      pending,
      graded: graded.length,
      avg,
    };
  }, [assignments]);

  const loading = sessionsLoading || exercisesLoading;

  return (
    <div className="flex w-full flex-col gap-4 pb-8">
      <div>
        <h1 className="text-2xl font-bold text-[#16302b] dark:text-foreground">
          {copy.student.pageTitle}
        </h1>
        <p className="mt-1 text-sm text-[#9AAEA9] dark:text-muted-foreground">
          {copy.student.pageSubtitle}
        </p>
      </div>

      {!loading && !sessionsError && assignments.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: copy.student.statTotal, value: stats.total },
            { label: copy.student.statPending, value: stats.pending },
            { label: copy.student.statSubmitted, value: stats.submitted },
            { label: copy.student.statAvg, value: stats.avg ?? "—" },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-lg border border-[#E7EEEC] dark:border-border bg-[#F9FDFB] dark:bg-primary-soft px-3 py-2.5"
            >
              <p className="text-xs text-[#9AAEA9] dark:text-muted-foreground">{s.label}</p>
              <p className="mt-0.5 text-lg font-bold text-[#16302b] dark:text-foreground">
                {s.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 animate-spin text-[#9AAEA9] dark:text-muted-foreground" />
        </div>
      ) : sessionsError ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <XCircle className="size-8 text-red-400" />
          <p className="mt-2 text-sm text-[#9AAEA9] dark:text-muted-foreground">
            {getErrorMessage(sessionsError, copy.student.loadError)}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E7EEEC] dark:border-border bg-white dark:bg-card shadow-sm">
          <DataTable
            data={assignments}
            columns={assignmentColumns}
            rowKey={(a) => a.key}
            emptyMessage={copy.student.empty}
            headerRowClassName="border-b border-[#E7EEEC] dark:border-border bg-[#F3F7F5] dark:bg-muted"
            rowClassName="border-b border-[#EEF3F1] dark:border-border-light last:border-0 hover:bg-[#F1FBF9] dark:hover:bg-primary-soft"
            pageSize={10}
          />
        </div>
      )}

      <PortalFooter />
    </div>
  );
};
