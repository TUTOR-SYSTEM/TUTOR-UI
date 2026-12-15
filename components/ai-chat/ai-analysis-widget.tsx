"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  RotateCcw,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button.ui";
import { useAiChat } from "@/hooks/useAiChat.hook";
import { useAiChatCopy } from "@/hooks/useAiChatCopy.hook";
import { useCurrentUserRoleOrNull } from "@/hooks/useCurrentUserRole";
import { AI_CHAT_ROLES } from "@/lib/rbac/route-access";
import type { AiAnalysisTaskId } from "@/lib/i18n/ai-chat.dictionary";
import { cn } from "@/lib/utils";

type AnalysisTask = {
  id: AiAnalysisTaskId;
  icon: LucideIcon;
  prompt: string;
};

/** Nhãn/mô tả lấy từ `aiChatDictionary`; prompt gửi BE giữ tiếng Việt. */
const ANALYSIS_TASKS: AnalysisTask[] = [
  {
    id: "overview",
    icon: LayoutDashboard,
    prompt:
      "Phân tích tổng quan hoạt động hôm nay: buổi học, bài tập chờ chấm và việc cần chú ý.",
  },
  {
    id: "fees",
    icon: Wallet,
    prompt:
      "Phân tích tình hình học phí tháng này: đã thu, chưa thu, quá hạn và học sinh cần nhắc đóng phí.",
  },
  {
    id: "exercises",
    icon: ClipboardList,
    prompt:
      "Phân tích tiến độ bài tập: số bài đã giao, đang chờ chấm và học sinh chưa nộp bài.",
  },
  {
    id: "schedule",
    icon: CalendarClock,
    prompt:
      "Phân tích lịch dạy tuần này: các buổi học sắp tới và xung đột lịch nếu có.",
  },
];

/* Chỉ mount khi role được phép dùng AI (cùng danh sách với `/ai-chat`), tránh chạy hook cho ADMIN. */
export default function AiAnalysisWidget() {
  const role = useCurrentUserRoleOrNull();
  if (!role || !AI_CHAT_ROLES.includes(role)) return null;
  return <AiAnalysisWidgetInner />;
}

function AiAnalysisWidgetInner() {
  const copy = useAiChatCopy();
  const [open, setOpen] = useState(false);
  const [activeTask, setActiveTask] = useState<AnalysisTask | null>(null);
  /** Index của messages ngay trước lượt hiện tại — chỉ lấy reply sinh ra sau mốc này. */
  const [runStart, setRunStart] = useState(0);
  const { messages, sendMessage, reset, isSending } = useAiChat();

  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    resultRef.current?.scrollTo({
      top: resultRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  /**
   * R-19: `messages` luôn bắt đầu bằng lời chào của trợ lý, nên "assistant message cuối" sẽ là
   * lời chào (lần đầu) hoặc đáp án của lần chạy trước (khi chạy lại). Chỉ tìm reply trong phần
   * tin nhắn phát sinh sau khi bấm chạy tác vụ hiện tại.
   */
  const currentReply = useMemo(
    () => messages.slice(runStart).find((m) => m.role === "assistant"),
    [messages, runStart],
  );

  const runTask = async (task: AnalysisTask) => {
    // sendMessage bỏ qua khi đang gửi; không đổi tiêu đề sang tác vụ khác trong lúc đó.
    if (isSending) return;
    setRunStart(messages.length);
    setActiveTask(task);
    await sendMessage(task.prompt);
  };

  const backToMenu = () => setActiveTask(null);

  const close = () => {
    setOpen(false);
    setActiveTask(null);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div
          className={cn(
            "flex h-[32rem] w-[22rem] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden",
            "rounded-2xl border border-border bg-card text-card-foreground shadow-2xl",
            "animate-in fade-in slide-in-from-bottom-4 duration-200",
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2">
              {activeTask ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={backToMenu}
                  title={copy.widget.backTitle}
                  aria-label={copy.widget.backTitle}
                  className="-ml-1 text-primary-foreground hover:bg-white/15"
                >
                  <ArrowLeft className="size-4" />
                </Button>
              ) : (
                <Sparkles className="size-5" />
              )}
              <span className="text-sm font-semibold">
                {activeTask
                  ? copy.widget.tasks[activeTask.id].label
                  : copy.widget.title}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {activeTask && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => void runTask(activeTask)}
                  title={copy.widget.rerunTitle}
                  aria-label={copy.widget.rerunTitle}
                  disabled={isSending}
                  className="text-primary-foreground hover:bg-white/15"
                >
                  <RotateCcw className="size-4" />
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={close}
                title={copy.widget.closeTitle}
                aria-label={copy.widget.closeTitle}
                className="text-primary-foreground hover:bg-white/15"
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>

          {/* Body */}
          {activeTask ? (
            <div
              ref={resultRef}
              className="flex-1 space-y-3 overflow-y-auto p-4"
            >
              {!currentReply?.content ? (
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-muted px-3.5 py-3 w-fit">
                  <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
                </div>
              ) : (
                <div className="whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-muted px-3.5 py-2.5 text-sm text-foreground">
                  {currentReply?.content}
                </div>
              )}

              <Link
                href="/ai-chat"
                onClick={() => reset()}
                className="flex w-fit items-center gap-1.5 text-xs font-medium text-primary hover:underline"
              >
                {copy.widget.continueInChat}
                <ExternalLink className="size-3" />
              </Link>
            </div>
          ) : (
            <div className="flex-1 space-y-2 overflow-y-auto p-3">
              {ANALYSIS_TASKS.map((task) => {
                const Icon = task.icon;
                return (
                  <Button
                    key={task.id}
                    type="button"
                    variant="ghost"
                    onClick={() => void runTask(task)}
                    disabled={isSending}
                    className={cn(
                      "flex h-auto! w-full! items-start justify-start gap-3 rounded-xl border border-border bg-background p-3 text-left",
                      "transition-colors hover:border-primary/50 hover:bg-muted",
                    )}
                  >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-[18px]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {copy.widget.tasks[task.id].label}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {copy.widget.tasks[task.id].description}
                      </p>
                    </div>
                  </Button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Floating toggle button */}
      <Button
        type="button"
        variant="ghost"
        onClick={() => setOpen((v) => !v)}
        title={open ? copy.widget.closeTitle : copy.widget.openTitle}
        aria-label={open ? copy.widget.closeTitle : copy.widget.openTitle}
        className={cn(
          "flex h-14! w-14 items-center justify-center rounded-full shadow-lg",
          "bg-primary text-primary-foreground transition-all hover:scale-105 hover:bg-primary/90",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        )}
      >
        {open ? <X className="size-6" /> : <Sparkles className="size-6" />}
      </Button>
    </div>
  );
}
