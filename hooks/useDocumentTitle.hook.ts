"use client";

import { useEffect } from "react";

/**
 * Keeps the browser tab title in the UI language. Next.js rewrites <title> from the
 * static page metadata after hydration, so a plain effect can be overwritten; watch <head>
 * and re-apply until the translated value sticks.
 */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    const full = `${title} | Gia Sư Pro`;
    const apply = () => {
      if (document.title !== full) document.title = full;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [title]);
}
