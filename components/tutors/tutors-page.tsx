"use client";

import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Loader2,
  Pencil,
  Plus,
  KeyRound,
  RefreshCw,
  Search,
  ShieldOff,
} from "lucide-react";

import { getErrorMessage } from "@/lib/axios";
import { cn } from "@/lib/utils";
import { useCurrentUserRole } from "@/hooks/useCurrentUserRole";
import {
  useAdminTutors,
  useDeleteTutor,
  useUpdateTutorById,
} from "@/hooks/useAdminUsers.hook";
import { useLocale } from "@/hooks/useLocale.hook";
import { useTutorsCopy } from "@/hooks/useTutorsCopy.hook";
import { useDebounce } from "@/hooks/useDebounce.hook";
import { formatPersonName } from "@/lib/format/person-name";
import { Button } from "@/components/ui/button.ui";
import { Input } from "@/components/ui/input.ui";
import { Pagination } from "@/components/ui/pagination.ui";
import {
  TABLE_CARD_CLASS,
  TABLE_FOOTER_CLASS,
  TABLE_HEAD_ROW_CLASS,
  TABLE_ROW_CLASS,
} from "@/components/ui/data-table.ui";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table.ui";
import { AddTutorDialog } from "@/components/tutors/add-tutor-dialog";
import { EditTutorDialog } from "@/components/tutors/edit-tutor-dialog";
import { SetTutorPasswordDialog } from "@/components/tutors/set-tutor-password-dialog";
import { DeleteTutorDialog } from "@/components/tutors/delete-tutor-dialog";
import { ToggleTutorStatusDialog } from "@/components/tutors/toggle-tutor-status-dialog";
import UsageGuides from "@/components/ui/usage-guide.ui";
import { HoverCard } from "@/components/ui/hover-card.ui";
import type { ApiManagedUser, TutorStudentSummary } from "@/types";
import { DeleteIcon } from "@/components/ui/delete-icon.ui";

const PAGE_SIZE = 10;
/** Số môn / học sinh hiển thị trực tiếp trong ô; đầy đủ danh sách xem trong popover khi hover. */
const VISIBLE_LIMIT = 3;
const TUTORS_QUERY_KEY = ["admin", "tutors"] as const;

function initials(firstName?: string | null, lastName?: string | null): string {
  const f = firstName?.trim().charAt(0) ?? "";
  const l = lastName?.trim().charAt(0) ?? "";
  return (f + l).toUpperCase() || "G";
}

/** Ô có popover chi tiết khi `when`; ngược lại chỉ hiện trigger. */
function HoverCardIf({
  when,
  trigger,
  children,
}: {
  when: boolean;
  trigger: ReactNode;
  children: ReactNode;
}) {
  if (!when) return <>{trigger}</>;
  return <HoverCard trigger={trigger}>{children}</HoverCard>;
}

export function TutorsPage() {
  const role = useCurrentUserRole();
  const queryClient = useQueryClient();
  const copy = useTutorsCopy();
  const { language } = useLocale();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingTutor, setEditingTutor] = useState<ApiManagedUser | null>(null);
  const [deletingTutor, setDeletingTutor] = useState<ApiManagedUser | null>(
    null,
  );
  const [statusTutor, setStatusTutor] = useState<ApiManagedUser | null>(null);
  const [passwordTutor, setPasswordTutor] = useState<ApiManagedUser | null>(
    null,
  );
  const [searchInput, setSearchInput] = useState("");
  // 300ms debounce so the list does not refetch on every keystroke.
  const search = useDebounce(searchInput.trim(), 300);
  const [page, setPage] = useState(1);

  // A new search term starts again from the first page (render-time sync, no effect).
  const [prevSearch, setPrevSearch] = useState(search);
  if (search !== prevSearch) {
    setPrevSearch(search);
    setPage(1);
  }

  const fullName = (t: ApiManagedUser) =>
    formatPersonName(t.firstName, t.lastName, language) || copy.unnamed;
  const personName = (p: TutorStudentSummary) =>
    formatPersonName(p.firstName, p.lastName, language) || copy.unnamed;

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: TUTORS_QUERY_KEY });

  const params: { page: number; limit: number; search?: string } = {
    page,
    limit: PAGE_SIZE,
  };
  if (search.trim()) params.search = search.trim();

  const { data, isPending, isError, error } = useAdminTutors(
    params,
    role === "ADMIN",
  );

  // PUT /admin/tutors/:id — BE giới hạn role TUTOR và thu hồi session khi khoá.
  const updateTutor = useUpdateTutorById();
  const deleteTutor = useDeleteTutor();

  // Mở popup xác nhận trước; việc gọi API chỉ diễn ra khi người dùng bấm xác nhận.
  const handleConfirmStatus = (id: string, isActive: boolean) => {
    updateTutor.mutate(
      { id, isActive },
      {
        onSuccess: () => {
          invalidate();
          setStatusTutor(null);
          toast.success(copy.toast.statusUpdated);
        },
        onError: (err) =>
          toast.error(getErrorMessage(err, copy.toast.statusFailed)),
      },
    );
  };

  const handleDelete = (id: string) => {
    deleteTutor.mutate(id, {
      onSuccess: () => {
        invalidate();
        setDeletingTutor(null);
        toast.success(copy.toast.deleted);
        // Deleting the last row of the last page leaves an empty page.
        const nextTotal = Math.max(0, (data?.pagination.total ?? 0) - 1);
        const nextTotalPages = Math.max(1, Math.ceil(nextTotal / PAGE_SIZE));
        setPage((p) => Math.min(p, nextTotalPages));
      },
      onError: (err) =>
        toast.error(getErrorMessage(err, copy.toast.deleteFailed)),
    });
  };

  const columns = [
    copy.columns.index,
    copy.columns.tutor,
    copy.columns.subjects,
    copy.columns.phone,
    copy.columns.classCount,
    copy.columns.studentCount,
    copy.columns.status,
    copy.columns.actions,
  ];

  if (role !== "ADMIN") {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E7EEEC] dark:border-border bg-white dark:bg-card py-24 text-center shadow-sm">
        <span className="flex size-12 items-center justify-center rounded-full bg-[#FFF0E6] dark:bg-[#E85D24]/15">
          <ShieldOff className="size-6 text-[#E85D24] dark:text-[#FF9A6C]" />
        </span>
        <h2 className="text-lg font-bold text-[#16302b] dark:text-foreground">
          {copy.page.noAccessTitle}
        </h2>
        <p className="max-w-sm text-sm text-[#8AA09B] dark:text-muted-foreground">
          {copy.page.noAccessDescription}
        </p>
      </div>
    );
  }

  // `/admin/tutors` already returns tutors only — filtering again after pagination would make
  // `total` and the rows-per-page disagree.
  const tutors = data?.tutors ?? [];
  const total = data?.pagination.total ?? 0;
  const totalPages = data?.pagination.totalPages ?? 1;

  return (
    <div className="flex flex-col gap-5">
      {/* ── Page header ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-[#16302b] dark:text-foreground">
            {copy.page.title}
          </h1>
          {!isPending && !isError ? (
            <span className="rounded-full bg-[#E4F6EF] dark:bg-primary-light px-3 py-0.5 text-sm font-semibold text-[#0E9F8E] dark:text-[#2DD4BF]">
              {copy.page.countSuffix(total)}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 size-3.5 text-[#9AAEA9] dark:text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={copy.page.searchPlaceholder}
              aria-label={copy.page.searchPlaceholder}
              className="h-10! w-56 pl-9"
            />
          </div>
          <Button
            type="button"
            size="lg"
            onClick={() => setIsAddOpen(true)}
            className="w-auto! gap-1.5 px-4"
          >
            <Plus className="size-4" />
            {copy.page.add}
          </Button>
        </div>
      </div>

      <AddTutorDialog
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onCreated={() => {
          setPage(1);
          void queryClient.invalidateQueries({ queryKey: TUTORS_QUERY_KEY });
        }}
      />

      <SetTutorPasswordDialog
        tutor={passwordTutor}
        onClose={() => setPasswordTutor(null)}
      />

      <EditTutorDialog
        tutor={editingTutor}
        onClose={() => setEditingTutor(null)}
        onSaved={invalidate}
      />

      <ToggleTutorStatusDialog
        tutor={statusTutor}
        loading={updateTutor.isPending}
        onClose={() => setStatusTutor(null)}
        onConfirm={handleConfirmStatus}
      />

      <DeleteTutorDialog
        tutor={deletingTutor}
        loading={deleteTutor.isPending}
        onClose={() => setDeletingTutor(null)}
        onConfirm={handleDelete}
      />

      {/* ── Table ── */}
      <div className={TABLE_CARD_CLASS}>
        <Table>
          <TableHeader>
            <TableRow className={TABLE_HEAD_ROW_CLASS}>
              {columns.map((col, i) => (
                <TableHead
                  key={col}
                  className={cn(
                    i === 0 ? "w-14 text-center" : "",
                    i === 6 || i === columns.length - 1 ? "text-center" : "",
                  )}
                >
                  {col}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {tutors.map((t, i) => (
              <TableRow key={t.id} className={TABLE_ROW_CLASS}>
                <TableCell className="text-center font-medium text-muted-foreground">
                  {String((page - 1) * PAGE_SIZE + i + 1).padStart(2, "0")}
                </TableCell>

                <TableCell className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    {t.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={t.avatar}
                        alt={fullName(t)}
                        className="size-9 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: "#0E9F8E" }}
                      >
                        {initials(t.firstName, t.lastName)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-semibold leading-tight text-[#16302b] dark:text-foreground">
                        {fullName(t)}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#8AA09B] dark:text-muted-foreground">
                        {t.email || "—"}
                      </p>
                    </div>
                  </div>
                </TableCell>

                <TableCell className="px-4 py-3.5">
                  {(t.subjects ?? []).length ? (
                    <HoverCardIf
                      when={(t.subjects ?? []).length > VISIBLE_LIMIT}
                      trigger={
                        <div className="flex flex-nowrap items-center gap-1 overflow-hidden">
                          {(t.subjects ?? [])
                            .slice(0, VISIBLE_LIMIT)
                            .map((s) => (
                              <span
                                key={s}
                                className="max-w-24 shrink-0 truncate rounded-md bg-[#E4F6EF] dark:bg-primary-light px-2 py-0.5 text-xs font-medium text-[#0B7A6D] dark:text-[#5EEAD4]"
                              >
                                {s}
                              </span>
                            ))}
                        </div>
                      }
                    >
                      <p className="mb-2 font-semibold text-[#16302b] dark:text-foreground">
                        {copy.page.subjectsDetail((t.subjects ?? []).length)}
                      </p>
                      <div className="flex max-w-xs flex-wrap gap-1">
                        {(t.subjects ?? []).map((s) => (
                          <span
                            key={s}
                            className="rounded-md bg-[#E4F6EF] dark:bg-primary-light px-2 py-0.5 text-xs font-medium text-[#0B7A6D] dark:text-[#5EEAD4]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </HoverCardIf>
                  ) : (
                    <span className="text-[#9AAEA9] dark:text-muted-foreground">
                      —
                    </span>
                  )}
                </TableCell>

                <TableCell className="px-4 py-3.5 text-[#16302b] dark:text-foreground">
                  {t.phone || "—"}
                </TableCell>

                <TableCell className="px-4 py-3.5 text-[#16302b] dark:text-foreground">
                  {t.classCount ?? "—"}
                </TableCell>

                <TableCell className="px-4 py-3.5">
                  {(t.studentCount ?? 0) > 0 ? (
                    <HoverCardIf
                      when={(t.studentCount ?? 0) > VISIBLE_LIMIT}
                      trigger={
                        <div className="flex flex-nowrap items-center gap-1 overflow-hidden">
                          {(t.students ?? [])
                            .slice(0, VISIBLE_LIMIT)
                            .map((s) => (
                              <span
                                key={s.id}
                                className="max-w-28 shrink-0 truncate rounded-md bg-[#E4F6EF] dark:bg-primary-light px-2 py-0.5 text-xs font-semibold text-[#0B7A6D] dark:text-[#5EEAD4]"
                              >
                                {personName(s)}
                              </span>
                            ))}
                        </div>
                      }
                    >
                      <p className="mb-2 font-semibold text-[#16302b] dark:text-foreground">
                        {copy.page.studentsDetail(t.studentCount ?? 0)}
                      </p>
                      <ul className="flex max-w-xs flex-col gap-1">
                        {(t.students ?? []).map((s) => (
                          <li
                            key={s.id}
                            className="text-[#16302b] dark:text-foreground"
                          >
                            {personName(s)}
                          </li>
                        ))}
                      </ul>
                    </HoverCardIf>
                  ) : (
                    <span className="text-[#9AAEA9] dark:text-muted-foreground">
                      —
                    </span>
                  )}
                </TableCell>

                <TableCell className="px-4 py-3.5 text-center">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setStatusTutor(t)}
                    disabled={updateTutor.isPending}
                    title={copy.status.toggleTitle}
                    className={cn(
                      "h-auto! w-auto! rounded-md px-2.5 py-0.5 text-xs font-semibold transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60",
                      t.isActive
                        ? "bg-[#E4F6EF] dark:bg-primary-light! text-[#0B7A6D] dark:text-[#5EEAD4] hover:bg-[#E4F6EF] dark:hover:bg-primary-light!"
                        : "bg-[#FEE2E2] dark:bg-[#ef4444]/15! text-[#DC2626] dark:text-red-400 hover:bg-[#FEE2E2] hover:dark:bg-[#ef4444]/15!",
                    )}
                  >
                    {t.isActive ? copy.status.active : copy.status.locked}
                  </Button>
                </TableCell>

                <TableCell className="px-4 py-3.5 text-center">
                  <div className="flex items-center justify-center gap-1.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      title={
                        t.isActive
                          ? copy.rowActions.lock
                          : copy.rowActions.unlock
                      }
                      aria-label={
                        t.isActive
                          ? copy.rowActions.lock
                          : copy.rowActions.unlock
                      }
                      disabled={updateTutor.isPending}
                      onClick={() => setStatusTutor(t)}
                      className="rounded-md text-[#8AA09B] dark:text-muted-foreground hover:bg-red-50 hover:text-red-500"
                    >
                      <RefreshCw className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      title={copy.rowActions.password}
                      aria-label={copy.rowActions.password}
                      onClick={() => setPasswordTutor(t)}
                      className="rounded-md text-[#8AA09B] dark:text-muted-foreground hover:bg-[#E4F6EF] dark:hover:bg-primary-light hover:text-[#0E9F8E] hover:dark:text-[#2DD4BF]"
                    >
                      <KeyRound className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      title={copy.rowActions.edit}
                      aria-label={copy.rowActions.edit}
                      onClick={() => setEditingTutor(t)}
                      className="rounded-md text-[#8AA09B] dark:text-muted-foreground hover:bg-[#E4F6EF] dark:hover:bg-primary-light hover:text-[#0E9F8E] hover:dark:text-[#2DD4BF]"
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      title={
                        (t.studentCount ?? 0) > 0
                          ? copy.rowActions.deleteBlocked
                          : copy.rowActions.delete
                      }
                      aria-label={copy.rowActions.delete}
                      disabled={(t.studentCount ?? 0) > 0}
                      onClick={() => setDeletingTutor(t)}
                      className="rounded-md"
                    >
                      <DeleteIcon />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}

            {!isPending && !isError && tutors.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-14 text-center text-[#9AAEA9] dark:text-muted-foreground"
                >
                  {copy.page.empty}
                </TableCell>
              </TableRow>
            )}
            {isPending && (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-14 text-center text-[#9AAEA9] dark:text-muted-foreground"
                >
                  <Loader2 className="mx-auto size-5 animate-spin" />
                </TableCell>
              </TableRow>
            )}
            {isError && (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-14 text-center text-red-500"
                >
                  {getErrorMessage(error, copy.page.loadError)}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {totalPages > 1 && (
          <div className={TABLE_FOOTER_CLASS}>
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      <UsageGuides title={copy.guide.title} steps={copy.guide.steps} />
    </div>
  );
}
