"use client";

import { StoredImage } from "@/components/common/stored-image";
import { currentPersonName } from "@/lib/format/person-name";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ChevronDown,
  ChevronRight,
  Download,
  Loader2,
  Plus,
  Search,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button.ui";
import { Input } from "@/components/ui/input.ui";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table.ui";
import { cn } from "@/lib/utils";
import { axiosInstance, getErrorMessage } from "@/lib/axios";
import { buildSessionsFromSchedules } from "../components/session-generation";
import {
  SESSIONS_QUERY_KEY,
  useSessionActions,
} from "@/lib/services/session.service";
import { useGet } from "@/lib/axios/query";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { CreateSessionDialog } from "../dialog/create-session-dialog";
import { ClassDetailWatchPage } from "./class-detail-watch-page";
import {
  SessionTable,
  sessionStatusCopyKey,
} from "../components/session-table";
import { ClassStatusMenu } from "../components/class-status-menu";
import { EnrollStudentsDialog } from "../dialog/enroll-students-dialog";
import { AddStudentDialog } from "@/components/students/add-student-dialog";
import { Pencil, UserPlus } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog.ui";
import { EditStudentDialog } from "@/components/students/edit-student-dialog";
import { STUDENTS_QUERY_KEY, useStudentActions } from "@/lib/services/student.service";
import { mapApiToStudent } from "@/lib/students/map-api-student";
import { useLocale } from "@/hooks/useLocale.hook";
import { DeleteIcon } from "@/components/ui/delete-icon.ui";
import type { CurriculumDetail } from "@/types";
import { CLASSES_QUERY_KEY, useClassActions } from "@/lib/services/class.service";
import { useScheduleActions } from "@/lib/services/schedule.service";
import { useClassesCopy } from "@/hooks/useClassesCopy.hook";
import { useCurrentUserRole } from "@/hooks/useCurrentUserRole";
import type { ClassesDictionary } from "@/lib/i18n/classes.dictionary";
import type {
  ClassStatus,
  ClassStudentDto,
  DisplayStatus,
  LessonDto,
  SessionDto,
  SessionStatus,
} from "@/types";

const UPCOMING_STATUSES: SessionStatus[] = [
  "SCHEDULED",
  "ONGOING",
  "POSTPONED",
];

const ALL_SESSION_STATUSES: SessionStatus[] = [
  "SCHEDULED",
  "ONGOING",
  "COMPLETED",
  "CANCELLED",
  "POSTPONED",
];

const statusMap: Record<ClassStatus, DisplayStatus> = {
  OPEN: "active",
  UPCOMING: "upcoming",
  CLOSED: "completed",
};

const classStatusConfig: Record<DisplayStatus, { className: string }> = {
  active: {
    className: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  },
  upcoming: {
    className: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
  completed: {
    className: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  },
};

const classStatusCopyKey: Record<
  DisplayStatus,
  keyof ClassesDictionary["detail"]["classStatus"]
> = {
  active: "active",
  upcoming: "upcoming",
  completed: "completed",
};

const AVATAR_COLORS = [
  "bg-emerald-100 text-emerald-700",
  "bg-blue-100 text-blue-700",
  "bg-amber-100 text-amber-700",
  "bg-violet-100 text-violet-700",
  "bg-rose-100 text-rose-700",
  "bg-cyan-100 text-cyan-700",
  "bg-orange-100 text-orange-700",
  "bg-slate-100 dark:bg-muted text-slate-700 dark:text-foreground",
];

const getInitials = (name: string) =>
  name
    .split(" ")
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

type ClassDetailPageProps = {
  classId: string;
};

/** Tutor's management view — students/parents get `ClassDetailWatchPage` instead. */
const TutorClassDetailPage = ({ classId }: ClassDetailPageProps) => {
  const queryClient = useQueryClient();
  /* Lịch cố định của lớp — dùng để cảnh báo khi tạo buổi học lệch lịch. */
  const { byClass: classScheduleQuery } = useScheduleActions({
    classId,
    byClassOptions: { enabled: !!classId },
  });
  const { detail } = useClassesCopy();
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedUpcoming, setSelectedUpcoming] = useState<Set<string>>(
    new Set(),
  );
  const [selectedPast, setSelectedPast] = useState<Set<string>>(new Set());
  const [sessionBusy, setSessionBusy] = useState(false);
  const [createSessionOpen, setCreateSessionOpen] = useState(false);
  const [removingStudentItem, setRemovingStudentItem] = useState<ClassStudentDto | null>(null);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const { language } = useLocale();
  const { data: editingApiStudent } = useStudentActions({
    detailId: editingStudentId ?? undefined,
    detailOptions: { enabled: !!editingStudentId },
    // only the edit dialog needs this record — don't fetch a new student code
    generateCodeOptions: { enabled: false },
  }).detail;
  const editingStudent = useMemo(
    () =>
      editingApiStudent ? mapApiToStudent(editingApiStudent, language) : null,
    [editingApiStudent, language],
  );
  const { mutate: removeStudent, isPending: removingStudent } =
    useClassActions().removeStudent;

  const handleRemoveStudent = () => {
    if (!removingStudentItem) return;
    const copy = detail.students.removeStudent;
    removeStudent(
      { classId, studentId: removingStudentItem.id },
      {
        onSuccess: () => {
          toast.success(copy.success);
          setRemovingStudentItem(null);
          void refetchStudents();
        },
        onError: (err) => toast.error(getErrorMessage(err, copy.error)),
      },
    );
  };

  const { mutateAsync: updateSessionStatusAsync } = useSessionActions().update;
  const { mutate: updateClass, isPending: classStatusUpdating } =
    useClassActions().update;

  const {
    detail: classDetail,
    students: studentsQuery,
  } = useClassActions({
    detailId: classId,
    detailOptions: { enabled: !!classId },
    studentsClassId: classId,
    studentsOptions: { enabled: !!classId },
  });

  const {
    data: classData,
    isLoading,
    error,
  } = classDetail;

  const {
    data: studentsData,
    isLoading: studentsLoading,
    refetch: refetchStudents,
  } = studentsQuery;

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [createStudentOpen, setCreateStudentOpen] = useState(false);

  const cls = useMemo(() => {
    if (!classData) return null;
    const d = classData;
    return {
      id: d.id,
      name: d.name,
      code: d.code,
      subject: d.subject,
      status: statusMap[d.status] ?? "active",
      rawStatus: d.status,
      description: d.description ?? "",
      location: d.location ?? "",
      totalSessions: d.sessionCount,
      totalStudents: d.studentCount,
      curriculumId: d.curriculumId,
    };
  }, [classData]);

  // Chương của từng bài giảng trong chương trình đang gắn với lớp (để hiển thị dưới mỗi buổi).
  const { data: curriculumRaw } = useGet<unknown>(
    ["class-curriculum", cls?.curriculumId],
    `/curriculum/${cls?.curriculumId ?? ""}`,
    { enabled: !!cls?.curriculumId },
  );

  const { data: lessonsRaw, error: lessonsError } = useGet(
    ["class-lessons", cls?.curriculumId],
    "/curriculum/lessons",
    {
      params: { curriculumId: cls?.curriculumId, limit: 100 },
      enabled: !!cls?.curriculumId,
    },
  );

  /* Lesson lookup can fail if the class's linked curriculum was removed/became
   * inaccessible on the backend — surface it instead of silently showing an
   * empty lesson list, since that otherwise looks identical to "no lessons yet". */
  useEffect(() => {
    if (lessonsError) {
      toast.error(
        getErrorMessage(
          lessonsError,
          "Không thể tải chương trình bài giảng của lớp — liên kết chương trình có thể đã bị lỗi",
        ),
      );
    }
  }, [lessonsError]);

  const { data: sessionsData, isLoading: sessionsLoading } = useSessionActions({
    classId,
    byClassOptions: { enabled: !!classId },
  }).byClass;

  const students = useMemo(() => {
    return studentsData ?? [];
  }, [studentsData]);

  const lessons = useMemo(() => {
    if (!lessonsRaw) return [];
    const d = unwrapApiData<
      { lessons: LessonDto[] } | { data: LessonDto[] } | LessonDto[]
    >(lessonsRaw);
    if (!d) return [];
    const list = Array.isArray(d)
      ? d
      : "lessons" in d
        ? (d.lessons ?? [])
        : (d.data ?? []);
    return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [lessonsRaw]);

  const sessions = useMemo(() => {
    return (sessionsData ?? []) as SessionDto[];
  }, [sessionsData]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => {
      const name = currentPersonName(s.firstName, s.lastName).toLowerCase();
      const parentName = s.parent
        ? currentPersonName(s.parent.firstName, s.parent.lastName).toLowerCase()
        : "";
      return (
        name.includes(q) ||
        (s.userCode ?? "").toLowerCase().includes(q) ||
        (s.phone ?? "").toLowerCase().includes(q) ||
        parentName.includes(q) ||
        (s.parent?.phone ?? "").toLowerCase().includes(q)
      );
    });
  }, [students, studentSearch]);

  const lessonChapterById = useMemo(() => {
    const map: Record<string, string> = {};
    const framework = curriculumRaw
      ? unwrapApiData<CurriculumDetail>(curriculumRaw)
      : null;
    for (const chapter of framework?.chapters ?? []) {
      for (const lesson of chapter.lessons ?? [])
        map[lesson.id] = chapter.title;
    }
    return map;
  }, [curriculumRaw]);

  const studentColumns: DataTableColumn<ClassStudentDto>[] = useMemo(
    () => [
      {
        key: "stt",
        header: detail.students.columns.stt,
        headerClassName: "w-16 px-5",
        cellClassName: "px-5",
        render: (student, idx) => String(idx + 1).padStart(2, "0"),
      },
      {
        key: "student",
        header: detail.students.columns.student,
        headerClassName: "px-3",
        cellClassName: "px-3",
        render: (student: ClassStudentDto, idx: number) => {
          const name = currentPersonName(student.firstName, student.lastName);
          const initials = getInitials(name);
          const colorClass = AVATAR_COLORS[idx % AVATAR_COLORS.length];
          return (
            <div className="flex items-center gap-3">
              {student.avatar ? (
                <StoredImage
                  width={40}
                  height={40}
                  src={student.avatar}
                  alt=""
                  className="size-9 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    colorClass,
                  )}
                >
                  {initials}
                </div>
              )}
              <Link
                href={`/students/${student.id}`}
                className="font-medium hover:text-primary hover:underline"
              >
                {name}
              </Link>
            </div>
          );
        },
      },
      {
        key: "code",
        header: detail.students.columns.studentCode,
        headerClassName: "px-3",
        cellClassName: "px-3",
        render: (student) => student.userCode || "—",
      },
      {
        key: "phone",
        header: detail.students.columns.studentPhone,
        headerClassName: "px-3",
        cellClassName: "px-3",
        render: (student) => student.phone || "—",
      },
      {
        key: "parent",
        header: detail.students.columns.parent,
        headerClassName: "px-3",
        cellClassName: "px-3",
        render: (student) =>
          student.parent
            ? currentPersonName(
                student.parent.firstName,
                student.parent.lastName,
              )
            : "—",
      },
      {
        key: "parentPhone",
        header: detail.students.columns.parentPhone,
        headerClassName: "px-3",
        cellClassName: "px-3",
        render: (student) => student.parent?.phone || "—",
      },
      {
        key: "actions",
        align: "center" as const,
        header: detail.students.columns.actions,
        headerClassName: "w-28 px-3",
        cellClassName: "px-3",
        render: (student: ClassStudentDto) => (
          <div className="flex items-center justify-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={detail.students.removeStudent.editAria}
              title={detail.students.removeStudent.editAria}
              onClick={() => setEditingStudentId(student.id)}
            >
              <Pencil className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={detail.students.removeStudent.removeAria}
              title={detail.students.removeStudent.removeAria}
              onClick={() => setRemovingStudentItem(student)}
              className="rounded-md text-[#8AA09B] dark:text-muted-foreground hover:bg-red-50 hover:text-red-500"
            >
              <DeleteIcon />
            </Button>
          </div>
        ),
      },
    ],
    [detail],
  );

  const statusSelectOptions = useMemo(
    () =>
      ALL_SESSION_STATUSES.map((s) => ({
        value: s,
        label: detail.sessionStatus[sessionStatusCopyKey[s]],
      })),
    [detail],
  );

  const upcomingSessions = useMemo(
    () =>
      sessions
        .filter((s) => UPCOMING_STATUSES.includes(s.status))
        .sort(
          (a, b) =>
            new Date(a.startAt ?? 0).getTime() -
            new Date(b.startAt ?? 0).getTime(),
        ),
    [sessions],
  );

  const pastSessions = useMemo(
    () =>
      sessions
        .filter((s) => !UPCOMING_STATUSES.includes(s.status))
        .sort(
          (a, b) =>
            new Date(b.startAt ?? 0).getTime() -
            new Date(a.startAt ?? 0).getTime(),
        ),
    [sessions],
  );

  const refetchSessions = () =>
    queryClient.invalidateQueries({ queryKey: SESSIONS_QUERY_KEY });

  const classStatusLabel = useMemo(
    () =>
      (Object.keys(statusMap) as ClassStatus[]).reduce(
        (acc, s) => {
          acc[s] = detail.classStatus[classStatusCopyKey[statusMap[s]]];
          return acc;
        },
        {} as Record<ClassStatus, string>,
      ),
    [detail],
  );

  const handleChangeClassStatus = (status: ClassStatus) => {
    updateClass(
      { id: classId, status },
      {
        onSuccess: () => {
          toast.success(detail.changeClassStatus.success);
          queryClient.invalidateQueries({ queryKey: CLASSES_QUERY_KEY });
        },
        onError: (err) =>
          toast.error(getErrorMessage(err, detail.changeClassStatus.error)),
      },
    );
  };

  const toggleIn = (
    setter: React.Dispatch<React.SetStateAction<Set<string>>>,
    id: string,
  ) =>
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  /** Sinh các buổi còn thiếu theo lịch cố định từ hôm nay đến hết lớp (BUG-02). */
  const handleGenerateFromSchedule = async () => {
    const schedules = classScheduleQuery.data ?? [];
    if (!classData || schedules.length === 0 || !classData.endTime) {
      toast.error(detail.sessions.generateNoSchedule);
      return;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const classStart = classData.startTime ? new Date(classData.startTime) : today;
    const from = classStart > today ? classStart : today;
    const to = new Date(classData.endTime);
    const lastNumber = sessions.reduce((max, s) => Math.max(max, s.sessionNumber ?? 0), 0);
    const items = buildSessionsFromSchedules({
      schedules,
      from,
      to,
      existingStarts: sessions.flatMap((s) => (s.startAt ? [s.startAt] : [])),
      lastSessionNumber: lastNumber,
      classLocation: classData.location ?? "",
    });
    if (items.length === 0) {
      toast.info(detail.sessions.generateNothing);
      return;
    }
    setSessionBusy(true);
    try {
      for (let i = 0; i < items.length; i += 50) {
        await axiosInstance.post("/sessions/bulk", {
          classId,
          sessions: items.slice(i, i + 50),
        });
      }
      toast.success(detail.sessions.generateSuccess(items.length));
      refetchSessions();
    } catch (err) {
      toast.error(getErrorMessage(err, detail.sessions.generateError));
    } finally {
      setSessionBusy(false);
    }
  };

  const changeStatusSelected = async (
    ids: string[],
    status: SessionStatus | "",
    clear: () => void,
  ) => {
    if (!ids.length) {
      toast.error(detail.sessions.noSelection);
      return;
    }
    if (!status) return;
    setSessionBusy(true);
    try {
      // `mutateAsync` cho mỗi id: callback của `mutate` (v5) chỉ chạy cho lần gọi cuối,
      // nên Promise bọc `mutate` sẽ không bao giờ xong khi chọn từ 2 buổi trở lên.
      const results = await Promise.allSettled(
        ids.map((id) => updateSessionStatusAsync({ id, status })),
      );
      const failures = results.filter((r) => r.status === "rejected");
      if (failures.length === 0) {
        toast.success(detail.sessions.changeStatusSuccess);
        clear();
      } else {
        toast.error(detail.sessions.changeStatusFailed(failures.length, ids.length), {
          description: getErrorMessage(failures[0].reason, detail.sessions.changeStatusError),
        });
      }
    } finally {
      // Một phần có thể đã đổi trên server dù có lỗi: luôn tải lại.
      refetchSessions();
      setSessionBusy(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !cls) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <XCircle className="size-10 text-red-500" />
        <p className="mt-3 text-sm font-medium text-muted-foreground">
          {getErrorMessage(error) || detail.loadError}
        </p>
        <Link
          href="/classes"
          className="mt-4 text-sm font-medium text-primary transition-opacity hover:opacity-75"
        >
          {detail.backToList}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link
          href="/classes"
          className="transition-colors hover:text-foreground"
        >
          {detail.breadcrumb}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="font-medium text-foreground">{cls.name}</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold">{cls.name}</h1>
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                classStatusConfig[cls.status].className,
              )}
            >
              {detail.classStatus[classStatusCopyKey[cls.status]]}
            </span>
            <ClassStatusMenu
              status={cls.rawStatus}
              statusLabel={classStatusLabel}
              onChangeStatus={handleChangeClassStatus}
              disabled={classStatusUpdating}
              ariaLabel={detail.changeClassStatus.ariaLabel}
            />
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            {cls.description}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="outline"
            size="md"
            onClick={handleGenerateFromSchedule}
            disabled={sessionBusy}
          >
            {detail.sessions.generateFromSchedule}
          </Button>
          <Button
            variant="default"
            size="md"
            onClick={() => setCreateSessionOpen(true)}
          >
            <Plus className="size-3.5" />
            {detail.newSession}
          </Button>
        </div>
      </div>

      {/* Student list */}
      <div className="rounded-xl border bg-card">
        <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex shrink-0 items-center gap-2 whitespace-nowrap font-semibold">
            <ChevronDown className="size-4 text-muted-foreground" />
            {detail.students.heading}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder={detail.students.searchPlaceholder}
                className="h-10 w-full pl-8 text-sm sm:w-52"
              />
            </div>
            <Button
              variant="outline"
              size="lg"
              className="px-5 w-max"
              onClick={() => setCreateStudentOpen(true)}
            >
              <Plus className="size-3.5" />
              Tạo học sinh mới
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="px-5 w-max"
              onClick={() => setEnrollOpen(true)}
            >
              <UserPlus className="size-3.5" />
              Thêm học sinh
            </Button>
            <Button variant="outline" size="lg" className="px-5 w-max">
              <Download className="size-3.5" />
              {detail.students.export}
            </Button>
          </div>
        </div>

        <DataTable
          data={filteredStudents}
          columns={studentColumns}
          rowKey={(student) => student.id}
          isLoading={studentsLoading}
          emptyMessage={
            students.length === 0
              ? detail.students.empty
              : detail.students.noMatch
          }
          className="min-w-180"
        />
        {!studentsLoading && students.length > 0 && (
          <div className="border-t px-5 py-4">
            <Button
              asChild
              variant="link"
              className="h-auto w-auto px-0 text-sm font-medium"
            >
              <Link href={`/classes/${cls.id}`}>
                {detail.students.viewAll(students.length)}
              </Link>
            </Button>
          </div>
        )}
      </div>

      <SessionTable
        title={detail.sessions.upcomingTitle}
        sessions={upcomingSessions}
        lessonChapterById={lessonChapterById}
        classId={cls.id}
        selectedIds={selectedUpcoming}
        onToggle={(id) => toggleIn(setSelectedUpcoming, id)}
        onToggleAll={(checked) =>
          setSelectedUpcoming(
            checked ? new Set(upcomingSessions.map((s) => s.id)) : new Set(),
          )
        }
        loading={sessionsLoading}
        emptyText={detail.sessions.upcomingEmpty}
        statusOptions={statusSelectOptions}
        onChangeStatus={(id, status) =>
          changeStatusSelected([id], status, () => {})
        }
        statusChangeDisabled={sessionBusy}
      />

      {/* Past sessions */}
      <SessionTable
        title={detail.sessions.pastTitle}
        sessions={pastSessions}
        lessonChapterById={lessonChapterById}
        classId={cls.id}
        selectedIds={selectedPast}
        onToggle={(id) => toggleIn(setSelectedPast, id)}
        onToggleAll={(checked) =>
          setSelectedPast(
            checked ? new Set(pastSessions.map((s) => s.id)) : new Set(),
          )
        }
        loading={sessionsLoading}
        emptyText={detail.sessions.pastEmpty}
      />

      <AddStudentDialog
        open={createStudentOpen}
        defaultClassId={classId}

        onClose={() => setCreateStudentOpen(false)}

        onAdd={() =>
          void queryClient.invalidateQueries({ queryKey: ["students"] })
        }
      />

      <EnrollStudentsDialog
        open={enrollOpen}

        classId={classId}

        enrolledIds={students.map((s) => s.id)}

        onClose={() => setEnrollOpen(false)}

        onEnrolled={() => void refetchStudents()}
      />

      <EditStudentDialog
        student={editingStudent}
        onClose={() => setEditingStudentId(null)}
        onSaved={() => {
          void queryClient.invalidateQueries({ queryKey: STUDENTS_QUERY_KEY });
          void refetchStudents();
        }}
      />

      <ConfirmDialog
        open={removingStudentItem !== null}
        onClose={() => setRemovingStudentItem(null)}
        onConfirm={handleRemoveStudent}
        loading={removingStudent}
        title={detail.students.removeStudent.title}
        description={
          <>
            <p>
              {detail.students.removeStudent.confirmPrefix}{" "}
              <span className="font-semibold text-foreground">
                {removingStudentItem
                  ? currentPersonName(
                      removingStudentItem.firstName,
                      removingStudentItem.lastName,
                    )
                  : "—"}
              </span>{" "}
              {detail.students.removeStudent.confirmSuffix}
            </p>
            <p className="mt-1">{detail.students.removeStudent.warning}</p>
          </>
        }
      />

      <CreateSessionDialog
        open={createSessionOpen}
        onClose={() => setCreateSessionOpen(false)}
        classId={cls.id}
        lessons={lessons.map((l) => ({ id: l.id, title: l.title }))}
        nextSessionNumber={sessions.length + 1}
        classLocation={cls.location}
        classSchedules={classScheduleQuery.data ?? null}
      />
    </div>
  );
};

/** Role dispatcher — tutors manage the class here; students/parents get the read-only watch view. */
export const ClassDetailPage = ({ classId }: ClassDetailPageProps) => {
  const isTutor = useCurrentUserRole() === "TUTOR";
  if (!isTutor) return <ClassDetailWatchPage classId={classId} />;
  return <TutorClassDetailPage classId={classId} />;
};
