"use client";

import { useState } from "react";
import { LayoutGrid } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox.ui";
import { Dialog } from "@/components/ui/dialog-form.ui";
import { Label } from "@/components/ui/label.ui";
import type { DashboardWidgetId } from "@/types";

type ManageWidgetsDialogProps = {
  widgets: { id: DashboardWidgetId; title: string }[];
  hidden: DashboardWidgetId[];
  onClose: () => void;
  onSave: (hidden: DashboardWidgetId[]) => void;
  copy: { title: string; subtitle: string; cancel: string; save: string };
};

/** Popup chọn widget: bỏ chọn để xóa khỏi trang chủ, chọn lại để hiện. Mount khi cần mở. */
export function ManageWidgetsDialog({
  widgets,
  hidden,
  onClose,
  onSave,
  copy,
}: ManageWidgetsDialogProps) {
  const [draft, setDraft] = useState(hidden);

  return (
    <Dialog
      isOpen
      icon={LayoutGrid}
      title={copy.title}
      subtitle={copy.subtitle}
      cancelText={copy.cancel}
      onCancel={onClose}
      submitText={copy.save}
      onSubmit={() => {
        onSave(draft);
        onClose();
      }}
      className="w-[420px]"
    >
      {widgets.map(({ id, title }) => (
        <div key={id} className="flex items-center gap-3 rounded-lg border border-border px-3 py-3">
          <Checkbox
            id={`widget-${id}`}
            checked={!draft.includes(id)}
            onCheckedChange={(checked) =>
              setDraft((prev) =>
                checked === true ? prev.filter((item) => item !== id) : [...prev, id],
              )
            }
          />
          <Label htmlFor={`widget-${id}`} className="flex-1 cursor-pointer">
            {title}
          </Label>
        </div>
      ))}
    </Dialog>
  );
}
