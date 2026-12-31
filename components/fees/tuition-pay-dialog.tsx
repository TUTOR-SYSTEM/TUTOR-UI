"use client";

import { Wallet } from "lucide-react";

import { Dialog } from "@/components/ui/dialog-form.ui";
import { useFeesCopy } from "@/hooks/useFeesCopy.hook";
import type { TuitionRecord, TuitionStatus } from "@/types";
import { currentPersonName } from "@/lib/format/person-name";
import { useTuitionPaymentAccount } from "@/lib/services/tuition.service";

const fmtDate = (iso: string | null) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("vi-VN");
};

const fmtPeriod = (iso: string | null) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? "—"
    : `Tháng ${d.getMonth() + 1}/${d.getFullYear()}`;
};

const money = (v: number) => v.toLocaleString("vi-VN") + " đ";

const STATUS_STYLE: Record<TuitionStatus, { bg: string; text: string }> = {
  PAID: { bg: "#E4F6EF", text: "#0B7A6D" },
  UNPAID: { bg: "#FFF0E6", text: "#E85D24" },
  OVERDUE: { bg: "#FEE2E2", text: "#DC2626" },
};

const Row = ({
  label,
  value,
  valueClass = "text-foreground",
}: {
  label: string;
  value: string;
  valueClass?: string;
}) => (
  <div className="flex items-center justify-between border-b border-border/60 py-2.5 text-sm last:border-0">
    <span className="text-muted-foreground">{label}</span>
    <span className={`font-semibold ${valueClass}`}>{value}</span>
  </div>
);

/**
 * Read-only học phí detail for parent/student — same data as the tutor's
 * edit dialog but no editable fields. Khoản chưa đóng hiện tài khoản của đúng
 * gia sư thu khoản đó; chưa có thì nhắc liên hệ gia sư.
 */
export const TuitionPayDialog = ({
  tuition,
  onClose,
}: {
  tuition: TuitionRecord;
  onClose: () => void;
}) => {
  const copy = useFeesCopy();
  const unpaid = tuition.status !== "PAID";
  const studentName =
    currentPersonName(tuition.student.firstName, tuition.student.lastName);
  const amount = Number(tuition.amount) || 0;

  const statusLabel: Record<TuitionStatus, string> = {
    PAID: copy.status.paid,
    UNPAID: copy.status.unpaid,
    OVERDUE: copy.status.overdue,
  };
  const style = STATUS_STYLE[tuition.status];
  const payment = useTuitionPaymentAccount(tuition.id, unpaid);
  const account = payment.data?.account;

  return (
    <Dialog
      isOpen
      icon={Wallet}
      title={unpaid ? copy.payDialog.titleUnpaid : copy.payDialog.titlePaid}
      subtitle={`${studentName} · ${tuition.class.name} (${tuition.class.code})`}
      cancelText={copy.payDialog.close}
      onCancel={onClose}
      submitText={copy.payDialog.close}
      onSubmit={onClose}
      className="max-w-lg"
    >
      {/* Amount + status */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground">
            {copy.payDialog.amountLabel}
          </p>
          <p className="mt-1 text-3xl font-extrabold text-[#0E9F8E] dark:text-[#2DD4BF]">
            {money(amount)}
          </p>
        </div>
        <span
          className="mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
          style={{ backgroundColor: style.bg, color: style.text }}
        >
          {statusLabel[tuition.status]}
        </span>
      </div>

      {/* Detail rows */}
      <div>
        <Row
          label={copy.payDialog.periodLabel}
          value={fmtPeriod(tuition.dueDate)}
        />
        <Row
          label={copy.payDialog.dueDateLabel}
          value={fmtDate(tuition.dueDate)}
          valueClass={
            unpaid ? "text-[#E85D24] dark:text-[#FF9A6C]" : "text-foreground"
          }
        />
        {tuition.status === "PAID" && (
          <Row
            label={copy.payDialog.paidDateLabel}
            value={fmtDate(tuition.paidDate)}
          />
        )}
        {tuition.note && (
          <Row label={copy.payDialog.noteLabel} value={tuition.note} />
        )}
      </div>

      {unpaid && !payment.isLoading && (
        <div className="rounded-xl border border-border/60 bg-muted/20 px-4 py-1 text-sm text-muted-foreground">
          {account ? (
            <>
              <Row label={copy.payDialog.bankLabel} value={account.bankName} />
              <Row
                label={copy.payDialog.accountHolderLabel}
                value={account.accountHolder}
              />
              <Row
                label={copy.payDialog.accountNumberLabel}
                value={account.accountNumber}
              />
              {account.branch && (
                <Row
                  label={copy.payDialog.branchLabel}
                  value={account.branch}
                />
              )}
            </>
          ) : (
            <p className="py-2">{copy.payDialog.contactHint}</p>
          )}
        </div>
      )}
    </Dialog>
  );
};
