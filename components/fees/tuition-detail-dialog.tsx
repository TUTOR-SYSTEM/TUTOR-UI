"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { QrCode, Save } from "lucide-react";
import { toast } from "sonner";

import { Dialog } from "@/components/ui/dialog-form.ui";
import { Button } from "@/components/ui/button.ui";
import { Input } from "@/components/ui/input.ui";
import { Label } from "@/components/ui/label.ui";
import { DatePicker } from "@/components/ui/date-picker.ui";
import { Select } from "@/components/ui/select.ui";
import { usePut } from "@/lib/axios/query";
import { getErrorMessage } from "@/lib/axios";
import { buildVietQrUrl } from "@/lib/bank-info";
import { useTutorSettingsActions } from "@/lib/services/tutor-settings.service";
import { useFeesCopy } from "@/hooks/useFeesCopy.hook";
import { toIsoDate } from "@/lib/date/iso-date";
import type {
  ApiResponse,
  TuitionRecord,
  TuitionStatus,
  UpdateTuitionPayload,
} from "@/types";
import { currentPersonName } from "@/lib/format/person-name";

const fmtPeriod = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : `T${d.getMonth() + 1}/${d.getFullYear()}`;
};

const toDateInput = (iso: string | null) => (iso ? iso.slice(0, 10) : "");

/**
 * Remounted per tuition record (see `key` at the call site), so lazily
 * deriving initial state from props is enough — no sync effect needed.
 */
type Props = {
  tuition: TuitionRecord;
  onClose: () => void;
};

export const TuitionDetailDialog = ({ tuition, onClose }: Props) => {
  const copy = useFeesCopy();
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState(String(Number(tuition.amount) || 0));
  const [dueDate, setDueDate] = useState(toDateInput(tuition.dueDate));
  const [paidDate, setPaidDate] = useState(toDateInput(tuition.paidDate));
  const [status, setStatus] = useState<TuitionStatus>(tuition.status);
  const [note, setNote] = useState(tuition.note ?? "");
  const [showQr, setShowQr] = useState(false);

  const statusOptions: { value: TuitionStatus; label: string }[] = [
    { value: "UNPAID", label: copy.status.unpaid },
    { value: "PAID", label: copy.status.paid },
    { value: "OVERDUE", label: copy.status.overdue },
  ];

  // Tài khoản nhận học phí của chính gia sư (Settings → Thanh toán), không hardcode.
  const { payment } = useTutorSettingsActions({
    teachingOptions: { enabled: false },
  });
  const bank = payment.data;
  const bankName = bank?.bankName?.trim() ?? "";
  const bankAccountNumber = bank?.accountNumber?.trim() ?? "";
  const bankAccountHolder = bank?.accountHolder?.trim() ?? "";
  const bankConfigured = Boolean(bankName && bankAccountNumber);

  const updateTuition = usePut<
    ApiResponse<TuitionRecord>,
    UpdateTuitionPayload
  >(`/tuitions/${tuition.id}`, {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tuitions"] });
      toast.success(copy.detailDialog.toastSuccess);
      onClose();
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, copy.detailDialog.toastError)),
  });

  const handleStatusChange = (value: string) => {
    const next = value as TuitionStatus;
    setStatus(next);
    if (next === "PAID" && !paidDate) {
      // Ngày địa phương: `toISOString()` (UTC) lùi một ngày trước 7h sáng VN.
      setPaidDate(toIsoDate(new Date()));
    }
    if (next !== "PAID") {
      // Hóa đơn không còn PAID thì ngày đóng không còn ý nghĩa.
      setPaidDate("");
    }
  };

  const submit = () => {
    const amountNum = Number(amount);
    if (!amount || Number.isNaN(amountNum) || amountNum <= 0) {
      toast.error(copy.detailDialog.amountError);
      return;
    }
    updateTuition.mutate({
      amount: amountNum,
      // Ô ngày bị xóa thì gửi `null` để BE xóa ngày (undefined sẽ bị bỏ qua).
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      // Chỉ hóa đơn PAID mới có ngày đóng; đổi sang trạng thái khác thì xóa hẳn.
      paidDate:
        status === "PAID" && paidDate
          ? new Date(paidDate).toISOString()
          : null,
      status,
      // BE nhận `note: string` (không nhận null): chuỗi rỗng để xóa ghi chú.
      note: note.trim(),
    });
  };

  const studentName =
    currentPersonName(tuition.student.firstName, tuition.student.lastName);

  const qrAmount = Number(amount) || 0;
  const qrNote =
    `${tuition.student.userCode || studentName} HP ${tuition.class.code} ${fmtPeriod(tuition.dueDate)}`.trim();
  const qrUrl = bank
    ? buildVietQrUrl({
        bankName: bank.bankName,
        accountNumber: bank.accountNumber,
        accountHolder: bank.accountHolder,
        amount: qrAmount,
        addInfo: qrNote,
      })
    : null;

  return (
    <Dialog
      isOpen
      icon={Save}
      title={copy.detailDialog.title}
      subtitle={`${studentName} · ${tuition.class.name} (${tuition.class.code})`}
      cancelText={copy.detailDialog.cancel}
      onCancel={onClose}
      submitText={copy.detailDialog.submit}
      submitIcon={Save}
      onSubmit={submit}
      loading={updateTuition.isPending}
      className="max-w-lg"
    >
      <div className="space-y-1.5">
        <Label>{copy.detailDialog.amountLabel}</Label>
        <Input
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>{copy.detailDialog.dueDateLabel}</Label>
          <DatePicker value={dueDate} onValueChange={setDueDate} />
        </div>
        <div className="space-y-1.5">
          <Label>{copy.detailDialog.paidDateLabel}</Label>
          <DatePicker
            value={paidDate}
            onValueChange={setPaidDate}
            disabled={status !== "PAID"}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>{copy.detailDialog.statusLabel}</Label>
        <Select
          options={statusOptions}
          value={status}
          onValueChange={handleStatusChange}
        />
      </div>

      <div className="space-y-1.5">
        <Label>{copy.detailDialog.noteLabel}</Label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder={copy.detailDialog.notePlaceholder}
          className="w-full resize-none rounded-md border border-input bg-surface-container-lowest px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary dark:bg-input/30"
        />
      </div>

      {status !== "PAID" && (
        <div className="rounded-md border border-input bg-surface-container-lowest p-3">
          {payment.isLoading ? (
            <p className="text-sm text-muted-foreground">
              {copy.detailDialog.bankLoading}
            </p>
          ) : !bankConfigured ? (
            <p className="text-sm text-muted-foreground">
              {copy.detailDialog.bankNotConfiguredPrefix}{" "}
              <span className="font-medium text-foreground">
                {copy.detailDialog.bankNotConfiguredLink}
              </span>{" "}
              {copy.detailDialog.bankNotConfiguredSuffix}
            </p>
          ) : (
            <>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowQr((v) => !v)}
                className="w-full! justify-start! gap-2! px-0! text-sm font-medium"
              >
                <QrCode className="size-4 text-muted-foreground" />
                {showQr
                  ? copy.detailDialog.qrHide
                  : copy.detailDialog.qrShow}
              </Button>

              {showQr && (
                <div className="mt-3 flex flex-col items-center gap-3">
                  {qrUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrUrl}
                      alt={copy.detailDialog.qrAlt}
                      className="size-44 rounded-md border border-input bg-white dark:bg-card p-1"
                    />
                  ) : (
                    <p className="text-center text-xs text-muted-foreground">
                      {copy.detailDialog.qrErrorPrefix}
                      {bankName}
                      {copy.detailDialog.qrErrorSuffix}
                    </p>
                  )}
                  <div className="w-full space-y-1 text-sm">
                    <div className="flex justify-between border-b border-border/60 py-1.5">
                      <span className="text-muted-foreground">
                        {copy.detailDialog.bankName}
                      </span>
                      <span className="font-medium">{bankName}</span>
                    </div>
                    <div className="flex justify-between border-b border-border/60 py-1.5">
                      <span className="text-muted-foreground">
                        {copy.detailDialog.accountNumber}
                      </span>
                      <span className="font-medium">{bankAccountNumber}</span>
                    </div>
                    <div className="flex justify-between border-b border-border/60 py-1.5">
                      <span className="text-muted-foreground">
                        {copy.detailDialog.accountHolder}
                      </span>
                      <span className="font-medium">{bankAccountHolder}</span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-muted-foreground">
                        {copy.detailDialog.transferContent}
                      </span>
                      <span className="font-medium">{qrNote}</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </Dialog>
  );
};
