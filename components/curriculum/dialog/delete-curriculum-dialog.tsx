"use client";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/ui/confirm-dialog.ui";
import { getErrorMessage } from "@/lib/axios";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { useCurriculumCopy } from "@/hooks/useCurriculumCopy.hook";
import {
  CURRICULUM_QUERY_KEY,
  useCurriculumActions,
} from "@/lib/services/curriculum.service";

type Props = {
  framework: { id: string; subject: string; grade: string; code: string } | null;
  onClose: () => void;
};

export function DeleteCurriculumDialog({ framework, onClose }: Props) {
  const copy = useCurriculumCopy();
  const t = copy.deleteDialog;
  const open = framework !== null;
  const queryClient = useQueryClient();

  const { delete: remove } = useCurriculumActions();
  const loading = remove.isPending;

  const handleConfirm = () => {
    if (!framework) return;
    remove.mutate(framework.id, {
      onSuccess: (res) => {
        queryClient.invalidateQueries({ queryKey: CURRICULUM_QUERY_KEY });
        // BE trả `data: false` khi không có dòng nào bị xoá (bản ghi đã biến mất).
        if (unwrapApiData<boolean>(res)) {
          toast.success(t.toastSuccess);
        } else {
          toast.error(t.toastNothingDeleted);
        }
        onClose();
      },
      onError: (err) => toast.error(getErrorMessage(err, t.toastErrorFallback)),
    });
  };

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={handleConfirm}
      loading={loading}
      confirmLabel={t.confirmLabel}
      description={
        <>
          <p>
            {t.descriptionPrefix}
            <span className="font-semibold text-foreground">
              {framework
                ? `${framework.subject} – Khối ${framework.grade} (${framework.code})`
                : t.descriptionFallbackSubject}
            </span>
            ?
          </p>
          <p className="mt-1">{t.descriptionWarning}</p>
        </>
      }
    />
  );
}
