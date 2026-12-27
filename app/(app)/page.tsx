"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  GraduationCap,
  LayoutGrid,
  UserCheck,
  Users,
} from "lucide-react";

import { useDashboardActions } from "@/lib/services/dashboard.service";
import { useCurrentUserRole } from "@/hooks";
import { useCurrentUserId } from "@/hooks/useCurrentUserId";
import { useDashboardCopy } from "@/hooks/useDashboardCopy.hook";
import type { DashboardDictionary } from "@/lib/i18n/dashboard.dictionary";
import type {
  DashboardMonthly,
  DashboardUserStats,
  DashboardNotification,
  DashboardNotificationType,
  DashboardScheduleItem,
  DashboardStats,
  DashboardWidgetId,
} from "@/types";
import { DashboardWidget } from "@/components/dashboard/dashboard-widget";
import { ManageWidgetsDialog } from "@/components/dashboard/manage-widgets-dialog";
import { Button } from "@/components/ui/button.ui";
import { cn } from "@/lib/utils";
import { useDashboardWidgetsStore } from "@/zustand/dashboard-widgets.store";
import { useHasHydrated, useHydrateOnMount } from "@/zustand/hydrate";
import { safeRedirectHref } from "@/lib/notification-redirect";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.ui";

const NO_HIDDEN_WIDGETS: DashboardWidgetId[] = [];

/* ─── helpers ─── */
function getGreeting(labels: DashboardDictionary["greeting"]) {
  const h = new Date().getHours();
  if (h < 12) return labels.morning;
  if (h < 18) return labels.afternoon;
  return labels.evening;
}

function formatMillions(n: number, suffix: string) {
  // Dưới 1 triệu hiển thị đủ số (tránh "0tr" khi doanh thu nhỏ nhưng khác 0).
  if (n > 0 && n < 1_000_000) return n.toLocaleString("vi-VN", { maximumFractionDigits: 0 }) + "đ";
  return `${(n / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}${suffix}`;
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

function formatMode(format: string, labels: DashboardDictionary["schedule"]) {
  return format === "ONLINE" ? labels.online : labels.offline;
}

const modeBadge = (format: string) =>
  format === "ONLINE"
    ? "bg-[#E4F6EF] text-[#0B7A6D] dark:bg-[#0E9F8E]/15 dark:text-[#5EEAD4]"
    : "bg-[#FFF0E6] text-[#E85D24] dark:bg-[#E85D24]/15 dark:text-[#FF9A6C]";

type StatCard = {
  label: string;
  value: string;
  sub?: string;
  trend?: string;
  up?: boolean | null;
  icon: React.ElementType;
  accent?: boolean;
};

/* Thẻ thống kê theo role: ADMIN = user toàn hệ thống; TUTOR = học sinh/lớp/buổi/bài chờ chấm;
   STUDENT = lớp/buổi/bài tập; PARENT = các con và dữ liệu của con. */
function buildStats(
  stats: DashboardStats,
  role: string,
  users: DashboardUserStats | null,
  copy: DashboardDictionary,
): StatCard[] {
  const sessionsCard: StatCard = {
    label: copy.stats.sessionsThisWeek,
    value: String(stats.sessionsThisWeek),
    sub: `${stats.sessionsCompletedThisWeek} ${copy.stats.completedSuffix}`,
    icon: CalendarDays,
  };

  if (role === "ADMIN") {
    return [
      {
        label: copy.stats.totalUsers,
        value: String(users?.total ?? 0),
        sub: `${users?.newThisMonth ?? 0} ${copy.stats.newUsersThisMonth}`,
        icon: UserCheck,
      },
      {
        label: copy.stats.tutorsCount,
        value: String(users?.byRole.TUTOR ?? 0),
        icon: GraduationCap,
      },
      {
        label: copy.stats.studentsCount,
        value: String(users?.byRole.STUDENT ?? 0),
        icon: Users,
      },
      {
        label: copy.stats.classesAll,
        value: String(stats.classesCount),
        icon: BookOpen,
      },
    ];
  }

  if (role === "TUTOR") {
    return [
      {
        label: copy.stats.managedStudents,
        value: String(stats.studentsCount),
        icon: Users,
      },
      {
        label: copy.stats.classesTeaching,
        value: String(stats.classesCount),
        icon: BookOpen,
      },
      sessionsCard,
      {
        label: copy.stats.assignmentsToGrade,
        value: String(stats.assignmentsToGrade),
        icon: ClipboardCheck,
        accent: stats.assignmentsToGrade > 0,
      },
    ];
  }

  if (role === "PARENT") {
    return [
      {
        label: copy.stats.childrenCount,
        value: String(stats.childrenCount),
        icon: Users,
      },
      {
        label: copy.stats.classesOfChildren,
        value: String(stats.classesCount),
        icon: BookOpen,
      },
      sessionsCard,
      {
        label: copy.stats.assignmentsPending,
        value: String(stats.assignmentsPending),
        sub: `${stats.assignmentsGraded} ${copy.stats.assignmentsGraded}`,
        icon: ClipboardList,
        accent: stats.assignmentsPending > 0,
      },
    ];
  }

  // STUDENT
  return [
    {
      label: copy.stats.classesLearning,
      value: String(stats.classesCount),
      icon: BookOpen,
    },
    sessionsCard,
    {
      label: copy.stats.assignmentsPending,
      value: String(stats.assignmentsPending),
      icon: ClipboardList,
      accent: stats.assignmentsPending > 0,
    },
    {
      label: copy.stats.assignmentsGraded,
      value: String(stats.assignmentsGraded),
      icon: ClipboardCheck,
    },
  ];
}

/* ─── component ─── */
export default function HomePage() {
  const role = useCurrentUserRole();
  /* Lịch/banner "học" cho STUDENT và PARENT (lớp của mình/của con); "dạy" cho TUTOR/ADMIN. */
  const isLearnerView = role === "STUDENT" || role === "PARENT";
  /* Biểu đồ doanh thu chỉ có nghĩa với ADMIN/TUTOR. */
  const showRevenueChart = role === "ADMIN" || role === "TUTOR";
  const copy = useDashboardCopy();

  const { data, isLoading, isError } = useDashboardActions().overview;

  const today = new Date();
  const dayName = today.toLocaleDateString("vi-VN", { weekday: "long" });
  const dateStr = today.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const stats = data ? buildStats(data.stats, role ?? "", data.users, copy) : [];
  const schedule = data?.todaySchedule ?? [];
  const notifications = data?.recentNotifications ?? [];
  const monthly = data?.monthly ?? [];

  /* ── Widget ẩn/hiện ── */
  const userId = useCurrentUserId() ?? "";
  useHydrateOnMount(useDashboardWidgetsStore);
  const widgetsReady = useHasHydrated(useDashboardWidgetsStore);
  const hidden = useDashboardWidgetsStore((s) => s.hiddenByUser[userId]) ?? NO_HIDDEN_WIDGETS;
  const setHidden = useDashboardWidgetsStore((s) => s.setHidden);
  const [editing, setEditing] = useState(false);
  const [choosing, setChoosing] = useState(false);

  const widgets: { id: DashboardWidgetId; title: string }[] = [
    { id: "stats", title: copy.widgets.statsTitle },
    {
      id: "schedule",
      title: isLearnerView ? copy.schedule.titleStudent : copy.schedule.titleTutor,
    },
    { id: "notifications", title: copy.notifications.title },
    ...(showRevenueChart
      ? [{ id: "revenue" as const, title: copy.revenueChart.titlePrefix }]
      : []),
  ];
  const isShown = (id: DashboardWidgetId) =>
    widgets.some((w) => w.id === id) && !hidden.includes(id);
  const widgetProps = (id: DashboardWidgetId) => ({
    editing,
    removeLabel: copy.widgets.remove(widgets.find((w) => w.id === id)?.title ?? ""),
    onRemove: () => setHidden(userId, [...hidden, id]),
  });

  const notiBadge: Record<
    DashboardNotificationType,
    { label: string; className: string }
  > = {
    SYSTEM: {
      label: copy.notifications.types.system,
      className: "bg-[#EEF2FF] text-[#2563EB] dark:bg-[#2563EB]/15 dark:text-[#93B4FF]",
    },
    TUITION: {
      label: copy.notifications.types.tuition,
      className: "bg-[#FFF0E6] text-[#E85D24] dark:bg-[#E85D24]/15 dark:text-[#FF9A6C]",
    },
    STUDENT: {
      label: copy.notifications.types.student,
      className: "bg-[#E4F6EF] text-[#0B7A6D] dark:bg-[#0E9F8E]/15 dark:text-[#5EEAD4]",
    },
    TUTOR: {
      label: copy.notifications.types.tutor,
      className: "bg-[#F5F3FF] text-[#7C3AED] dark:bg-[#7C3AED]/15 dark:text-[#C4B5FD]",
    },
  };

  return (
    <div className="flex flex-col gap-5">
      {/* ── Banner ── */}
      <div
        className="relative overflow-hidden rounded-2xl p-6 text-white shadow-sm"
        style={{
          background: "linear-gradient(135deg, #0E9F8E 0%, #15C2A8 100%)",
        }}
      >
        <div className="relative z-10">
          <p className="mb-1 text-sm font-medium opacity-80 capitalize">
            {dayName}, {dateStr}
          </p>
          <h2 className="text-2xl text-white font-bold">
            {getGreeting(copy.greeting)}!
          </h2>
          <p className="mt-1 text-sm opacity-80">
            {isLoading
              ? copy.banner.loading
              : isError
                ? copy.overviewError
                : schedule.length > 0
                ? `${copy.banner.hasSessionsPrefix} ${schedule.length} ${
                    isLearnerView
                      ? copy.banner.hasSessionsSuffixStudent
                      : copy.banner.hasSessionsSuffixTutor
                  }`
                : isLearnerView
                  ? copy.banner.noSessionsStudent
                  : copy.banner.noSessionsTutor}
          </p>
        </div>
        <span className="absolute -right-8 -top-8 size-40 rounded-full bg-white/10" />
        <span className="absolute -bottom-6 right-24 size-24 rounded-full bg-white/10" />
      </div>

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400">
          {copy.overviewError}
        </div>
      )}

      {/* ── Thanh chỉnh widget ── */}
      <div className="flex justify-end gap-2">
        {editing && (
          <Button type="button" variant="outline" size="sm" onClick={() => setChoosing(true)}>
            <LayoutGrid className="size-4" />
            {copy.widgets.choose}
          </Button>
        )}
        <Button
          type="button"
          variant={editing ? "default" : "outline"}
          size="sm"
          onClick={() => setEditing((value) => !value)}
          disabled={!widgetsReady}
        >
          {editing ? copy.widgets.done : copy.widgets.edit}
        </Button>
      </div>

      {choosing && (
        <ManageWidgetsDialog
          widgets={widgets}
          hidden={hidden}
          onClose={() => setChoosing(false)}
          onSave={(next) => setHidden(userId, next)}
          copy={{
            title: copy.widgets.dialogTitle,
            subtitle: copy.widgets.dialogSubtitle,
            cancel: copy.widgets.cancel,
            save: copy.widgets.save,
          }}
        />
      )}

      {widgetsReady && widgets.every((w) => hidden.includes(w.id)) && (
        <div className="rounded-xl border border-dashed border-border px-5 py-10 text-center text-sm text-muted-foreground">
          {copy.widgets.empty}
        </div>
      )}

      {/* ── Stat cards ── */}
      {widgetsReady && isShown("stats") && (
      <DashboardWidget {...widgetProps("stats")}>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {isLoading || isError
          ? Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-26 animate-pulse rounded-xl border border-border bg-muted"
              />
            ))
          : stats.map((s) => (
              <div
                key={s.label}
                className={`rounded-xl border p-5 shadow-sm ${
                  s.accent
                    ? "border-[#0E9F8E]/20 bg-[#FFF0E6] dark:border-[#0E9F8E]/30 dark:bg-[#E85D24]/10"
                    : "border-border bg-card"
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{s.label}</span>
                  <s.icon
                    className={`size-4 ${s.accent ? "text-[#E85D24] dark:text-[#FF9A6C]" : "text-muted-foreground"}`}
                  />
                </div>
                <p
                  className={`text-2xl font-bold tracking-tight ${
                    s.accent ? "text-[#E85D24] dark:text-[#FF9A6C]" : "text-foreground"
                  }`}
                >
                  {s.value}
                </p>
                <p
                  className={`mt-1.5 flex items-center gap-1 text-xs font-medium ${
                    s.up === true
                      ? "text-primary"
                      : s.up === false
                        ? "text-red-500"
                        : "text-muted-foreground"
                  }`}
                >
                  {s.up === true && <ArrowUpRight className="size-3.5" />}
                  {s.sub ?? s.trend ?? " "}
                </p>
              </div>
            ))}
      </div>
      </DashboardWidget>
      )}

      {/* ── Two-column section ── */}
      {widgetsReady && (isShown("schedule") || isShown("notifications")) && (
      <div
        className={cn(
          "grid grid-cols-1 gap-4",
          isShown("schedule") && isShown("notifications") && "lg:grid-cols-[1fr_340px]",
        )}
      >
        {/* Schedule table */}
        {isShown("schedule") && (
        <DashboardWidget {...widgetProps("schedule")}>
        <div className="h-full rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h3 className="font-semibold text-foreground">
              {isLearnerView
                ? copy.schedule.titleStudent
                : copy.schedule.titleTutor}
            </h3>
            <Link
              href="/schedule"
              className="text-xs font-medium text-primary hover:underline"
            >
              {copy.schedule.viewWeek}
            </Link>
          </div>
          <Table className="w-full text-sm">
            <TableHeader>
              <TableRow>
                <TableHead className="px-5">
                  {copy.schedule.colTime}
                </TableHead>
                <TableHead className="px-3">
                  {copy.schedule.colClassSubject}
                </TableHead>
                <TableHead className="px-3">
                  {copy.schedule.colLocation}
                </TableHead>
                <TableHead className="px-5">
                  {copy.schedule.colFormat}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="px-5 py-8 text-center text-muted-foreground"
                  >
                    {copy.schedule.loading}
                  </TableCell>
                </TableRow>
              ) : isError ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="px-5 py-8 text-center text-red-600 dark:text-red-400"
                  >
                    {copy.overviewError}
                  </TableCell>
                </TableRow>
              ) : schedule.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="px-5 py-8 text-center text-muted-foreground"
                  >
                    {copy.schedule.emptyToday}
                  </TableCell>
                </TableRow>
              ) : (
                schedule.map((row: DashboardScheduleItem) => (
                  <TableRow
                    key={row.id}
                    className="border-b border-border-light last:border-0 hover:bg-primary-soft transition-colors"
                  >
                    <TableCell className="px-5 py-3 font-medium text-foreground">
                      {formatTime(row.startAt)}
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <p className="font-semibold text-foreground">
                        {row.className}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {row.title ?? row.subject}
                      </p>
                    </TableCell>
                    <TableCell className="px-3 py-3 text-foreground">
                      {row.location ??
                        (row.format === "ONLINE"
                          ? copy.schedule.onlineLocationFallback
                          : "—")}
                    </TableCell>
                    <TableCell className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${modeBadge(row.format)}`}
                      >
                        {formatMode(row.format, copy.schedule)}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        </DashboardWidget>
        )}

        {/* Notifications panel */}
        {isShown("notifications") && (
        <DashboardWidget {...widgetProps("notifications")}>
        <div className="h-full rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h3 className="font-semibold text-foreground">
              {copy.notifications.title}
            </h3>
            <Link
              href="/notifications"
              className="text-xs font-medium text-primary hover:underline"
            >
              {copy.notifications.viewAll}
            </Link>
          </div>
          <div className="divide-y divide-border-light">
            {isLoading ? (
              <div className="px-5 py-8 text-center text-sm text-muted-foreground">
                {copy.notifications.loading}
              </div>
            ) : isError ? (
              <div className="px-5 py-8 text-center text-sm text-red-600 dark:text-red-400">
                {copy.overviewError}
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-muted-foreground">
                {copy.notifications.empty}
              </div>
            ) : (
              notifications.map((n: DashboardNotification, i: number) => {
                const badge = notiBadge[n.type] ?? notiBadge.SYSTEM;
                return (
                  <div
                    key={n.id}
                    className="flex items-start gap-3 px-5 py-3.5"
                  >
                    <span className="mt-0.5 w-5 shrink-0 text-xs text-muted-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    <span className="flex-1 text-sm leading-snug text-foreground">
                      {n.title}
                      {" · "}
                      <Link
                        href={safeRedirectHref(n.detailUrl ?? n.redirectUrl) ?? "/notifications"}
                        className="font-medium text-primary hover:underline"
                      >
                        {n.actionLabel || copy.notifications.detail}
                      </Link>
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
        </DashboardWidget>
        )}
      </div>
      )}

      {/* ── Revenue chart ── */}
      {widgetsReady && isShown("revenue") && (
        <DashboardWidget {...widgetProps("revenue")}>
        <div className="rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-start justify-between border-b border-border-light px-5 py-4">
            <div>
              <h3 className="font-semibold text-foreground">
                {copy.revenueChart.titlePrefix} · {today.getFullYear()}
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {copy.revenueChart.totalYearPrefix}{" "}
                {formatMillions(
                  monthly.reduce((sum, m) => sum + m.revenue, 0),
                  copy.units.millionsSuffix,
                )}{" "}
                · {monthly.reduce((sum, m) => sum + m.sessions, 0)}{" "}
                {copy.revenueChart.sessionsSuffix}
              </p>
            </div>
            <div className="hidden items-center gap-5 text-xs text-muted-foreground sm:flex">
              <span className="flex items-center gap-1.5">
                <span
                  className="inline-block size-2.5 rounded-sm"
                  style={{ background: "#0E9F8E" }}
                />
                {copy.revenueChart.revenueLegend}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block size-2.5 rounded-full bg-[#FF7A45]" />
                {copy.revenueChart.sessionsLegend}
              </span>
            </div>
          </div>
          <div className="px-5 py-5">
            {isLoading ? (
              <div className="h-34 animate-pulse rounded-lg bg-muted" />
            ) : (
              <RevenueChart monthly={monthly} copy={copy} />
            )}
          </div>
        </div>
        </DashboardWidget>
      )}
    </div>
  );
}

function RevenueChart({
  monthly,
  copy,
}: {
  monthly: DashboardMonthly[];
  copy: DashboardDictionary;
}) {
  const monthLabels = copy.revenueChart.monthLabels;
  const chartData =
    monthly.length > 0
      ? monthly.map((m) => ({
          label: monthLabels[m.month - 1] ?? `T${m.month}`,
          revenue: m.revenue,
          sessions: m.sessions,
        }))
      : Array.from({ length: 12 }, (_, i) => ({
          label: monthLabels[i],
          revenue: 0,
          sessions: 0,
        }));
  return (
    <div className="text-muted-foreground">
    <ResponsiveContainer width="100%" height={160}>
      <ComposedChart
        data={chartData}
        margin={{ top: 8, right: 4, left: -16, bottom: 0 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          className="[&_line]:stroke-border"
        />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 10, fill: "currentColor" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          yAxisId="left"
          tick={{ fontSize: 10, fill: "currentColor" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) =>
            v >= 1e6
              ? `${(v / 1e6).toFixed(1)}${copy.units.millionsSuffix}`
              : v >= 1e3
                ? `${(v / 1e3).toFixed(0)}k`
                : String(v)
          }
        />
        <YAxis
          yAxisId="right"
          orientation="right"
          tick={{ fontSize: 10, fill: "#FF7A45" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => `${v} ${copy.units.sessionsShort}`}
        />
        <Tooltip
          contentStyle={{
            borderRadius: 8,
            border: "1px solid var(--border)",
            background: "var(--card)",
            color: "var(--foreground)",
            fontSize: 12,
          }}
          formatter={(value, name) =>
            name === "revenue"
              ? [
                  `${(Number(value) / 1e6).toFixed(1)}${copy.units.millionsSuffix}`,
                  copy.revenueChart.tooltipRevenue,
                ]
              : [String(value), copy.revenueChart.tooltipSessions]
          }
        />
        <Bar
          yAxisId="left"
          dataKey="revenue"
          fill="#0E9F8E"
          fillOpacity={0.85}
          radius={[3, 3, 0, 0]}
          barSize={14}
          name="revenue"
        />
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="sessions"
          stroke="#FF7A45"
          strokeWidth={2}
          dot={{ r: 3, fill: "#FF7A45", strokeWidth: 0 }}
          activeDot={{ r: 5, fill: "#FF7A45", strokeWidth: 2, stroke: "var(--card)" }}
          name="sessions"
        />
      </ComposedChart>
    </ResponsiveContainer>
    </div>
  );
}
