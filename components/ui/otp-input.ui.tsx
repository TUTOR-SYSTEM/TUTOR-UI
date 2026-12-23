"use client";

import { useCallback, useId, useMemo, useRef, useState } from "react";
import type { ClipboardEvent, ComponentProps, KeyboardEvent } from "react";

import { cn } from "@/lib/utils";

export type OtpInputProps = Omit<
  ComponentProps<"div">,
  "onChange" | "defaultValue"
> & {
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  "aria-label"?: string;
};

export const onlyDigits = (s: string, maxLen: number) => {
  return s.replace(/\D/g, "").slice(0, maxLen);
};

export function OtpInput({
  length = 6,
  value: valueProp,
  defaultValue = "",
  onChange,
  onComplete,
  disabled,
  className,
  id: idProp,
  "aria-label": ariaLabel = "One-time code",
  ...props
}: OtpInputProps) {
  const autoId = useId();
  const groupId = idProp ?? `otp-${autoId}`;
  const isControlled = valueProp !== undefined;
  const [inner, setInner] = useState(() => onlyDigits(defaultValue, length));
  const digits = isControlled ? onlyDigits(valueProp ?? "", length) : inner;

  // Giữ vị trí từng ô, để xóa một ô ở giữa không dồn các số phía sau. Bên ngoài chỉ nhận chuỗi số.
  const [cells, setCells] = useState<string[]>([]);
  const slots = useMemo(() => {
    const source = cells.join("") === digits ? cells : digits;
    return Array.from({ length }, (_, i) => source[i] ?? "");
  }, [cells, digits, length]);

  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const setSlots = useCallback(
    (next: string[]) => {
      const clean = onlyDigits(next.join(""), length);
      setCells(next);
      if (!isControlled) setInner(clean);
      onChange?.(clean);
      if (clean.length === length) onComplete?.(clean);
    },
    [isControlled, length, onChange, onComplete],
  );

  const focusAt = useCallback(
    (i: number) => {
      const el = inputsRef.current[Math.max(0, Math.min(i, length - 1))];
      queueMicrotask(() => el?.focus());
    },
    [length],
  );

  const handleChange = useCallback(
    (index: number, raw: string) => {
      let nums = raw.replace(/\D/g, "");
      if (nums.length === 0) {
        // Ký tự không phải số thì bỏ qua; chuỗi rỗng là xóa ô.
        if (raw === "") setSlots(slots.map((d, i) => (i === index ? "" : d)));
        return;
      }
      // Gõ thêm vào ô đã có số: bỏ số cũ, giữ số mới.
      const old = slots[index];
      if (old && nums.length === 2) {
        nums = nums[0] === old ? nums[1] : nums[0];
      }
      // Tự điền mã (one-time-code) đưa cả mã vào một ô: đủ mã thì điền từ ô đầu.
      const start = nums.length >= length ? 0 : index;
      const filled = nums.slice(0, length - start);
      setSlots(slots.map((d, i) => filled[i - start] ?? d));
      focusAt(start + filled.length);
    },
    [slots, length, setSlots, focusAt],
  );

  const onKeyDown = useCallback(
    (index: number, e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace") {
        if (slots[index]) return;
        e.preventDefault();
        if (index > 0) {
          setSlots(slots.map((d, i) => (i === index - 1 ? "" : d)));
          focusAt(index - 1);
        }
      }
      // Gõ lại đúng số đang có không sinh `change`, nên tự chuyển sang ô sau.
      if (e.key === slots[index] && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        focusAt(index + 1);
      }
      if (e.key === "ArrowLeft" && index > 0) {
        e.preventDefault();
        focusAt(index - 1);
      }
      if (e.key === "ArrowRight" && index < length - 1) {
        e.preventDefault();
        focusAt(index + 1);
      }
    },
    [slots, length, setSlots, focusAt],
  );

  const onPasteGroup = useCallback(
    (e: ClipboardEvent<HTMLDivElement>) => {
      e.preventDefault();
      const text = onlyDigits(e.clipboardData.getData("text"), length);
      if (!text) return;
      setSlots(Array.from({ length }, (_, i) => text[i] ?? ""));
      focusAt(Math.min(text.length, length - 1));
    },
    [length, setSlots, focusAt],
  );

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      id={groupId}
      data-slot="otp-input"
      onPaste={onPasteGroup}
      className={cn("flex w-full justify-center gap-2 sm:gap-2.5", className)}
      {...props}
    >
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            inputsRef.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="\d*"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          disabled={disabled}
          aria-label={`Digit ${i + 1} of ${length}`}
          className={cn(
            "size-11 rounded-xl border border-input bg-surface-container-lowest text-center font-label text-lg font-semibold tabular-nums text-foreground outline-none transition-colors",
            "focus:border-primary focus:ring-1 focus:ring-primary",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "sm:size-12 sm:text-xl",
          )}
          value={slots[i]}
          onFocus={(e) => e.target.select()}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => onKeyDown(i, e)}
        />
      ))}
    </div>
  );
}
