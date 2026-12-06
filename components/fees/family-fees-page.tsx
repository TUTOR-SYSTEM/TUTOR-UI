"use client";

import { useMemo, useState } from "react";
import { Info } from "lucide-react";

import { useAllTuitions } from "@/lib/services/tuition.service";
import { useParentPortalActions } from "@/lib/services/parent-portal.service";
import { useCurrentUserId } from "@/hooks/useCurrentUserId";
import { useCurrentUserRole } from "@/hooks/useCurrentUserRole";
import { useFamilyFeesCopy } from "@/hooks/useFamilyFeesCopy.hook";
import type { FamilyFeesDictionary } from "@/lib/i18n/family-fees.dictionary";
import type { TuitionRecord } from "@/types";
import UsageGuides, {
  type UsageGuideStep,
} from "@/components/ui/usage-guide.ui";
import { TuitionsBoard } from "./tuitions-board";
import { TuitionPayDialog } from "./tuition-pay-dialog";

function buildUsageGuideSteps(
  g: FamilyFeesDictionary["usageGuide"],
): UsageGuideStep[] {
  return [
    { n: 1, title: g.step1Title, body: g.step1Body },
    {
      n: 2,
      title: g.step2Title,
      body: (
        <>
          {g.step2Prefix}{" "}
          <span className="font-semibold text-[#0E9F8E] dark:text-[#2DD4BF]">{g.step2Paid}</span>,{" "}
          <span className="font-semibold text-[#F97316]">{g.step2Unpaid}</span>,{" "}
          <span className="font-semibold text-red-500">{g.step2Overdue}</span>{" "}
          {g.step2Suffix}
        </>
      ),
    },
    {
      n: 3,
      title: g.step3Title,
      body: (
        <>
          {g.step3Prefix}{" "}
          <span className="font-semibold text-[#F97316]">{g.step3Unpaid}</span>{" "}
          {g.step3Suffix}
        </>
      ),
    },
  ];
}

/**
 * PARENT / STUDENT học phí view — same board UI as the tutor page
 * (`TutorFeesPage`), scoped to the viewer's own tuition records:
 *   • STUDENT → their own user id is the `studentId` on `/tuitions`.
 *   • PARENT  → no direct API link to "my children" exists yet, so we read
 *     `/students/my-children` and keep the invoices pointing at those ids.
 * Read-only: no create button, row click opens the QR pay/detail dialog
 * instead of the tutor's editable one.
 */
export function FamilyFeesPage() {
  const copy = useFamilyFeesCopy();
  const usageSteps = useMemo(() => buildUsageGuideSteps(copy.usageGuide), [copy.usageGuide]);
  const role = useCurrentUserRole();
  const isParent = role === "PARENT";
  const viewerId = useCurrentUserId();

  // PARENT: danh sách con lấy từ GET /students/my-children (chỉ gọi khi là PARENT).
  const { children } = useParentPortalActions({ childrenEnabled: isParent });
  const studentsLoading = isParent && children.isLoading;

  const childIds = useMemo(() => {
    if (!isParent) return viewerId ? [viewerId] : [];
    return (children.data ?? []).map((c) => c.id);
  }, [isParent, viewerId, children.data]);

  /*
   * `useAllTuitions()` lặp qua mọi trang thay vì `limit: 100` một trang —
   * trước đây hóa đơn ngoài 100 bản ghi đầu bị mất khi lọc theo con.
   */
  const {
    data: tuitionsPayload,
    isLoading: tuitionsLoading,
    isError,
    error,
  } = useAllTuitions();

  const tuitions = useMemo<TuitionRecord[]>(() => {
    const all = tuitionsPayload?.tuitions ?? [];
    return all.filter((t) => childIds.includes(t.studentId));
  }, [tuitionsPayload, childIds]);

  const [payTuition, setPayTuition] = useState<TuitionRecord | null>(null);

  const isLoading =
    tuitionsLoading || (isParent && (studentsLoading || !viewerId));

  if (isParent && !studentsLoading && childIds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-[#E7EEEC] dark:border-border bg-white dark:bg-card py-16 text-center">
        <Info className="size-8 text-[#C5D5D1] dark:text-muted-foreground" />
        <p className="text-sm text-[#9AAEA9] dark:text-muted-foreground">
          {copy.noChildren}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <TuitionsBoard
        tuitions={tuitions}
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRowClick={setPayTuition}
      />

      <UsageGuides steps={usageSteps} />

      {payTuition && (
        <TuitionPayDialog
          key={payTuition.id}
          tuition={payTuition}
          onClose={() => setPayTuition(null)}
        />
      )}
    </div>
  );
}
