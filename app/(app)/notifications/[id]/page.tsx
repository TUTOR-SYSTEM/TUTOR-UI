"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, Clock, Loader2, XCircle } from "lucide-react";

import {
  useNotificationActions,
  NOTIFICATIONS_QUERY_KEY,
} from "@/lib/services/notification.service";
import { getErrorMessage } from "@/lib/axios";
import type { NotificationType } from "@/types";
import { safeRedirectHref } from "@/lib/notification-redirect";
import { useNotificationsCopy } from "@/hooks/useNotificationsCopy.hook";
import { Button } from "@/components/ui/button.ui";

const TYPE_BADGE: Record<NotificationType, string> = {
  TUITION: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  SYSTEM: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300",
  STUDENT: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  TUTOR: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
};
const FALLBACK_BADGE = "bg-muted text-muted-foreground";

export default function NotificationDetailPage() {
  const params = useParams<{ id: string }>();
  const notificationId = params.id;
  const queryClient = useQueryClient();
  const copy = useNotificationsCopy();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });

  const actions = useNotificationActions({ detailId: notificationId });
  const {
    data: notification,
    isLoading,
    error,
  } = actions.detail;
  const markRead = actions.markRead;

  const handleMarkRead = () => {
    if (!notification) return;
    markRead.mutate(notification.id, {
      onSuccess: () => {
        invalidate();
        toast.success(copy.toast.markReadSuccess);
      },
      onError: (err) =>
        toast.error(getErrorMessage(err, copy.toast.markReadError)),
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !notification) {
    return (
      <div className="flex flex-col items-center gap-4 py-20">
        <XCircle className="size-12 text-destructive" />
        <p className="text-sm text-destructive">
          {getErrorMessage(error, copy.detailPage.notFound)}
        </p>
        <Link
          href="/notifications"
          className="text-sm font-medium text-primary hover:underline"
        >
          {copy.detailPage.backToList}
        </Link>
      </div>
    );
  }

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
    <div className="mx-auto max-w-2xl">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <Link
          href="/notifications"
          className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          {copy.detailPage.back}
        </Link>
      </div>

      {/* Card */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        {/* Badge + Mark read */}
        <div className="mb-4 flex items-center justify-between">
          <span
            className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${badge}`}
          >
            {copy.typeLabels[notification.type]}
          </span>
          {!notification.isRead && (
            <Button
              type="button"
              onClick={handleMarkRead}
              loading={markRead.isPending}
            >
              {copy.detailPage.markRead}
            </Button>
          )}
        </div>

        {/* Title */}
        <h1 className="mb-3 text-xl font-bold leading-snug text-foreground">
          {notification.title}
        </h1>

        {/* Timestamp */}
        <div className="mb-5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="size-3.5 shrink-0" />
          {date}
        </div>

        {/* Sub content */}
        {notification.subContent && (
          <p className="mb-3 text-xs text-muted-foreground">{notification.subContent}</p>
        )}

        {/* Content */}
        {notification.content && (
          <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
            {notification.content}
          </p>
        )}

        {/* Action link — nội bộ dùng Link, chỉ URL https ngoài mới mở tab mới */}
        {actionHref && (
          actionHref.startsWith("/") ? (
            <Link
              href={actionHref}
              className="inline-block rounded-lg border border-border px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary-soft"
            >
              {notification.actionLabel ?? copy.detailPanel.defaultAction}
            </Link>
          ) : (
            <a
              href={actionHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-lg border border-border px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary-soft"
            >
              {notification.actionLabel ?? copy.detailPanel.defaultAction}
            </a>
          )
        )}
      </div>
    </div>
  );
}
