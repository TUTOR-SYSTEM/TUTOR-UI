"use client";

import { Minus } from "lucide-react";

import { Button } from "@/components/ui/button.ui";
import { cn } from "@/lib/utils";

/** Khung một widget; ở chế độ chỉnh sửa có nút "−" ở góc trên trái để gỡ khỏi trang chủ. */
export function DashboardWidget({
  editing,
  removeLabel,
  onRemove,
  className,
  children,
}: {
  editing: boolean;
  removeLabel: string;
  onRemove: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("relative min-w-0", className)}>
      {/* inert: đang chỉnh sửa thì không bấm nhầm vào link bên trong widget. */}
      <div
        inert={editing}
        className={cn(
          "h-full",
          editing && "rounded-xl outline-2 outline-offset-2 outline-dashed outline-primary/40",
        )}
      >
        {children}
      </div>
      {editing && (
        <Button
          type="button"
          variant="secondary"
          size="icon-xs"
          aria-label={removeLabel}
          title={removeLabel}
          onClick={onRemove}
          className="absolute -left-2 -top-2 z-10 rounded-full! border border-border shadow-md"
        >
          <Minus className="size-3.5" strokeWidth={3} />
        </Button>
      )}
    </div>
  );
}
