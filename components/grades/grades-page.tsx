"use client";

import { StoredImage } from "@/components/common/stored-image";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  Loader2,
  Users,
  XCircle,
} from "lucide-react";

import { useUserActions } from "@/lib/services/user.service";
import { CLASSES_QUERY_KEY, useAllClasses } from "@/lib/services/class.service";
import { SESSIONS_QUERY_KEY } from "@/lib/services/session.service";
import { EXERCISES_QUERY_KEY } from "@/lib/services/exercise.service";
import { useGet, useGetAll } from "@/lib/axios/query";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { getErrorMessage } from "@/lib/axios";
import { cn } from "@/lib/utils";
import { useCurrentUserId } from "@/hooks/useCurrentUserId";
import { useCurrentUserRole } from "@/hooks/useCurrentUserRole";
import { fmtDateTime } from "@/components/sessions/session-shared";
import {
  ParentPortalView,
  StudentAssignmentsView,
} from "@/components/practice";
import UsageGuides, {
  type UsageGuideStep,
} from "@/components/ui/usage-guide.ui";
import { Button } from "@/components/ui/button.ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.ui";
import { currentPersonName } from "@/lib/format/person-name";
import { useGradesCopy } from "@/hooks/useGradesCopy.hook";

/* ─── Types ─────────────────────────────────────────────── */

type Grade = { id: string; name: string; level: number };

type Chapter = {
  id: string;
  gradeId: string | null;
  title: string;
  description: string | null;
};

type ApiClass = {
  id: string;
  name: string;
  code: string;
  subject: string;
  status: string;
  studentCount: number;
};

type ApiStudent = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  avatar: string | null;
};

type SessionLite = { id: string; sessionNumber?: number };

type ExerciseStatus = "ASSIGNED" | "SUBMITTED" | "GRADED" | "RESUBMIT";

type ExerciseLite = {
  id: string;
  sessionId: string | null;
  studentId: string;
  status: ExerciseStatus;
  score: number | null;
};

/** Row shape of `GET /exercises` once enriched with session/class/student relations. */
type ExerciseSummaryRow = {
  id: string;
  status: ExerciseStatus;
  score: number | null;
  updatedAt: string;
  session: {
    id: string;
    sessionNumber: number | null;
    classId: string | null;
  } | null;
  class: { id: string; name: string; code: string } | null;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    userCode: string | null;
    avatar: string | null;
  };
};

type ExerciseSummaryResponse = {
  data: ExerciseSummaryRow[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

/* ─── Constants ─────────────────────────────────────────── */

const AVATAR_COLORS = [
  "from-[#12b3a0] to-[#0e9f8e]",
  "from-[#60a5fa] to-[#2563eb]",
  "from-[#a78bfa] to-[#7c3aed]",
  "from-[#f472b6] to-[#ec4899]",
  "from-[#ffb877] to-[#ff7a45]",
  "from-[#34d399] to-[#059669]",
];

function gradeColor(level: number): {
  bg: string;
  text: string;
  border: string;
  dot: string;
} {
  if (level <= 5)
    return {
      bg: "#FFF7ED",
      text: "#C2410C",
      border: "#FED7AA",
      dot: "#F97316",
    };
  if (level <= 9)
    return {
      bg: "#EFF6FF",
      text: "#1D4ED8",
      border: "#BFDBFE",
      dot: "#3B82F6",
    };
  return { bg: "#F5F3FF", text: "#6D28D9", border: "#DDD6FE", dot: "#7C3AED" };
}

/* ─── Helpers ───────────────────────────────────────────── */

function getInitials(first: string, last: string) {
  return ((first[0] ?? "") + (last[0] ?? "")).toUpperCase() || "?";
}

function avgOf(scores: number[]): number | null {
  if (scores.length === 0) return null;
  return (
    Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
  );
}

type RankKey = "none" | "excellent" | "good" | "average" | "weak";

function classify(avg: number | null): { key: RankKey; className: string } {
  if (avg === null)
    return {
      key: "none",
      className: "text-[#9AAEA9] dark:text-muted-foreground",
    };
  if (avg >= 8)
    return { key: "excellent", className: "bg-emerald-50 text-emerald-700" };
  if (avg >= 6.5)
    return { key: "good", className: "bg-blue-50 text-blue-700" };
  if (avg >= 5)
    return { key: "average", className: "bg-amber-50 text-amber-700" };
  return { key: "weak", className: "bg-red-50 text-red-600" };
}

function scoreColor(n: number | null): string {
  if (n === null) return "";
  if (n >= 8) return "text-emerald-600 font-semibold";
  if (n >= 6.5) return "text-blue-600 font-semibold";
  if (n >= 5) return "text-amber-600 font-semibold";
  return "text-red-500 font-semibold";
}

/* ─── Grade scoring table ──────────────────────────────── */

const GradeTable = ({ classId }: { classId: string }) => {
  const copy = useGradesCopy();
  const {
    data: studentsRaw,
    isLoading: studentsLoading,
    error: studentsError,
  } = useGet([...CLASSES_QUERY_KEY, "students-lite", classId], `/classes/${classId}/students`, {
    enabled: !!classId,
  });

  const students = useMemo<ApiStudent[]>(() => {
    if (!studentsRaw) return [];
    return unwrapApiData<ApiStudent[]>(studentsRaw) ?? [];
  }, [studentsRaw]);

  const { data: sessionsData, isLoading: sessionsLoading } = useGetAll<
    SessionLite,
    { sessions: SessionLite[]; pagination: { totalPages: number } }
  >([...SESSIONS_QUERY_KEY, "class-all", classId], "/sessions", {
    params: { classId },
    pick: (p) => p.sessions,
    enabled: !!classId,
  });

  const sessions = useMemo<SessionLite[]>(
    () =>
      [...(sessionsData ?? [])].sort(
        (a, b) => (a.sessionNumber ?? 0) - (b.sessionNumber ?? 0),
      ),
    [sessionsData],
  );

  const { data: exercisesData, isLoading: exercisesLoading } = useGetAll<
    ExerciseLite,
    { data: ExerciseLite[]; pagination: { totalPages: number } }
  >([...EXERCISES_QUERY_KEY, "class-all", classId], "/exercises", {
    params: { classId },
    pick: (p) => p.data,
    enabled: !!classId,
  });

  const exercises = useMemo(() => exercisesData ?? [], [exercisesData]);

  /* Only show session columns that actually have a submission, to avoid a huge sparse grid. */
  const gradeSessions = useMemo(() => {
    const idsWithExercises = new Set(
      exercises.map((e) => e.sessionId).filter((v): v is string => !!v),
    );
    return sessions.filter((s) => idsWithExercises.has(s.id));
  }, [sessions, exercises]);

  /* studentId → sessionId → exercise */
  const scoreMap = useMemo(() => {
    const map: Record<string, Record<string, ExerciseLite>> = {};
    for (const ex of exercises) {
      if (!ex.sessionId) continue;
      if (!map[ex.studentId]) map[ex.studentId] = {};
      map[ex.studentId][ex.sessionId] = ex;
    }
    return map;
  }, [exercises]);

  const tableStats = useMemo(() => {
    const avgs = students
      .map((s) =>
        avgOf(
          gradeSessions
            .map((sess) => scoreMap[s.id]?.[sess.id]?.score)
            .filter((v): v is number => v !== null && v !== undefined),
        ),
      )
      .filter((v): v is number => v !== null);
    const passed = avgs.filter((v) => v >= 5).length;
    return { passed, total: avgs.length, avg: avgOf(avgs) };
  }, [students, gradeSessions, scoreMap]);

  const isLoading = studentsLoading || sessionsLoading || exercisesLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="size-6 animate-spin text-[#9AAEA9] dark:text-muted-foreground" />
      </div>
    );
  }

  if (studentsError) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <XCircle className="size-7 text-red-400" />
        <p className="mt-2 text-sm text-[#9AAEA9] dark:text-muted-foreground">
          {getErrorMessage(studentsError, copy.gradeTable.loadStudentsError)}
        </p>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Users className="size-9 text-[#C5D5D1] dark:text-muted-foreground" />
        <p className="mt-2 text-sm text-[#9AAEA9] dark:text-muted-foreground">
          {copy.gradeTable.noStudents}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: copy.gradeTable.statStudents, value: students.length },
          { label: copy.gradeTable.statClassAvg, value: tableStats.avg ?? "—" },
          {
            label: copy.gradeTable.statPassRate,
            value:
              tableStats.total > 0
                ? `${Math.round((tableStats.passed / tableStats.total) * 100)}%`
                : "—",
          },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-lg border border-[#E7EEEC] dark:border-border bg-[#F9FDFB] dark:bg-primary-soft px-3 py-2.5"
          >
            <p className="text-xs text-[#9AAEA9] dark:text-muted-foreground">{s.label}</p>
            <p className="mt-0.5 text-lg font-bold text-[#16302b] dark:text-foreground">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E7EEEC] dark:border-border bg-white dark:bg-card">
        {gradeSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <ClipboardCheck className="size-9 text-[#C5D5D1] dark:text-muted-foreground" />
            <p className="mt-2 text-sm text-[#9AAEA9] dark:text-muted-foreground">
              {copy.gradeTable.noGradedExercises}
            </p>
            <Link
              href={`/classes/${classId}`}
              className="mt-2 flex items-center gap-1 text-xs font-medium text-[#0E9F8E] dark:text-[#2DD4BF] hover:underline"
            >
              {copy.gradeTable.goToClassToGrade}{" "}
              <ChevronRight className="size-3.5" />
            </Link>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table
                className="w-full text-sm"
                style={{ minWidth: `${440 + gradeSessions.length * 110}px` }}
              >
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10 pl-4">
                      {copy.gradeTable.colStt}
                    </TableHead>
                    <TableHead className="min-w-40 px-3">
                      {copy.gradeTable.colStudent}
                    </TableHead>
                    {gradeSessions.map((sess, i) => (
                      <TableHead
                        key={sess.id}
                        className="w-25 px-2"
                      >
                        {copy.gradeTable.colSession(sess.sessionNumber ?? i + 1)}
                      </TableHead>
                    ))}
                    <TableHead className="w-20 px-2">
                      {copy.gradeTable.colAverage}
                    </TableHead>
                    <TableHead className="w-20 px-3">
                      {copy.gradeTable.colRank}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((s, idx) => {
                    const name = currentPersonName(s.firstName, s.lastName);
                    const initials = getInitials(s.firstName, s.lastName);
                    const colorClass =
                      AVATAR_COLORS[idx % AVATAR_COLORS.length];
                    const scores = gradeSessions
                      .map((sess) => scoreMap[s.id]?.[sess.id]?.score)
                      .filter(
                        (v): v is number => v !== null && v !== undefined,
                      );
                    const avg = avgOf(scores);
                    const { key: rankKey, className: rankClass } =
                      classify(avg);

                    return (
                      <TableRow
                        key={s.id}
                        className="border-b border-[#EEF3F1] dark:border-border-light last:border-0 transition-colors hover:bg-[#F9FDFB] dark:hover:bg-primary-soft"
                      >
                        <TableCell className="py-3 pl-4 text-xs font-medium text-[#9AAEA9] dark:text-muted-foreground">
                          {String(idx + 1).padStart(2, "0")}
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            {s.avatar ? (
                              <StoredImage
                                width={40}
                                height={40}
                                src={s.avatar}
                                alt={name}
                                className="size-7 shrink-0 rounded-full object-cover"
                              />
                            ) : (
                              <div
                                className={cn(
                                  "flex size-7 shrink-0 items-center justify-center rounded-full bg-linear-to-br text-[10px] font-bold text-white",
                                  colorClass,
                                )}
                              >
                                {initials}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-[#16302b] dark:text-foreground">
                                {name}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        {gradeSessions.map((sess) => {
                          const ex = scoreMap[s.id]?.[sess.id];
                          return (
                            <TableCell key={sess.id} className="px-2 py-3">
                              {!ex ? (
                                <span className="text-xs text-[#C5D5D1] dark:text-muted-foreground">
                                  —
                                </span>
                              ) : ex.status === "GRADED" ? (
                                <span
                                  className={cn(
                                    "text-xs",
                                    scoreColor(ex.score),
                                  )}
                                >
                                  {ex.score}
                                </span>
                              ) : (
                                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                                  {copy.gradeTable.pendingGrade}
                                </span>
                              )}
                            </TableCell>
                          );
                        })}
                        <TableCell className="px-2 py-3">
                          <span
                            className={cn(
                              "text-xs font-bold",
                              scoreColor(avg) || "text-[#9AAEA9] dark:text-muted-foreground",
                            )}
                          >
                            {avg ?? "—"}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          {avg !== null ? (
                            <span
                              className={cn(
                                "inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold",
                                rankClass,
                              )}
                            >
                              {copy.rank[rankKey]}
                            </span>
                          ) : (
                            <span className="text-xs text-[#C5D5D1] dark:text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <div className="flex items-center justify-between border-t border-[#EEF3F1] dark:border-border-light px-4 py-2.5">
              <p className="text-xs text-[#9AAEA9] dark:text-muted-foreground">
                {copy.gradeTable.footerHint}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/* ─── Grade level card (with chapters from API) ─────────── */

const GradeCard = ({ grade }: { grade: Grade }) => {
  const copy = useGradesCopy();
  const colors = gradeColor(grade.level);
  const [expanded, setExpanded] = useState(false);

  const { data: chaptersRaw, isLoading } = useGet<unknown>(
    ["chapters-by-grade", grade.id],
    `/curriculum/by-grade/${grade.id}`,
    { enabled: expanded },
  );

  const chapters = useMemo<Chapter[]>(() => {
    if (!chaptersRaw) return [];
    const d = unwrapApiData<{ curriculums: Chapter[] }>(chaptersRaw);
    return d?.curriculums ?? [];
  }, [chaptersRaw]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E7EEEC] dark:border-border bg-white dark:bg-card shadow-sm">
      <Button
        type="button"
        variant="ghost"
        onClick={() => setExpanded((v) => !v)}
        className="flex h-auto! w-full! items-center justify-start gap-4 rounded-none px-5 py-4 text-left transition-colors hover:bg-[#F9FDFB] dark:hover:bg-primary-soft"
      >
        <span
          className="flex size-12 shrink-0 items-center justify-center rounded-xl text-xl font-extrabold"
          style={{
            background: colors.bg,
            color: colors.text,
            border: `2px solid ${colors.border}`,
          }}
        >
          {grade.level}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-[#16302b] dark:text-foreground">{grade.name}</p>
          <p className="mt-0.5 text-xs text-[#9AAEA9] dark:text-muted-foreground">
            {copy.gradeCard.expandHint}
          </p>
        </div>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-[#9AAEA9] dark:text-muted-foreground transition-transform",
            expanded && "rotate-180",
          )}
        />
      </Button>

      {expanded && (
        <div className="border-t border-[#EEF3F1] dark:border-border-light">
          {isLoading ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="size-5 animate-spin text-[#9AAEA9] dark:text-muted-foreground" />
            </div>
          ) : chapters.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <BookOpen className="size-7 text-[#C5D5D1] dark:text-muted-foreground" />
              <p className="mt-2 text-xs text-[#9AAEA9] dark:text-muted-foreground">
                {copy.gradeCard.emptyCurriculum}
              </p>
              <Link
                href="/classes"
                className="mt-2 flex items-center gap-1 text-xs font-medium text-[#0E9F8E] dark:text-[#2DD4BF] hover:underline"
              >
                {copy.gradeCard.goToClassesToCreate}{" "}
                <ChevronRight className="size-3.5" />
              </Link>
            </div>
          ) : (
            chapters.map((ch) => (
              <div
                key={ch.id}
                className="flex items-center justify-between border-b border-[#EEF3F1] dark:border-border-light px-5 py-3.5 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: colors.dot }}
                  />
                  <div>
                    <p className="text-sm font-medium text-[#16302b] dark:text-foreground">
                      {ch.title}
                    </p>
                    {ch.description && (
                      <p className="text-xs text-[#9AAEA9] dark:text-muted-foreground">{ch.description}</p>
                    )}
                  </div>
                </div>
                <Link
                  href="/classes"
                  className="flex items-center gap-1 text-xs font-medium text-[#0E9F8E] dark:text-[#2DD4BF] hover:underline"
                >
                  <BookOpen className="size-3.5" />
                  {copy.gradeCard.viewClass}
                </Link>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

/* ─── All-classes exercise summary (chờ chấm / đã chấm) ─────────── */

type ExerciseFilter = "all" | ExerciseStatus;

const EXERCISE_STATUS_BADGE: Record<ExerciseStatus, string> = {
  ASSIGNED:
    "bg-slate-100 dark:bg-muted text-slate-600 dark:text-muted-foreground",
  SUBMITTED: "bg-amber-50 text-amber-700",
  GRADED: "bg-emerald-50 text-emerald-700",
  RESUBMIT: "bg-rose-50 text-rose-700",
};

const AllExercisesList = () => {
  const copy = useGradesCopy();
  const router = useRouter();
  const tutorId = useCurrentUserId();
  const [filter, setFilter] = useState<ExerciseFilter>("all");

  /* R-21: `limit: 100` cắt mất bài khi gia sư có >100 bài nộp → lấy hết mọi trang. */
  const { data: exercisesData, isLoading, error } = useGetAll<
    ExerciseSummaryRow,
    ExerciseSummaryResponse
  >([...EXERCISES_QUERY_KEY, "tutor-all", tutorId], "/exercises", {
    params: { tutorId },
    pick: (p) => p.data,
    enabled: !!tutorId,
  });

  const exercises = useMemo(() => exercisesData ?? [], [exercisesData]);

  const tabs: { value: ExerciseFilter; label: string }[] = [
    { value: "all", label: copy.status.all },
    { value: "ASSIGNED", label: copy.status.ASSIGNED },
    { value: "SUBMITTED", label: copy.status.SUBMITTED },
    { value: "GRADED", label: copy.status.GRADED },
    { value: "RESUBMIT", label: copy.status.RESUBMIT },
  ];

  const counts = useMemo(
    () => ({
      all: exercises.length,
      ASSIGNED: exercises.filter((e) => e.status === "ASSIGNED").length,
      SUBMITTED: exercises.filter((e) => e.status === "SUBMITTED").length,
      GRADED: exercises.filter((e) => e.status === "GRADED").length,
      RESUBMIT: exercises.filter((e) => e.status === "RESUBMIT").length,
    }),
    [exercises],
  );

  const filtered = useMemo(
    () =>
      filter === "all"
        ? exercises
        : exercises.filter((e) => e.status === filter),
    [exercises, filter],
  );

  return (
    <div className="overflow-hidden rounded-xl border border-[#E7EEEC] dark:border-border bg-white dark:bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7EEEC] dark:border-border px-5 py-3.5">
        <h3 className="font-semibold text-[#16302b] dark:text-foreground">
          {copy.exercises.title}
        </h3>
        <div className="flex flex-wrap items-center gap-1.5">
          {tabs.map((tab) => {
            const isActive = filter === tab.value;
            return (
              <Button
                key={tab.value}
                type="button"
                variant="ghost"
                onClick={() => setFilter(tab.value)}
                className={cn(
                  "h-auto! w-auto! rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  isActive
                    ? "border-[#0E9F8E] bg-[#0E9F8E] text-white hover:bg-[#0E9F8E]"
                    : "border-[#E7EEEC] dark:border-border bg-white dark:bg-card text-[#16302b] dark:text-foreground hover:border-[#0E9F8E]/40 hover:bg-white hover:text-[#0E9F8E] hover:dark:bg-card hover:dark:text-[#2DD4BF]",
                )}
              >
                {tab.label} ({counts[tab.value]})
              </Button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="size-6 animate-spin text-[#9AAEA9] dark:text-muted-foreground" />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-12">
          <XCircle className="size-7 text-red-400" />
          <p className="mt-2 text-sm text-[#9AAEA9] dark:text-muted-foreground">
            {getErrorMessage(error, copy.exercises.loadError)}
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <ClipboardCheck className="size-9 text-[#C5D5D1] dark:text-muted-foreground" />
          <p className="mt-2 text-sm text-[#9AAEA9] dark:text-muted-foreground">
            {copy.exercises.empty}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table className="w-full min-w-[720px] text-sm">
            <TableHeader>
              <TableRow>
                {[
                  copy.exercises.colStudent,
                  copy.exercises.colClass,
                  copy.exercises.colSession,
                  copy.exercises.colStatus,
                  copy.exercises.colScore,
                  copy.exercises.colUpdated,
                  copy.exercises.colActions,
                ].map((h, i) => (
                  <TableHead
                    key={h}
                    className={i === 3 || i === 6 ? "px-4 text-center" : "px-4"}
                  >
                    {h}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((ex) => {
                const name = currentPersonName(ex.student.firstName, ex.student.lastName);
                const initials = getInitials(
                  ex.student.firstName,
                  ex.student.lastName,
                );
                const badgeClass = EXERCISE_STATUS_BADGE[ex.status];
                const gradeHref =
                  ex.status !== "ASSIGNED" && ex.class && ex.session
                    ? `/classes/${ex.class.id}/sessions/${ex.session.id}/submissions/${ex.id}`
                    : null;
                return (
                  <TableRow
                    key={ex.id}
                    onClick={gradeHref ? () => router.push(gradeHref) : undefined}
                    className={cn(
                      "border-b border-[#EEF3F1] dark:border-border-light last:border-0 hover:bg-[#F9FDFB] dark:hover:bg-primary-soft transition-colors",
                      gradeHref && "cursor-pointer",
                    )}
                  >
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {ex.student.avatar ? (
                          <StoredImage
                            width={28}
                            height={28}
                            src={ex.student.avatar}
                            alt={name}
                            className="size-7 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#12b3a0] to-[#0e9f8e] text-[10px] font-bold text-white">
                            {initials}
                          </div>
                        )}
                        <span className="text-xs font-medium text-[#16302b] dark:text-foreground">
                          {name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-xs text-[#16302b] dark:text-foreground">
                      {ex.class ? `${ex.class.name} (${ex.class.code})` : "—"}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-xs text-[#16302b] dark:text-foreground">
                      {ex.session?.sessionNumber
                        ? copy.exercises.sessionLabel(ex.session.sessionNumber)
                        : "—"}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-center">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          badgeClass,
                        )}
                      >
                        {copy.status[ex.status]}
                      </span>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-xs font-semibold text-[#16302b] dark:text-foreground">
                      {ex.score ?? "—"}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-xs text-[#9AAEA9] dark:text-muted-foreground">
                      {fmtDateTime(ex.updatedAt)}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-center">
                      {gradeHref && (
                        <Link
                          href={gradeHref}
                          className="text-xs font-medium text-[#0E9F8E] dark:text-[#2DD4BF] hover:underline"
                        >
                          {ex.status === "GRADED"
                            ? copy.exercises.view
                            : copy.exercises.grade}{" "}
                          →
                        </Link>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

    </div>
  );
};

/* ─── Tutor / admin management page ─────────────────────── */

const TutorGradesPage = () => {
  const copy = useGradesCopy();
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

  const usageSteps = useMemo<UsageGuideStep[]>(
    () =>
      copy.usageGuide.steps.map((step, i) => ({
        n: i + 1,
        title: step.title,
        body: (
          <>
            {step.segments.map((segment, j) =>
              segment.emphasis ? (
                <span
                  key={j}
                  className="font-semibold text-emerald-600 dark:text-emerald-400"
                >
                  {segment.text}
                </span>
              ) : (
                <span key={j}>{segment.text}</span>
              ),
            )}
          </>
        ),
      })),
    [copy],
  );

  // GET /users/grades: khối đã gán cho gia sư đang đăng nhập (BE đã có route).
  const { data: selectedGradesRaw, isLoading: gradesLoading } =
    useUserActions({ userGradesOptions: { enabled: true } }).userGrades;

  const { data: exercisesTotalRaw } = useGet<unknown>(
    ["exercises-total"],
    "/exercises",
    { params: { limit: 1 } },
  );

  const exercisesTotal = useMemo(() => {
    if (!exercisesTotalRaw) return 0;
    const d = unwrapApiData<{ pagination?: { total: number } }>(
      exercisesTotalRaw,
    );
    return d?.pagination?.total ?? 0;
  }, [exercisesTotalRaw]);

  const selectedGrades = useMemo<Grade[]>(() => {
    // Sao chép trước khi sort — không sắp xếp tại chỗ mảng trong cache React Query.
    return [...(selectedGradesRaw ?? [])].sort((a, b) => a.level - b.level);
  }, [selectedGradesRaw]);

  /* R-21: lấy toàn bộ lớp (mọi trang) thay vì `limit: 100` để số liệu/tab không bị cắt. */
  const { data: allClassesData, isLoading: classesLoading } = useAllClasses();

  const classes = useMemo<ApiClass[]>(
    () =>
      (allClassesData?.classes ?? []).map((c) => ({
        id: c.id,
        name: c.name,
        code: c.code,
        subject: c.subject,
        status: c.status ?? "",
        studentCount: c.students?.length ?? 0,
      })),
    [allClassesData],
  );

  const activeClass = useMemo(
    () => classes.find((c) => c.id === selectedClassId) ?? classes[0] ?? null,
    [classes, selectedClassId],
  );

  const hasGrades = selectedGrades.length > 0;

  return (
    <div className="flex flex-col gap-5 pb-8">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-[#16302b] dark:text-foreground">
              {copy.page.title}
            </h1>
            {hasGrades && (
              <span className="rounded-full bg-[#E4F6EF] dark:bg-primary-light px-3 py-0.5 text-sm font-semibold text-[#0E9F8E] dark:text-[#2DD4BF]">
                {copy.page.gradeCountSuffix(selectedGrades.length)}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#9AAEA9] dark:text-muted-foreground">
            {copy.page.subtitle}
          </p>
        </div>
      </div>

      {/* ── All-classes exercise summary (independent of khối lớp setup) ── */}
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-[#EEF3F1] dark:bg-muted" />
        <span className="text-xs font-medium text-[#9AAEA9] dark:text-muted-foreground">
          {copy.page.allClassesDivider}
        </span>
        <div className="h-px flex-1 bg-[#EEF3F1] dark:bg-muted" />
      </div>

      <AllExercisesList />

      {/* ── No grade selected ── */}
      {gradesLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 animate-spin text-[#9AAEA9] dark:text-muted-foreground" />
        </div>
      ) : !hasGrades ? null : (
        <>
          {/* ── Grade level cards ── */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#9AAEA9] dark:text-muted-foreground">
              {copy.page.gradeLevelsLabel}
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {selectedGrades.map((grade) => (
                <GradeCard key={grade.id} grade={grade} />
              ))}
            </div>
          </div>

          {/* ── Divider ── */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-[#EEF3F1] dark:bg-muted" />
            <span className="text-xs font-medium text-[#9AAEA9] dark:text-muted-foreground">
              {copy.page.scoreboardDivider}
            </span>
            <div className="h-px flex-1 bg-[#EEF3F1] dark:bg-muted" />
          </div>

          {/* ── Stat bar ── */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              {
                icon: <BookOpen className="size-5 text-[#0E9F8E] dark:text-[#2DD4BF]" />,
                bg: "#E4F6EF",
                label: copy.page.statClasses,
                value: classes.length,
                suffix: copy.page.unitClass,
              },
              {
                icon: <GraduationCap className="size-5 text-[#0E9F8E] dark:text-[#2DD4BF]" />,
                bg: "#E4F6EF",
                label: copy.page.statGrades,
                value: selectedGrades.length,
                suffix: copy.page.unitGrade,
              },
              {
                icon: <Users className="size-5 text-blue-500" />,
                bg: "#DBEAFE",
                label: copy.page.statStudents,
                value: classes.reduce((s, c) => s + (c.studentCount ?? 0), 0),
                suffix: copy.page.unitStudent,
              },
              {
                icon: <Award className="size-5 text-violet-500" />,
                bg: "#EDE9FE",
                label: copy.page.statSubmitted,
                value: exercisesTotal,
                suffix: copy.page.unitAssignment,
              },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-xl border border-[#E7EEEC] dark:border-border bg-white dark:bg-card p-4 shadow-sm"
              >
                <div className="mb-2.5 flex items-center gap-2.5">
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg"
                    style={{ background: card.bg }}
                  >
                    {card.icon}
                  </span>
                  <p className="text-xs text-[#5c726d] dark:text-muted-foreground">{card.label}</p>
                </div>
                <p className="text-xl font-bold text-[#16302b] dark:text-foreground">
                  {card.value}
                  <span className="ml-1 text-xs font-medium text-[#9AAEA9] dark:text-muted-foreground">
                    {card.suffix}
                  </span>
                </p>
              </div>
            ))}
          </div>

          {/* ── Class tabs + score table ── */}
          {classesLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-6 animate-spin text-[#9AAEA9] dark:text-muted-foreground" />
            </div>
          ) : classes.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-[#E7EEEC] dark:border-border bg-white dark:bg-card py-12 text-center">
              <BookOpen className="size-8 text-[#C5D5D1] dark:text-muted-foreground" />
              <p className="mt-3 text-sm text-[#9AAEA9] dark:text-muted-foreground">
                {copy.page.noClasses}
              </p>
              <Link
                href="/classes"
                className="mt-3 flex items-center gap-1 text-sm font-medium text-[#0E9F8E] dark:text-[#2DD4BF] hover:underline"
              >
                {copy.page.createClass} <ChevronRight className="size-4" />
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                {classes.map((cls) => {
                  const active = (selectedClassId ?? classes[0]?.id) === cls.id;
                  return (
                    <Button
                      key={cls.id}
                      type="button"
                      variant="ghost"
                      onClick={() => setSelectedClassId(cls.id)}
                      className={cn(
                        "flex h-auto! w-auto! items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all",
                        active
                          ? "border-[#0E9F8E] bg-[#0E9F8E] text-white shadow-sm hover:bg-[#0E9F8E]"
                          : "border-[#E7EEEC] dark:border-border bg-white dark:bg-card text-[#5c726d] dark:text-muted-foreground hover:border-[#0E9F8E]/40 hover:bg-[#F1FBF9] dark:hover:bg-primary-soft hover:text-[#0E9F8E] hover:dark:text-[#2DD4BF]",
                      )}
                    >
                      <BookOpen className="size-3.5 shrink-0" />
                      <span>{cls.name}</span>
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                          active
                            ? "bg-white/20 text-white"
                            : "bg-[#E4F6EF] dark:bg-primary-light text-[#0E9F8E] dark:text-[#2DD4BF]",
                        )}
                      >
                        {cls.studentCount}
                      </span>
                    </Button>
                  );
                })}
              </div>

              {activeClass && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-[#16302b] dark:text-foreground">
                      {activeClass.name}
                    </h2>
                    <span className="rounded-full bg-[#E4F6EF] dark:bg-primary-light px-2.5 py-0.5 text-xs font-semibold text-[#0B7A6D] dark:text-[#5EEAD4]">
                      {activeClass.subject || activeClass.code}
                    </span>
                  </div>
                  <Link
                    href={`/classes/${activeClass.id}/curriculum`}
                    className="flex items-center gap-1 text-xs font-medium text-[#0E9F8E] dark:text-[#2DD4BF] transition-colors hover:text-[#0B7A6D] hover:dark:text-[#5EEAD4]"
                  >
                    <BookOpen className="size-3.5" />
                    {copy.page.viewCurriculum}
                    <ChevronRight className="size-3.5" />
                  </Link>
                </div>
              )}

              {activeClass && (
                <GradeTable key={activeClass.id} classId={activeClass.id} />
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#9AAEA9] dark:text-muted-foreground">
            <span className="font-medium text-[#5c726d] dark:text-muted-foreground">
              {copy.page.rankLegend}
            </span>
            {[
              {
                label: copy.rank.excellent,
                range: copy.page.rankRange.excellent,
                cls: "bg-emerald-50 text-emerald-700",
              },
              {
                label: copy.rank.good,
                range: copy.page.rankRange.good,
                cls: "bg-blue-50 text-blue-700",
              },
              {
                label: copy.rank.average,
                range: copy.page.rankRange.average,
                cls: "bg-amber-50 text-amber-700",
              },
              {
                label: copy.rank.weak,
                range: copy.page.rankRange.weak,
                cls: "bg-red-50 text-red-600",
              },
            ].map((item) => (
              <span key={item.label} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    item.cls,
                  )}
                >
                  {item.label}
                </span>
                {item.range}
              </span>
            ))}
          </div>
        </>
      )}

      <UsageGuides steps={usageSteps} />
    </div>
  );
};

/* ─── Role-aware entry ──────────────────────────────────────
 * STUDENT → their own assignments ("Bài tập được giao")
 * PARENT  → child portal (homework + fees tabs + QR payment)
 * TUTOR / ADMIN → grade management dashboard
 * ---------------------------------------------------------- */

export const GradesPage = () => {
  const role = useCurrentUserRole();

  if (role === "STUDENT") return <StudentAssignmentsView />;
  if (role === "PARENT") return <ParentPortalView />;
  return <TutorGradesPage />;
};
