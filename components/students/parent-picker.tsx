"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button.ui";
import { Input } from "@/components/ui/input.ui";
import { FormField } from "@/components/ui/form-field.ui";
import { useDebounce } from "@/hooks/useDebounce.hook";
import { useStudentsCopy } from "@/hooks/useStudentsCopy.hook";
import { longestWord, matchParentName, type ParentMatch } from "@/lib/parent-match";
import { useStudentActions } from "@/lib/services/student.service";
import { useLocale } from "@/hooks/useLocale.hook";
import { formatPersonName } from "@/lib/format/person-name";
import type { ApiManagedUser, Language, ParentOption } from "@/types";

const SUGGESTION_LIMIT = 5;

export function toParentOption(user: ApiManagedUser, language: Language): ParentOption {
  return {
    id: user.id,
    name: formatPersonName(user.firstName, user.lastName, language) || user.email || "",
    firstName: user.firstName?.trim() ?? "",
    lastName: user.lastName?.trim() ?? "",
    phone: user.phone ?? null,
    email: user.email ?? null,
    avatar: user.avatar ?? null,
  };
}

type Suggestion = { parent: ParentOption; match: ParentMatch };

/** Họ / Tên as two inputs; the search term is the combined name. */
type SplitName = {
  lastName: string;
  firstName: string;
  onLastNameChange: (value: string) => void;
  onFirstNameChange: (value: string) => void;
  lastLabel: string;
  firstLabel: string;
  lastPlaceholder: string;
  firstPlaceholder: string;
  /** Marks both Họ and Tên as required (`*`). */
  required?: boolean;
  lastError?: string;
  firstError?: string;
};

type ParentPickerProps = {
  label: string;
  placeholder: string;
  required?: boolean;
  /** Parent name as typed; typing drives the debounced search. Ignored when `split` is set. */
  value?: string;
  onValueChange?: (value: string) => void;
  /** Render Họ + Tên inputs instead of a single full-name input. */
  split?: SplitName;
  /** Parent picked from the suggestions; the parent fields follow it. */
  linked: ParentOption | null;
  onLink: (parent: ParentOption) => void;
  /** Called when the typed name no longer matches `linked` (the link is dropped). */
  onUnlink?: () => void;
  disabled?: boolean;
  /** Hide the "trùng tên" suggestion list (the name inputs still work as plain fields). */
  hideSuggestions?: boolean;
  /** Validation error for the typed name (shown under the input). */
  error?: string;
};

/**
 * Parent-name field with suggestions: after a debounce it lists existing PARENT users whose
 * name matches the typed text, then users with a similar name (typo / partial word).
 */
export function ParentPicker({
  label,
  placeholder,
  required,
  value: singleValue = "",
  onValueChange,
  split,
  linked,
  onLink,
  onUnlink,
  disabled,
  hideSuggestions = false,
  error,
}: ParentPickerProps) {
  const copy = useStudentsCopy();
  const { language } = useLocale();
  const value = split
    ? formatPersonName(split.firstName, split.lastName, language)
    : singleValue;
  const search = useDebounce(value.trim(), 300);
  const hasSearch = search.length > 0;
  const enabled = hasSearch && !disabled && !hideSuggestions;

  // Full term: finds names containing the typed text. Goes through /students/parents, which TUTORs
  // may call too (they only see their own parents); `generateCode` is switched off, it is not needed here.
  const byTerm = useStudentActions({
    parents: { page: 1, limit: 20, search },
    parentsOptions: { enabled },
    generateCodeOptions: { enabled: false },
  }).parents;
  // Longest word: finds similar names the full term misses (e.g. "Nguyen" in "Nguyễn Văn A").
  const word = longestWord(search);
  const byWord = useStudentActions({
    parents: { page: 1, limit: 20, search: word },
    parentsOptions: { enabled: enabled && word.length >= 2 && word !== search },
    generateCodeOptions: { enabled: false },
  }).parents;

  const pool = new Map<string, ApiManagedUser>();
  for (const user of [...(byTerm.data?.parents ?? []), ...(byWord.data?.parents ?? [])]) {
    pool.set(user.id, user);
  }
  const ranked: Suggestion[] = [];
  pool.forEach((user) => {
    const parent = toParentOption(user, language);
    const match = matchParentName(parent.name, search);
    if (match) ranked.push({ parent, match });
  });
  const matched = ranked.filter((s) => s.match !== "similar").slice(0, SUGGESTION_LIMIT);
  const similar = ranked.filter((s) => s.match === "similar").slice(0, SUGGESTION_LIMIT);
  const isFetching = byTerm.isFetching || byWord.isFetching;

  // Danh sách gợi ý bị ẩn khi ô mất focus (BUG-G: nếu không, nó đè lên nút Lưu). Gõ lại sẽ mở lại.
  const [dismissed, setDismissed] = useState(false);
  // Once a parent is picked the name field shows that parent; hide the list until the user types again.
  const showSuggestions = enabled && !dismissed && value.trim() !== linked?.name;

  // The list floats above the page (portal + fixed) so it overlays the dialog footer instead of
  // pushing content or scrolling the dialog body. Re-anchor on scroll/resize while it is open.
  const anchorRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; width: number; maxHeight: number } | null>(null);
  useEffect(() => {
    if (!showSuggestions) return;
    const update = () => {
      const rect = anchorRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPos({
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width,
        maxHeight: Math.max(120, window.innerHeight - rect.bottom - 16),
      });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [showSuggestions]);

  const handleChange = (next: string) => {
    setDismissed(false);
    onValueChange?.(next);
    if (linked && next.trim() !== linked.name) onUnlink?.();
  };

  const handleSplitChange = (part: "last" | "first", next: string) => {
    if (!split) return;
    setDismissed(false);
    if (part === "last") split.onLastNameChange(next);
    else split.onFirstNameChange(next);
    const combined = formatPersonName(
      part === "first" ? next : split.firstName,
      part === "last" ? next : split.lastName,
      language,
    );
    if (linked && combined.trim() !== linked.name) onUnlink?.();
  };

  const handlePick = (parent: ParentOption) => {
    onLink(parent);
    if (split) {
      split.onLastNameChange(parent.lastName);
      split.onFirstNameChange(parent.firstName);
    } else {
      onValueChange?.(parent.name);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div ref={anchorRef}>
      {split ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label={split.lastLabel}
            htmlFor="parent-picker-last-name"
            required={split.required}
            error={split.lastError}
          >
            <Input
              id="parent-picker-last-name"
              value={split.lastName}
              onChange={(e) => handleSplitChange("last", e.target.value)}
              onBlur={() => setDismissed(true)}
              placeholder={split.lastPlaceholder}
              disabled={disabled}
              invalid={!!split.lastError}
              autoComplete="off"
            />
          </FormField>
          <FormField
            label={split.firstLabel}
            htmlFor="parent-picker-first-name"
            required={split.required}
            error={split.firstError}
          >
            <Input
              id="parent-picker-first-name"
              value={split.firstName}
              onChange={(e) => handleSplitChange("first", e.target.value)}
              onBlur={() => setDismissed(true)}
              placeholder={split.firstPlaceholder}
              disabled={disabled}
              invalid={!!split.firstError}
              autoComplete="off"
            />
          </FormField>
        </div>
      ) : (
        <FormField label={label} htmlFor="parent-picker-name" required={required} error={error}>
          <Input
            id="parent-picker-name"
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={() => setDismissed(true)}
            placeholder={placeholder}
            disabled={disabled}
            invalid={!!error}
            autoComplete="off"
          />
        </FormField>
      )}
      </div>

      {linked && !showSuggestions && (
        <p className="text-xs text-muted-foreground">{copy.parentPicker.linkedHint}</p>
      )}

      {showSuggestions &&
        pos &&
        createPortal(
          // Giữ focus ở ô nhập khi bấm vào gợi ý, để onBlur không đóng danh sách trước khi chọn.
          <div
            style={{ top: pos.top, left: pos.left, width: pos.width, maxHeight: pos.maxHeight }}
            onMouseDown={(e) => e.preventDefault()}
            className="fixed z-[60] flex flex-col gap-2 overflow-y-auto rounded-md border border-input bg-card p-2 shadow-lg"
          >
            {matched.length === 0 && similar.length === 0 && (
              <p className="px-1 py-1 text-xs text-muted-foreground">
                {isFetching ? copy.parentPicker.searching : copy.parentPicker.noResults}
              </p>
            )}
            {matched.length > 0 && (
              <SuggestionGroup title={copy.parentPicker.matchedGroup} items={matched} onPick={handlePick} />
            )}
            {similar.length > 0 && (
              <SuggestionGroup title={copy.parentPicker.similarGroup} items={similar} onPick={handlePick} />
            )}
          </div>,
          document.body,
        )}

    </div>
  );
}

function SuggestionGroup({
  title,
  items,
  onPick,
}: {
  title: string;
  items: Suggestion[];
  onPick: (parent: ParentOption) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-muted-foreground">{title}</span>
      <div className="flex flex-col divide-y divide-border overflow-hidden rounded-md border border-input bg-surface-container-lowest">
        {items.map(({ parent }) => (
          <Button
            key={parent.id}
            type="button"
            variant="ghost"
            onClick={() => onPick(parent)}
            className="h-auto! w-full! justify-start! rounded-none! px-3! py-2! text-left"
          >
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium text-foreground">{parent.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {parent.phone || parent.email || ""}
              </span>
            </span>
          </Button>
        ))}
      </div>
    </div>
  );
}
