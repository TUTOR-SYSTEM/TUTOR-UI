"use client";

import { StoredImage } from "@/components/common/stored-image";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

export type SelectOption = {
  label: string;
  value: string;
  /** Dòng phụ nhỏ cạnh/dưới tên (vd SĐT). Có `description` hoặc `avatar` thì option hiển thị dạng "rich". */
  description?: string | null;
  /** Ảnh đại diện; `null` hoặc lỗi ảnh → hiện chữ cái đầu của `label`. Khai `null` để bật avatar mà chưa có ảnh. */
  avatar?: string | null;
};

const isRich = (o: SelectOption) => o.description !== undefined || o.avatar !== undefined;

function OptionAvatar({ option }: { option: SelectOption }) {
  const initial = option.label.trim().charAt(0).toUpperCase() || "?";
  return option.avatar ? (
    <StoredImage src={option.avatar} alt="" className="size-7 shrink-0 rounded-full object-cover" />
  ) : (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
      {initial}
    </span>
  );
}

type SelectProps = {
  options: SelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
};

export const Select = ({
  options,
  value,
  onValueChange,
  placeholder = "Select",
  disabled = false,
  invalid = false,
  className,
}: SelectProps) => {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);

  const selectedOption = options.find((opt) => opt.value === value);
  const hasRich = options.some(isRich);

  /* close on outside click (the panel is portaled, so it is outside wrapperRef) */
  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!wrapperRef.current?.contains(target) && !panelRef.current?.contains(target)) setOpen(false);
    };
    window.addEventListener("mousedown", onMouseDown);
    return () => window.removeEventListener("mousedown", onMouseDown);
  }, []);

  /* The panel is portaled to <body> with fixed position so it overlays dialogs and never grows
     a scrollable parent (e.g. a Dialog body). Re-anchor on scroll/resize while it is open. */
  useEffect(() => {
    if (!open) return;
    const update = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPos({ top: rect.bottom + 4, left: rect.left, width: rect.width });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open]);

  /* close on Escape */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div
      ref={wrapperRef}
      data-testid="select"
      className={cn("relative inline-flex w-full", className)}
    >
      {/* ── Trigger — mirrors Input styling ── */}
      <button
        ref={triggerRef}
        type="button"
        data-testid="select-button"
        disabled={disabled}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((p) => !p)}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-md",
          "border border-solid border-input bg-surface-container-lowest",
          "px-3 text-sm outline-none",
          "transition-[border-color,box-shadow] duration-200",
          selectedOption ? "text-foreground" : "text-muted-foreground",
          "focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary",
          open && "border-primary ring-1 ring-primary",
          invalid &&
            "border-destructive ring-2 ring-destructive/35 focus-visible:border-destructive focus-visible:ring-destructive/40",
          disabled &&
            "pointer-events-none cursor-not-allowed bg-muted/50 opacity-50",
        )}
      >
        {selectedOption && isRich(selectedOption) ? (
          <span className="flex min-w-0 items-center gap-2">
            {selectedOption.avatar !== undefined && <OptionAvatar option={selectedOption} />}
            <span className="truncate">{selectedOption.label}</span>
            {selectedOption.description && (
              <span className="truncate text-xs text-muted-foreground">
                {selectedOption.description}
              </span>
            )}
          </span>
        ) : (
          <span className="truncate">{selectedOption?.label ?? placeholder}</span>
        )}
        <ChevronDown
          className={cn(
            "ml-2 size-4 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {/* ── Dropdown panel ── */}
      {open && pos && createPortal(
        <div
          ref={panelRef}
          data-testid="select-options"
          role="listbox"
          style={{ top: pos.top, left: pos.left, width: pos.width }}
          className={cn(
            "fixed z-[60] overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-lg",
            hasRich ? "max-h-[calc(5*3rem+0.5rem)]" : "max-h-[calc(5*2.25rem+0.5rem)]",
          )}
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                data-testid="select-item"
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onValueChange(option.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2.5 text-left text-sm",
                  isRich(option) ? "min-h-12 py-1.5" : "h-9",
                  "transition-colors hover:bg-muted",
                  isSelected && "bg-primary/10 font-medium text-primary",
                )}
              >
                <span className="inline-flex size-4 shrink-0 items-center justify-center">
                  {isSelected && <Check className="size-3.5" />}
                </span>
                {isRich(option) ? (
                  <>
                    {option.avatar !== undefined && <OptionAvatar option={option} />}
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate">{option.label}</span>
                      {option.description && (
                        <span className="truncate text-xs font-normal text-muted-foreground">
                          {option.description}
                        </span>
                      )}
                    </span>
                  </>
                ) : (
                  <span>{option.label}</span>
                )}
              </button>
            );
          })}
        </div>,
        document.body,
      )}
    </div>
  );
};
