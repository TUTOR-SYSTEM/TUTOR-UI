"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Award,
  BookText,
  CalendarCheck,
  ClipboardCheck,
  Search,
  ShieldOff,
} from "lucide-react";

import { useGet } from "@/lib/axios/query";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { getErrorMessage } from "@/lib/axios";
import { useCurrentUserRole } from "@/hooks/useCurrentUserRole";
import type {
  AttendanceTrendPoint,
  ClassReportRow,
  ClassReportsApiPayload,
  LearningReportSummary,
} from "@/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.ui";
import { Input } from "@/components/ui/input.ui";
import { Pagination } from "@/components/ui/pagination.ui";
import { useReportsCopy } from "@/hooks/useReportsCopy.hook";

const PAGE_SIZE = 8;

function rateBadgeClass(rate: number): string {
  if (rate >= 90) return "bg-[#E4F6EF] dark:bg-primary-light text-[#0B7A6D] dark:text-[#5EEAD4]";
  if (rate >= 70) return "bg-[#FEF3C7] dark:bg-[#F59E0B]/15 text-[#B45309] dark:text-[#FCD34D]";
  return "bg-[#FEE2E2] dark:bg-[#ef4444]/15 text-[#DC2626] dark:text-red-400";
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#EEF3F1] dark:bg-muted">
        <div
          className="h-full rounded-full"
          style={{
            width: `${Math.min(100, Math.max(0, value))}%`,
            background: "#0E9F8E",
          }}
        />
      </div>
      <span className="text-xs font-medium text-[#16302b] dark:text-foreground">{value}%</span>
    </div>
  );
}

export function ReportsPage() {
  const copy = useReportsCopy();
  const role = useCurrentUserRole();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const isAdmin = role === "ADMIN";

  const {
    data: summary,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
  } = useGet<unknown, LearningReportSummary>(
    ["reports", "learning", "summary"],
    "/reports/learning/summary",
    {
      select: (raw) => unwrapApiData<LearningReportSummary>(raw),
      enabled: isAdmin,
    },
  );

  const { data: trend, isLoading: isTrendLoading } = useGet<
    unknown,
    AttendanceTrendPoint[]
  >(
    ["reports", "learning", "attendance-trend"],
    "/reports/learning/attendance-trend",
    {
      select: (raw) => unwrapApiData<AttendanceTrendPoint[]>(raw),
      enabled: isAdmin,
    },
  );

  const params: Record<string, unknown> = { page, limit: PAGE_SIZE };
  if (search.trim()) params.search = search.trim();

  const {
    data: classPayload,
    isPending: isClassesPending,
    isError: isClassesError,
    error: classesError,
  } = useGet<unknown, ClassReportsApiPayload>(
    ["reports", "learning", "classes", page, search],
    "/reports/learning/classes",
    {
      params,
      select: (raw) => unwrapApiData<ClassReportsApiPayload>(raw),
      enabled: isAdmin,
    },
  );

  const classRows = useMemo(() => classPayload?.data ?? [], [classPayload]);
  const totalPages = classPayload?.pagination.totalPages ?? 1;

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E7EEEC] dark:border-border bg-white dark:bg-card py-24 text-center shadow-sm">
        <span className="flex size-12 items-center justify-center rounded-full bg-[#FFF0E6] dark:bg-[#E85D24]/15">
          <ShieldOff className="size-6 text-[#E85D24] dark:text-[#FF9A6C]" />
        </span>
        <h2 className="text-lg font-bold text-[#16302b] dark:text-foreground">
          {copy.accessDenied.title}
        </h2>
        <p className="max-w-sm text-sm text-[#8AA09B] dark:text-muted-foreground">
          {copy.accessDenied.body}
        </p>
      </div>
    );
  }

  const statTiles = [
    {
      label: copy.stats.activeClasses,
      value: summary ? String(summary.activeClasses) : "—",
      icon: BookText,
    },
    {
      label: copy.stats.attendanceRate,
      value: summary ? `${summary.avgAttendanceRate}%` : "—",
      icon: CalendarCheck,
    },
    {
      label: copy.stats.curriculumProgress,
      value: summary ? `${summary.avgCurriculumProgress}%` : "—",
      icon: BookText,
    },
    {
      label: copy.stats.submissionRate,
      value: summary ? `${summary.submissionRate}%` : "—",
      icon: ClipboardCheck,
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* ── Header ── */}
      <div>
        <h1 className="text-2xl font-bold text-[#16302b] dark:text-foreground">
          {copy.header.title}
        </h1>
        <p className="mt-1 text-sm text-[#8AA09B] dark:text-muted-foreground">
          {copy.header.subtitle}
        </p>
      </div>

      {isSummaryError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
          {copy.summaryError}
        </div>
      )}

      {/* ── Stat tiles ── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {isSummaryLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-26 animate-pulse rounded-xl border border-[#E7EEEC] dark:border-border bg-[#F3F7F5] dark:bg-muted"
              />
            ))
          : statTiles.map((s) => (
              <div
                key={s.label}
                className="rounded-xl border border-[#E7EEEC] dark:border-border bg-white dark:bg-card p-5 shadow-sm"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-[#8AA09B] dark:text-muted-foreground">{s.label}</span>
                  <s.icon className="size-4 text-[#9AAEA9] dark:text-muted-foreground" />
                </div>
                <p className="text-2xl font-bold tracking-tight text-[#16302b] dark:text-foreground">
                  {s.value}
                </p>
              </div>
            ))}
      </div>

      {/* ── Attendance trend chart ── */}
      <div className="rounded-xl border border-[#E7EEEC] dark:border-border bg-white dark:bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-[#EEF3F1] dark:border-border-light px-5 py-4">
          <div>
            <h3 className="font-semibold text-[#16302b] dark:text-foreground">
              {copy.chart.title}
            </h3>
            <p className="mt-0.5 text-xs text-[#8AA09B] dark:text-muted-foreground">
              {copy.chart.subtitle}
            </p>
          </div>
          <span className="flex items-center gap-1.5 text-xs text-[#8AA09B] dark:text-muted-foreground">
            <span
              className="inline-block size-2.5 rounded-sm"
              style={{ background: "#0E9F8E" }}
            />
            {copy.chart.legend}
          </span>
        </div>
        <div className="px-5 py-5">
          {isTrendLoading ? (
            <div className="h-40 animate-pulse rounded-lg bg-[#F3F7F5] dark:bg-muted" />
          ) : !trend || trend.length === 0 ? (
            <div className="flex h-40 items-center justify-center text-sm text-[#9AAEA9] dark:text-muted-foreground">
              {copy.chart.empty}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart
                data={trend}
                margin={{ top: 8, right: 4, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E7EEEC"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 10, fill: "#9AAEA9" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "#9AAEA9" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}%`}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid #E7EEEC",
                    background: "#fff",
                    fontSize: 12,
                  }}
                  formatter={(value) => [`${Number(value)}%`, copy.chart.tooltipLabel]}
                />
                <Bar
                  dataKey="rate"
                  fill="#0E9F8E"
                  fillOpacity={0.85}
                  radius={[3, 3, 0, 0]}
                  barSize={22}
                  name="rate"
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── Per-class table ── */}
      <div className="overflow-hidden rounded-xl border border-[#E7EEEC] dark:border-border bg-white dark:bg-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF3F1] dark:border-border-light px-5 py-4">
          <h3 className="font-semibold text-[#16302b] dark:text-foreground">
            {copy.table.title}
          </h3>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-[#9AAEA9] dark:text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={copy.table.searchPlaceholder}
              className="h-10! w-56 rounded-lg pl-9 pr-3"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table className="w-full text-sm">
            <TableHeader>
              <TableRow>
                {[
                  copy.table.className,
                  copy.table.tutor,
                  copy.table.students,
                  copy.table.attendance,
                  copy.table.progress,
                  copy.table.assignments,
                  copy.table.averageScore,
                ].map((col) => (
                  <TableHead
                    key={col}
                    className="px-4"
                  >
                    {col}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {classRows.map((row: ClassReportRow) => (
                <TableRow
                  key={row.classId}
                  className="border-b border-[#EEF3F1] dark:border-border-light last:border-0 hover:bg-[#F1FBF9] dark:hover:bg-primary-soft transition-colors"
                >
                  <TableCell className="px-4 py-3.5 font-semibold text-[#16302b] dark:text-foreground">
                    {row.className}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-[#16302b] dark:text-foreground">
                    {row.tutorName}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-[#16302b] dark:text-foreground">
                    {row.studentCount}
                  </TableCell>
                  <TableCell className="px-4 py-3.5">
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${rateBadgeClass(row.attendanceRate)}`}
                    >
                      {row.attendanceRate}%
                    </span>
                  </TableCell>
                  <TableCell className="px-4 py-3.5">
                    <ProgressBar value={row.curriculumProgress} />
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-[#16302b] dark:text-foreground">
                    {row.assignmentsSubmitted}/{row.assignmentsTotal}
                  </TableCell>
                  <TableCell className="px-4 py-3.5">
                    {row.averageScore !== null ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#16302b] dark:text-foreground">
                        <Award className="size-3.5 text-[#FF7A45]" />
                        {row.averageScore.toFixed(1)}
                      </span>
                    ) : (
                      <span className="text-[#9AAEA9] dark:text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}

              {!isClassesPending &&
                !isClassesError &&
                classRows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-14 text-center text-[#9AAEA9] dark:text-muted-foreground">
                    {copy.table.empty}
                  </TableCell>
                </TableRow>
              )}
              {isClassesPending && (
                <TableRow>
                  <TableCell colSpan={7} className="py-14 text-center text-[#9AAEA9] dark:text-muted-foreground">
                    {copy.table.loading}
                  </TableCell>
                </TableRow>
              )}
              {isClassesError && (
                <TableRow>
                  <TableCell colSpan={7} className="py-14 text-center text-red-500">
                    {getErrorMessage(classesError, copy.table.errorFallback)}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        <div className="border-t border-[#EEF3F1] dark:border-border-light px-4 py-3">
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
}
