"use client";

import { useMemo, useState } from "react";
import { keepPreviousData, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Link from "next/link";
import { Clock, Loader2, Search, X } from "lucide-react";

import {
  useNotificationActions,
  useNotificationCounts,
  NOTIFICATIONS_QUERY_KEY,
} from "@/lib/services/notification.service";
import { getErrorMessage } from "@/lib/axios";
import { safeRedirectHref } from "@/lib/notification-redirect";
import { cn } from "@/lib/utils";
import { useNotificationsCopy } from "@/hooks/useNotificationsCopy.hook";
import { useDebounce } from "@/hooks/useDebounce.hook";
import type {
  NotificationsDictionary,
} from "@/lib/i18n/notifications.dictionary";
import type { NotificationType, ApiNotification, Language } from "@/types";
import UsageGuides, {
  type UsageGuideStep,
} from "@/components/ui/usage-guide.ui";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table.ui";
import { Button } from "@/components/ui/button.ui";
import { Input } from "@/components/ui/input.ui";
import { Pagination } from "@/components/ui/pagination.ui";

/* ─── Config ─── */
const TYPE_TABS: { value: NotificationType | ""; dotClass: string }[] = [
  { value: "", dotClass: "" },
  { value: "SYSTEM", dotClass: "bg-blue-600" },
  { value: "TUITION", dotClass: "bg-orange-500" },
  { value: "STUDENT", dotClass: "bg-emerald-600" },
  { value: "TUTOR", dotClass: "bg-violet-600" },
];

const TYPE_BADGE: Record<NotificationType, string> = {
  TUITION: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  SYSTEM: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300",
  STUDENT: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  TUTOR: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
};
const FALLBACK_BADGE = "bg-muted text-muted-foreground";

const PAGE_SIZE = 5;

/* ─── Detail Panel ─── */
function DetailPanel({
  notification,
  copy,
  onClose,
  onMarkRead,
  markingRead,
}: {
  notification: ApiNotification;
  copy: NotificationsDictionary & { language: Language };
  onClose: () => void;
  onMarkRead: (id: string) => void;
  markingRead: boolean;
}) {
  const badge = TYPE_BADGE[notification.type] ?? FALLBACK_BADGE;
  const locale = copy.language === "vi" ? "vi-VN" : "en-US";
  const date = new Date(notification.createdAt).toLocaleString(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const actionHref = safeRedirectHref(
    notification.detailUrl ?? notification.redirectUrl,
  );

  return (
    <div className="flex w-full flex-col overflow-y-auto rounded-xl border border-border bg-card shadow-sm lg:w-95 lg:shrink-0">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-border-light px-5 pt-5 pb-4">
        <span className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${badge}`}>
          {copy.typeLabels[notification.type]}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={onClose}
          aria-label={copy.detailPanel.close}
          className="text-muted-foreground"
        >
          <X />
        </Button>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-4 px-5 py-4">
        <h2 className="text-base font-bold leading-snug text-foreground">
          {notification.title}
        </h2>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="size-3.5 shrink-0" />
          {date}
        </div>

        {notification.subContent && (
          <p className="text-xs text-muted-foreground">{notification.subContent}</p>
        )}

        {notification.content && (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {notification.content}
          </p>
        )}

        {actionHref && (
          <Link
            href={actionHref}
            className="mt-1 w-full rounded-lg border border-primary py-2 text-center text-sm font-semibold text-primary transition-colors hover:bg-primary-soft"
          >
            {notification.actionLabel ?? copy.detailPanel.defaultAction}
          </Link>
        )}

        {!notification.isRead && (
          <Button
            type="button"
            onClick={() => onMarkRead(notification.id)}
            loading={markingRead}
            className="mt-1 w-full"
          >
            {copy.detailPanel.markRead}
          </Button>
        )}
      </div>
    </div>
  );
}

/* ─── Component ─── */
export default function NotificationsPage() {
  const queryClient = useQueryClient();
  const copy = useNotificationsCopy();
  const [search, setSearch] = useState("");
  // 300ms debounce: không gọi API mỗi phím gõ.
  const debouncedSearch = useDebounce(search.trim(), 300);
  const [activeTab, setActiveTab] = useState<NotificationType | "">("");
  const [page, setPage] = useState(1);
  // Giữ nguyên object đã chọn thay vì tra lại trong list của trang hiện tại — đổi trang/tab/
  // tìm kiếm hay refetch nền không làm panel chi tiết biến mất.
  const [selected, setSelected] = useState<ApiNotification | null>(null);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });

  /* ── list notifications ── */
  const params = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: debouncedSearch || undefined,
      type: activeTab || undefined,
    }),
    [page, debouncedSearch, activeTab],
  );

  const notificationActions = useNotificationActions({
    list: params,
    listOptions: { placeholderData: keepPreviousData },
    detailId: selected?.id,
    detailOptions: { enabled: !!selected },
  });
  const {
    data: apiPayload,
    isPending,
    isError,
    error,
  } = notificationActions.list;

  const notificationList = apiPayload?.data ?? [];
  const pagination = apiPayload?.pagination;
  const totalPages = pagination?.totalPages ?? 1;

  /* ── mark as read ── */
  const markRead = notificationActions.markRead;
  const handleMarkRead = (id: string) => {
    markRead.mutate(id, {
      onSuccess: () => {
        setSelected((prev) =>
          prev && prev.id === id ? { ...prev, isRead: true } : prev,
        );
        invalidate();
      },
      onError: (err) =>
        toast.error(getErrorMessage(err, copy.toast.markReadError)),
    });
  };

  const counts = useNotificationCounts();

  // Ưu tiên chi tiết mới nhất từ server; trong lúc tải thì dùng bản ghi đã chọn.
  const selectedNotification =
    notificationActions.detail.data ?? selected;

  const openDetail = (n: ApiNotification) => {
    setSelected(n);
    if (!n.isRead) {
      handleMarkRead(n.id);
    }
  };

  const usageSteps: UsageGuideStep[] = copy.usageGuide.steps.map((step) => ({
    n: step.n,
    title: step.title,
    body: step.body,
  }));

  return (
    <div className="flex flex-col gap-5">
      {/* ── Search + Filter tabs ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={copy.searchPlaceholder}
            className="w-56 rounded-lg pl-9 pr-3 md:text-sm"
          />
        </div>
      </div>

      {/* ── Filter tabs ── */}
      <div className="flex flex-wrap items-center gap-2">
        {TYPE_TABS.map((tab) => {
          const count = tab.value
            ? (counts[tab.value as NotificationType] ?? 0)
            : counts.total;
          const isActive = activeTab === tab.value;
          const label = tab.value ? copy.typeLabels[tab.value] : copy.allTab;
          return (
            <Button
              key={tab.value}
              type="button"
              variant={isActive ? "default" : "outline"}
              onClick={() => {
                setActiveTab(tab.value);
                setPage(1);
              }}
              className="h-9! gap-1.5 rounded-full px-4 text-sm font-medium"
            >
              {tab.dotClass && !isActive && (
                <span className={cn("size-2 shrink-0 rounded-full", tab.dotClass)} />
              )}
              {label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-xs font-semibold",
                  isActive
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {count}
              </span>
            </Button>
          );
        })}
      </div>

      {/* ── Table + Detail Panel ── */}
      <div
        className={`flex flex-col gap-4 lg:flex-row ${selectedNotification ? "lg:items-start" : ""}`}
      >
        {/* Table */}
        <div className="min-w-0 flex-1 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <Table className="w-full text-sm">
              <TableHeader>
                <TableRow>
                  {[
                    copy.columns.index,
                    copy.columns.type,
                    copy.columns.content,
                    copy.columns.detail,
                  ].map((col, i) => (
                    <TableHead
                      key={col}
                      className={`${i === 3 ? "w-24 text-center" : ""} ${i === 0 ? "w-14" : ""} ${i === 1 ? "w-28" : ""}`}
                    >
                      {col}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {isPending && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-14 text-center text-muted-foreground"
                    >
                      <Loader2 className="mx-auto size-5 animate-spin" />
                    </TableCell>
                  </TableRow>
                )}

                {isError && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-14 text-center text-destructive"
                    >
                      {getErrorMessage(error, copy.loadError)}
                    </TableCell>
                  </TableRow>
                )}

                {!isPending &&
                  !isError &&
                  notificationList.map((n, i) => {
                    const badge = TYPE_BADGE[n.type] ?? FALLBACK_BADGE;
                    const isSelected = n.id === selectedNotification?.id;
                    return (
                      <TableRow
                        key={n.id}
                        onClick={() => openDetail(n)}
                        className={`cursor-pointer border-b border-border-light last:border-0 transition-colors ${
                          isSelected ? "bg-primary-light" : "hover:bg-primary-soft"
                        }`}
                      >
                        {/* STT */}
                        <TableCell className="px-4 py-4 text-muted-foreground font-medium">
                          {String((page - 1) * PAGE_SIZE + i + 1).padStart(
                            2,
                            "0",
                          )}
                        </TableCell>

                        {/* Type badge */}
                        <TableCell className="px-4 py-4">
                          <span
                            className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${badge}`}
                          >
                            {copy.typeLabels[n.type]}
                          </span>
                        </TableCell>

                        {/* Content */}
                        <TableCell className="px-4 py-4">
                          <div className="flex items-start gap-2">
                            <span
                              className={cn(
                                "mt-1 size-2 shrink-0 rounded-full",
                                n.isRead ? "bg-transparent" : "bg-orange-500",
                              )}
                            />
                            <div>
                              <p
                                className={`leading-tight ${
                                  n.isRead
                                    ? "font-medium text-foreground"
                                    : "font-semibold text-foreground"
                                }`}
                              >
                                {n.title}
                              </p>
                              {n.subContent && (
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  {n.subContent}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>

                        {/* Detail link */}
                        <TableCell className="px-4 py-4 text-center">
                          <Button
                            type="button"
                            variant="link"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              openDetail(n);
                            }}
                            className="h-auto! w-auto! p-0 text-sm font-medium"
                          >
                            {copy.viewDetail}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}

                {!isPending && !isError && notificationList.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-14 text-center text-muted-foreground"
                    >
                      {copy.empty}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="border-t border-border-light px-4 py-3">
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selectedNotification && (
          <DetailPanel
            notification={selectedNotification}
            copy={copy}
            onClose={() => setSelected(null)}
            onMarkRead={handleMarkRead}
            markingRead={markRead.isPending}
          />
        )}
      </div>

      <UsageGuides
        title={copy.usageGuide.title}
        steps={usageSteps}
        warning={copy.usageGuide.warning}
      />
    </div>
  );
}
