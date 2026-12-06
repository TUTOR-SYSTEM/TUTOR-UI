"use client";

import { useCallback, useMemo, useState } from "react";

import { getErrorMessage } from "@/lib/axios";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { usePost } from "@/lib/axios/query";
import { useAiChatCopy } from "@/hooks/useAiChatCopy.hook";
import type { ApiResponse } from "@/types";

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

/** Chỉ gửi tin nhắn mới: gateway bỏ `history` và server giữ lịch sử theo userId. */
interface ChatRequest {
  message: string;
}

/** Shape returned by `POST /ai-chat/chat` after the Nest response envelope is unwrapped. */
interface ChatReply {
  reply: string;
}

/**
 * Conversation state + send logic for the AI chat widget. Hiển thị lịch sử ở FE; ngữ cảnh
 * hội thoại do server giữ theo userId.
 */
export function useAiChat() {
  const copy = useAiChatCopy();
  const welcomeMessage = useMemo<ChatMessage>(
    () => ({ role: "assistant", content: copy.page.welcome }),
    [copy.page.welcome],
  );
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const mutation = usePost<ApiResponse<ChatReply>, ChatRequest>("/ai-chat/chat");

  const sendMessage = useCallback(
    async (raw: string) => {
      const content = raw.trim();
      if (!content || mutation.isPending) return;

      setMessages((prev) => [...prev, { role: "user", content }]);

      try {
        const body = await mutation.mutateAsync({ message: content });
        const { reply } = unwrapApiData<ChatReply>(body);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: reply || copy.page.replyFallback,
          },
        ]);
      } catch (error) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: getErrorMessage(error, copy.page.errorFallback),
          },
        ]);
      }
    },
    [mutation, copy.page.errorFallback, copy.page.replyFallback],
  );

  const reset = useCallback(
    () => setMessages([welcomeMessage]),
    [welcomeMessage],
  );

  return {
    messages,
    sendMessage,
    reset,
    isSending: mutation.isPending,
  };
}
