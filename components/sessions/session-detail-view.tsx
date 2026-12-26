"use client";

import { currentPersonName } from "@/lib/format/person-name";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  Download,
  FileText,
  ListChecks,
  Loader2,
  Lock,
  MapPin,
  Plus,
  Search,
  Send,
  Target,
  Users,
} from "lucide-react";

import {
  SESSIONS_QUERY_KEY,
  useSessionActions,
} from "@/lib/services/session.service";
import { useUserActions } from "@/lib/services/user.service";
import { useClassActions } from "@/lib/services/class.service";
import { useLessonActions } from "@/lib/services/lesson.service";
import { ATTENDANCE_QUERY_KEY, useAttendanceActions } from "@/lib/services/attendance.service";
import { useExerciseActions } from "@/lib/services/exercise.service";
import { useParentPortalActions } from "@/lib/services/parent-portal.service";
import { axiosInstance, getErrorMessage } from "@/lib/axios";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { cn } from "@/lib/utils";
import { useSessionDetailViewCopy } from "@/hooks/useSessionDetailViewCopy.hook";
import { useSessionStatusMeta } from "@/hooks/useSessionStatusMeta.hook";
import { isImageFile } from "@/lib/file-utils";
import { useCurrentUserRole } from "@/hooks/useCurrentUserRole";
import { useCurrentUserId } from "@/hooks/useCurrentUserId";
import { Button } from "@/components/ui/button.ui";
import { Select } from "@/components/ui/select.ui";
import { ImagePreview } from "@/components/common/image-preview";
import type {
  SessionFile,
  SessionStatus,
  StudentSessionDetail as SessionDetail,
} from "@/types/session.types";
import type { ApiStudent, StudentsApiPayload } from "@/types/student.types";
import {
  StatusBadge,
  DownloadFileRow,
  downloadFile,
  fmtDate,
} from "./session-shared";
import { currentLocaleTag } from "@/lib/i18n/locale-tag";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.hook";
import { SUBMISSION_LOOKUP_LIMIT, pickSubmission } from "@/lib/exercises/pick-submission";

type ViewRole = "TUTOR" | "STUDENT" | "PARENT";
type AttStatus = "Có mặt" | "Vắng" | "Trễ";
/** Ghi chú điểm danh dùng để đánh dấu "Trễ" (BE chưa có trạng thái riêng). */
const LATE_NOTE = "Trễ";

const fullName = (u?: {
  firstName?: string | null;
  lastName?: string | null;
}) => currentPersonName(u?.firstName, u?.lastName).trim();

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "?";


/** Attendance is only meaningful once the session is running or finished. */
const ATTENDANCE_STATUSES: SessionStatus[] = ["ONGOING", "COMPLETED"];

/** Fallbacks when real data is unavailable (no sample content in production screens). */
const NO_DATA_TUTOR_NAME = "—";

/* ─── Building blocks ─────────────────────────────────────────────── */

const Panel = ({
  title,
  icon: Icon,
  action,
  children,
  className,
}: {
  title?: string;
  icon?: React.ElementType;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) => (
  <section
    className={cn("rounded-2xl border border-border/60 bg-card", className)}
  >
    {title && (
      <div className="flex items-center justify-between gap-3 border-b border-border/60 px-6 py-4">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          {Icon && <Icon className="size-4 text-emerald-600" />}
          {title}
        </h2>
        {action}
      </div>
    )}
    <div className="px-6 py-5">{children}</div>
  </section>
);

/** Small stat tile used in the STUDENT/PARENT header (Ngày/Giờ/Địa điểm/Sĩ số). */
const InfoTile = ({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) => (
  <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3">
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white">
      <Icon className="size-4" />
    </span>
    <div className="min-w-0">
      <p className="text-[11px] text-white/70">{label}</p>
      <p className="truncate text-sm font-semibold text-white">{value}</p>
    </div>
  </div>
);

/** Action always downloads via the authenticated proxy — `file.url` points at an
 * auth-gated R2 object that can't be linked to directly (see `downloadFile`). */
const MaterialRow = ({
  file,
  actionLabel,
}: {
  file: SessionFile;
  actionLabel: string;
}) => {
  const copy = useSessionDetailViewCopy();
  const [downloading, setDownloading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const isImage = isImageFile(file.name);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadFile(file.key, file.name);
    } catch (err) {
      toast.error(getErrorMessage(err, copy.uploadFailed));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-muted/20 px-4 py-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-500 dark:bg-rose-950/30 dark:text-rose-400">
          <FileText className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          {isImage ? (
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="truncate text-sm font-semibold hover:underline"
            >
              {file.name}
            </button>
          ) : (
            <p className="truncate text-sm font-semibold">{file.name}</p>
          )}
          <p className="text-xs text-muted-foreground">{copy.postedForSession}</p>
        </div>
        <Button
          type="button"
          variant="link"
          size="sm"
          disabled={downloading}
          onClick={isImage ? () => setPreviewOpen(true) : handleDownload}
          className="h-auto! w-auto! shrink-0 gap-1 px-0! text-emerald-600"
        >
          {downloading ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Download className="size-3.5" />
          )}
          {actionLabel}
        </Button>
      </div>

      {previewOpen && (
        <ImagePreview
          src={file.url}
          fileKey={file.key}
          name={file.name}
          onClose={() => setPreviewOpen(false)}
          onDownload={handleDownload}
          downloading={downloading}
        />
      )}
    </>
  );
};

type LessonOpt = {
  id: string;
  title: string;
  theoryUrls?: SessionFile[];
  exerciseUrls?: SessionFile[];
};

/**
 * Search box that lists theory/exercise files from the class's curriculum and
 * imports the picked one into the session (PATCH /sessions/:id) — replaces the
 * old "upload / assign" buttons.
 */
const CurriculumImportInput = ({
  sessionId,
  curriculumId,
  kind,
  existing,
  placeholder,
}: {
  sessionId: string;
  curriculumId?: string | null;
  kind: "theory" | "exercise";
  existing: SessionFile[];
  placeholder: string;
}) => {
  const copy = useSessionDetailViewCopy();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [importingKey, setImportingKey] = useState<string | null>(null);

  const { data: lessonsRaw } = useLessonActions({
    list: { curriculumId: curriculumId ?? "", limit: 100 },
    listOptions: { enabled: !!curriculumId },
  }).list;

  const items = useMemo(() => {
    const lessons = (lessonsRaw ?? []) as LessonOpt[];
    const list: { file: SessionFile; lessonTitle: string }[] = [];
    for (const l of lessons) {
      const files = kind === "theory" ? l.theoryUrls : l.exerciseUrls;
      for (const f of files ?? []) list.push({ file: f, lessonTitle: l.title });
    }
    return list;
  }, [lessonsRaw, kind]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q
      ? items.filter(
          (m) =>
            m.file.name.toLowerCase().includes(q) ||
            m.lessonTitle.toLowerCase().includes(q),
        )
      : items;
    return base.slice(0, 8);
  }, [items, query]);

  const importFile = async (m: { file: SessionFile; lessonTitle: string }) => {
    if (importingKey) return;
    if (existing.some((f) => f.key === m.file.key)) {
      toast.info(copy.alreadyInSession);
      return;
    }
    setImportingKey(m.file.key);
    try {
      const field = kind === "theory" ? "theoryUrls" : "exerciseUrls";
      await axiosInstance.put(`/sessions/${sessionId}`, {
        [field]: [...existing, m.file],
      });
      toast.success(kind === "theory" ? copy.materialAdded : copy.homeworkAssigned);
      setQuery("");
      setOpen(false);
      queryClient.invalidateQueries({
        queryKey: ["session-detail", sessionId],
      });
      queryClient.invalidateQueries({ queryKey: SESSIONS_QUERY_KEY });
    } catch (err) {
      toast.error(getErrorMessage(err, copy.importFailed));
    } finally {
      setImportingKey(null);
    }
  };

  return (
    <div className="relative w-full sm:w-72">
      <div className="flex items-center gap-2 rounded-lg border border-border/60 bg-card px-3">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder={placeholder}
          className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      {open && (
        <div className="absolute right-0 z-20 mt-1 max-h-72 w-80 max-w-[85vw] overflow-y-auto rounded-lg border border-border/60 bg-popover shadow-lg">
          {!curriculumId ? (
            <p className="px-3 py-3 text-xs text-muted-foreground">
              {copy.classNoCurriculum}
            </p>
          ) : matches.length === 0 ? (
            <p className="px-3 py-3 text-xs text-muted-foreground">
              {copy.notInCurriculum}
            </p>
          ) : (
            matches.map((m) => (
              <button
                key={m.file.key}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => importFile(m)}
                disabled={importingKey !== null}
                className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-muted/60 disabled:opacity-60"
              >
                {importingKey === m.file.key ? (
                  <Loader2 className="size-4 shrink-0 animate-spin text-emerald-600" />
                ) : (
                  <FileText className="size-4 shrink-0 text-muted-foreground" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">
                    {m.file.name}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {m.lessonTitle}
                  </span>
                </span>
                <Plus className="size-4 shrink-0 text-emerald-600" />
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

/* ─── Main ────────────────────────────────────────────────────────── */

export const SessionDetailView = ({ sessionId }: { sessionId: string }) => {
  const { sessionMeta: SESSION_STATUS_META, exerciseMeta: EXERCISE_STATUS_META } = useSessionStatusMeta();
  const STATUS_OPTIONS = (
    Object.keys(SESSION_STATUS_META) as SessionStatus[]
  ).map((s) => ({ value: s, label: SESSION_STATUS_META[s].label }));
  const copy = useSessionDetailViewCopy();
  const role = useCurrentUserRole();
  useDocumentTitle(copy.breadcrumbDetail);
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  // the view follows the signed-in user's role (admins see the tutor view)
  const view: ViewRole = role === "ADMIN" ? "TUTOR" : role;
  // lựa chọn điểm danh vừa bấm (hiện ngay trong lúc chờ PUT /attendances), theo studentId
  const [attendanceMap, setAttendanceMap] = useState<Record<string, AttStatus>>(
    {},
  );
  // editable session status, persisted via PATCH /sessions/:id
  const [statusDraft, setStatusDraft] = useState<SessionStatus | null>(null);
  const [statusSeedKey, setStatusSeedKey] = useState<string | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);

  const {
    data: session,
    isLoading,
    error,
  } = useSessionActions({
    detailId: sessionId,
    detailOptions: { enabled: !!sessionId },
  }).detail;

  // seed the status draft when a new session loads (render-phase reset)
  if (session && statusSeedKey !== session.id) {
    setStatusSeedKey(session.id);
    setStatusDraft(session.status);
  }

  const handleUpdateStatus = async () => {
    if (!session || !statusDraft) return;
    setSavingStatus(true);
    try {
      await axiosInstance.put(`/sessions/${sessionId}`, {
        status: statusDraft,
      });
      toast.success(copy.sessionUpdated);
      queryClient.invalidateQueries({
        queryKey: ["session-detail", sessionId],
      });
      queryClient.invalidateQueries({ queryKey: SESSIONS_QUERY_KEY });
    } catch (err) {
      toast.error(getErrorMessage(err, copy.sessionUpdateFailed));
    } finally {
      setSavingStatus(false);
    }
  };

  const theory = session?.theoryUrls ?? [];
  const exercises = session?.exerciseUrls ?? [];

  const tutorId = session?.tutorId ?? session?.class.tutorId ?? null;
  const classId = session?.classId ?? null;

  /* ── Tutor name (GET /users/get-by-field) ── */
  const { data: tutorRaw } = useUserActions({
    byField: { field: "id", value: tutorId ?? "" },
    byFieldOptions: { enabled: !!tutorId },
    allGradesOptions: { enabled: false },
    userGradesOptions: { enabled: false },
  }).byField;
  const tutorName = useMemo(() => {
    if (!tutorRaw) return NO_DATA_TUTOR_NAME;
    return fullName(tutorRaw[0]) || NO_DATA_TUTOR_NAME;
  }, [tutorRaw]);

  /* ── Danh sách lớp để điểm danh: chỉ gia sư. `/classes/:id/students` có số điện thoại của học
     sinh và phụ huynh, nên học sinh/phụ huynh lấy sĩ số từ `/watches` (chỉ tên, mã). ── */
  const isTutorView = view === "TUTOR";
  const { data: rosterRaw } = useClassActions({
    studentsClassId: classId ?? "",
    studentsOptions: { enabled: !!classId && isTutorView },
  }).students;
  const { data: watchStudents } = useClassActions({
    watchStudentsClassId: !isTutorView && classId ? classId : undefined,
  }).watchStudents;
  const classSize = isTutorView ? (rosterRaw?.length ?? 0) : (watchStudents?.length ?? 0);
  const roster = useMemo<{ id: string; name: string }[]>(() => {
    if (!rosterRaw) return [];
    const list = rosterRaw as ApiStudent[];
    return list.map((s: ApiStudent) => ({
      id: s.id,
      name: fullName(s) || s.username || copy.studentFallback,
    }));
  }, [rosterRaw]);

  const students = roster;
  const childId = searchParams.get("studentId");
  // Phụ huynh chỉ được xem con mình (GET /students/my-children), không lấy đại học sinh đầu lớp.
  const { children: myChildren } = useParentPortalActions({
    childrenEnabled: view === "PARENT",
  });
  const myChildIds = new Set((myChildren.data ?? []).map((c) => c.id));
  // Con của phụ huynh có trong lớp này (đối chiếu với `/watches`, không cần roster có số điện thoại).
  const candidates =
    view === "PARENT"
      ? (watchStudents ?? [])
          .filter((s) => myChildIds.has(s.id))
          .map((s) => ({ id: s.id, name: fullName(s) || copy.studentFallback }))
      : students;
  const child = candidates.find((s) => s.id === childId) ?? candidates[0];
  /* ── Điểm danh thật (GET /attendances/session/:id) cho mọi vai trò; gia sư ghi qua PUT /attendances ── */
  const currentUserId = useCurrentUserId();
  const { list: attendanceQuery, upsert: upsertAttendance } = useAttendanceActions({
    sessionId,
    listOptions: { enabled: !!sessionId },
  });
  const attendanceRaw = attendanceQuery.data;
  // BE chỉ lưu `present` + `note`, nên "Trễ" được lưu là có mặt kèm ghi chú "Trễ".
  const attOf = (id: string): AttStatus | null => {
    if (attendanceMap[id]) return attendanceMap[id];
    const record = attendanceRaw?.find((r) => r.studentId === id);
    if (!record?.markedAt) return null;
    if (!record.present) return "Vắng";
    return record.note === LATE_NOTE ? "Trễ" : "Có mặt";
  };
  const setAtt = (id: string, s: AttStatus) => {
    const previous = attendanceMap[id];
    setAttendanceMap((prev) => ({ ...prev, [id]: s }));
    upsertAttendance.mutate(
      {
        sessionId,
        studentId: id,
        present: s !== "Vắng",
        note: s === "Trễ" ? LATE_NOTE : null,
      },
      {
        onSuccess: () => {
          toast.success(copy.attendanceSaved);
          queryClient.invalidateQueries({ queryKey: ATTENDANCE_QUERY_KEY });
        },
        onError: (err) => {
          setAttendanceMap((prev) => {
            const next = { ...prev };
            if (previous) next[id] = previous;
            else delete next[id];
            return next;
          });
          toast.error(getErrorMessage(err, copy.attendanceFailed));
        },
      },
    );
  };
  /* ── Own exercise submission for this session (STUDENT) ── */
  const { data: mySubmissions } = useExerciseActions({
    list: { sessionId, studentId: currentUserId ?? undefined, limit: SUBMISSION_LOOKUP_LIMIT },
    listOptions: {
      enabled: !!sessionId && !!currentUserId && view === "STUDENT",
    },
  }).list;
  const mySubmission = pickSubmission(mySubmissions).submitted;

  const myAttendance = useMemo(() => {
    if (!attendanceRaw) return null;
    const targetId = view === "PARENT" ? child?.id : currentUserId;
    if (!targetId) return null;
    return attendanceRaw.find((r) => r.studentId === targetId) ?? null;
  }, [attendanceRaw, view, child?.id, currentUserId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> {copy.loadingSession}
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16">
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-10 text-center text-sm text-rose-600 dark:border-rose-900/50 dark:bg-rose-950/20">
          {getErrorMessage(error, copy.sessionNotFound)}
        </div>
      </div>
    );
  }

  const meta = SESSION_STATUS_META[session.status];
  const canAttend = ATTENDANCE_STATUSES.includes(session.status);
  // once the session has ended, materials/exercises are locked — no more edits
  const isCompleted = session.status === "COMPLETED";
  const num = String(session.sessionNumber);
  const title = session.title || `${copy.sessionLabel} ${num}`;
  const start = new Date(session.startAt);
  const end = new Date(session.endAt);
  const timeRange = `${start.toLocaleTimeString(currentLocaleTag(), { hour: "2-digit", minute: "2-digit" })} – ${end.toLocaleTimeString(currentLocaleTag(), { hour: "2-digit", minute: "2-digit" })}`;
  const dateFull = start.toLocaleDateString(currentLocaleTag(), {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const dateShort = start.toLocaleDateString(currentLocaleTag());
  const durationMinutes = Math.max(
    0,
    Math.round((end.getTime() - start.getTime()) / 60000),
  );

  return (
    <div className="">
      {/* Breadcrumb */}
      {view === "TUTOR" ? (
        <nav className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <Link href="/classes" className="text-emerald-600 hover:underline">
            {copy.breadcrumbClasses}
          </Link>
          <ChevronRight className="size-3.5" />
          <Link
            href={`/classes/${session.classId}`}
            className="text-emerald-600 hover:underline"
          >
            {session.class.name}
          </Link>
          <ChevronRight className="size-3.5" />
          <span>
            {copy.sessionLabel} {num} · {dateShort}
          </span>
        </nav>
      ) : (
        <nav className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <Link href="/schedule" className="text-emerald-600 hover:underline">
            {copy.breadcrumbSchedule}
          </Link>
          <ChevronRight className="size-3.5" />
          <span>{copy.breadcrumbDetail}</span>
          <StatusBadge
            label={copy.viewOnly}
            className="border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300"
          />
        </nav>
      )}

      {/* Header (TUTOR) */}
      {view === "TUTOR" && (
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
              <StatusBadge label={meta.label} className={meta.className} />
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {session.class.name} · {dateFull} · {timeRange} · {copy.tutorPrefix}{" "}
              {tutorName}
            </p>
          </div>

          {/* Status update (tutor / admin) — locked once the session has ended */}
          {session.status !== "COMPLETED" && (
            <div className="inline-flex shrink-0 items-center gap-2">
              <div className="w-40">
                <Select
                  options={STATUS_OPTIONS}
                  value={statusDraft ?? session.status}
                  onValueChange={(v) => setStatusDraft(v as SessionStatus)}
                />
              </div>
              <Button
                onClick={handleUpdateStatus}
                loading={savingStatus}
                disabled={!statusDraft || statusDraft === session.status}
              >
                {copy.updateButton}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Hero (STUDENT/PARENT) */}
      {view !== "TUTOR" && (
        <div className="relative mt-3 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-600 p-6 text-white sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-16 size-56 rounded-full bg-white/10 blur-2xl" />

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-white/15 px-2.5 py-1 text-[11px] font-medium">
              {session.class.subject}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-2.5 py-1 text-[11px] font-medium">
              <span className="size-1.5 rounded-full bg-emerald-300" />
              {meta.label}
            </span>
            <span className="rounded-md bg-white/15 px-2.5 py-1 text-[11px] font-medium">
              {copy.sessionLabel} {String(session.sessionNumber).padStart(2, "0")}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold">{title}</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-white/80">
            {session.class.name} · {copy.tutorPrefix} {tutorName}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <InfoTile icon={Calendar} label={copy.dateLabel} value={dateShort} />
            <InfoTile icon={Clock} label={copy.timeLabel} value={timeRange} />
            <InfoTile
              icon={MapPin}
              label={copy.locationLabel}
              value={session.location || "—"}
            />
            <InfoTile
              icon={Users}
              label={copy.rosterLabel}
              value={classSize ? copy.studentsCount(classSize) : "—"}
            />
          </div>
        </div>
      )}

      {/* ─── TUTOR ─────────────────────────────────────────────── */}
      {view === "TUTOR" && (
        <div className="mt-6 grid gap-5">
          <div className="grid gap-5 lg:grid-cols-5">
            {/* Attendance */}
            <Panel title={copy.attendanceTitle} className="lg:col-span-3">
              <div className="space-y-3">
                {students.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex size-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                        {initialsOf(st.name)}
                      </span>
                      <span className="text-sm font-medium">{st.name}</span>
                    </div>
                    <div className="inline-flex items-center gap-2">
                      {canAttend ? (
                        (["Có mặt", "Vắng", "Trễ"] as const).map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setAtt(st.id, s)}
                            disabled={isCompleted || upsertAttendance.isPending}
                            className={cn(
                              "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                              attOf(st.id) === s
                                ? "bg-emerald-600 text-white"
                                : "border border-border/60 bg-card text-muted-foreground hover:text-foreground",
                              "disabled:cursor-not-allowed disabled:opacity-50",
                            )}
                          >
                            {copy.attendanceChoice[s]}
                          </button>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          {copy.attendanceLocked}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            {/* Private note (tutor only) */}
            <section className="rounded-2xl border border-amber-200/70 bg-amber-50/60 px-6 py-5 lg:col-span-2 dark:border-amber-900/40 dark:bg-amber-950/20">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <Lock className="size-4 text-amber-500" />
                {copy.privateNoteTitle}
              </h2>
              <p className="mt-3 text-sm text-muted-foreground">
                {copy.noPrivateNote}
              </p>
              <p className="mt-4 text-sm font-semibold text-emerald-600">
                {copy.privateNoteHint}
              </p>
            </section>
          </div>

          {/* Materials */}
          <Panel
            title={copy.materialsPanel}
            action={
              !isCompleted && (
                <CurriculumImportInput
                  sessionId={sessionId}
                  curriculumId={session.class.curriculumId}
                  kind="theory"
                  existing={theory}
                  placeholder={copy.importMaterialPlaceholder}
                />
              )
            }
          >
            {session.description && (
              <p className="mb-4 text-sm text-muted-foreground">
                {session.description}
              </p>
            )}
            <div className="space-y-2">
              {theory.length > 0 ? (
                theory.map((f) => (
                  <MaterialRow key={f.key} file={f} actionLabel="Xem" />
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  {copy.noMaterialsImport}
                </p>
              )}
            </div>
          </Panel>

          {/* Assignments */}
          <Panel
            title={copy.homeworkAssignedPanel}
            action={
              !isCompleted && (
                <CurriculumImportInput
                  sessionId={sessionId}
                  curriculumId={session.class.curriculumId}
                  kind="exercise"
                  existing={exercises}
                  placeholder={copy.assignPlaceholder}
                />
              )
            }
          >
            <div className="space-y-2">
              {exercises.length > 0 ? (
                exercises.map((f) => (
                  <MaterialRow key={f.key} file={f} actionLabel="Xem" />
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  {copy.noAssignments}
                </p>
              )}
            </div>
          </Panel>
        </div>
      )}

      {/* ─── STUDENT / PARENT ──────────────────────────────────── */}
      {(view === "STUDENT" || view === "PARENT") && (
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {/* Main column */}
          <div className="space-y-5 lg:col-span-2">
            {(session.objectives ?? []).length > 0 && (
              <Panel title={copy.goalsTitle} icon={Target}>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {session.objectives.map((objective, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      <span>{objective}</span>
                    </div>
                  ))}
                </div>
              </Panel>
            )}

            <Panel title={copy.contentTitle} icon={ListChecks}>
              {(session.agenda ?? []).length > 0 ? (
                <div className="space-y-4">
                  {session.agenda.map((item, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex w-14 shrink-0 flex-col items-center">
                        <span className="text-xs font-semibold tabular-nums text-emerald-600">
                          {item.time}
                        </span>
                        <span className="mt-1 size-2 shrink-0 rounded-full bg-emerald-500" />
                        {i < session.agenda.length - 1 && (
                          <span className="mt-1 w-px flex-1 bg-border" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 pb-1">
                        <p className="text-sm font-medium">{item.title}</p>
                        {item.description && (
                          <p className="mt-0.5 text-sm text-muted-foreground">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : session.description ? (
                <p className="text-sm whitespace-pre-line text-muted-foreground">
                  {session.description}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {copy.noContent}
                </p>
              )}
            </Panel>

            <Panel title={copy.materialsTitle} icon={FileText}>
              {theory.length > 0 ? (
                <div className="space-y-2">
                  {theory.map((f) => (
                    <DownloadFileRow key={f.key} file={f} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {copy.noMaterials}
                </p>
              )}
            </Panel>

            <Panel
              title={copy.homeworkTitle}
              icon={ClipboardList}
              action={
                session.exerciseDueAt ? (
                  <StatusBadge
                    label={copy.dueLabel(fmtDate(session.exerciseDueAt))}
                    className="border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-400"
                  />
                ) : undefined
              }
            >
              {exercises.length > 0 ? (
                <>
                  <div className="space-y-2">
                    {exercises.map((f) => (
                      <DownloadFileRow key={f.key} file={f} />
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {copy.submitHintPrefix}{" "}
                    <Link
                      href="/discussions"
                      className="text-emerald-600 hover:underline"
                    >
                      {copy.messagesLink}
                    </Link>
                    .
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {copy.noHomework}
                </p>
              )}

              {view === "STUDENT" &&
                session.status !== "CANCELLED" &&
                (exercises.length > 0 || mySubmission) && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/60 bg-muted/20 px-4 py-3">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">{copy.myWorkLabel}</span>
                      <StatusBadge
                        label={
                          (mySubmission
                            ? EXERCISE_STATUS_META[mySubmission.status]
                            : EXERCISE_STATUS_META.NOT_SUBMITTED
                          ).label
                        }
                        className={
                          (mySubmission
                            ? EXERCISE_STATUS_META[mySubmission.status]
                            : EXERCISE_STATUS_META.NOT_SUBMITTED
                          ).className
                        }
                      />
                    </div>
                    {mySubmission?.status === "GRADED" ? (
                      <p className="text-xs text-muted-foreground">
                        {copy.gradedLocked}
                      </p>
                    ) : (
                      <Button asChild size="sm">
                        <Link
                          href={`/classes/${session.classId}/sessions/${sessionId}/exercise`}
                        >
                          <Send className="size-4" />
                          {mySubmission ? copy.resubmit : copy.submit}
                        </Link>
                      </Button>
                    )}
                  </div>
                )}
            </Panel>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <Panel title={copy.tutorPanel}>
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                  {initialsOf(tutorName)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{tutorName}</p>
                  <p className="text-xs text-muted-foreground">
                    {copy.tutorSubject} {session.class.subject}
                  </p>
                </div>
              </div>
            </Panel>

            <Panel title={copy.infoPanel}>
              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">{copy.dayLabel}</dt>
                  <dd className="font-medium">{dateFull}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">{copy.infoTimeLabel}</dt>
                  <dd className="font-medium">{timeRange}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">{copy.durationLabel}</dt>
                  <dd className="font-medium">{durationMinutes} {copy.minutes}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">{copy.infoLocationLabel}</dt>
                  <dd className="font-medium">{session.location || "—"}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">{copy.formatLabel}</dt>
                  <dd className="font-medium">
                    {session.location ? copy.inPerson : copy.online}
                  </dd>
                </div>
              </dl>
            </Panel>

            <Panel
              title={
                view === "PARENT"
                  ? copy.attendanceOf(child?.name ?? copy.studentFallback)
                  : copy.attendanceSelf
              }
            >
              {!canAttend ? (
                <div className="flex items-center gap-3 rounded-xl bg-muted/40 px-4 py-3">
                  <CheckCircle2 className="size-5 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{copy.notStarted}</p>
                    <p className="text-xs text-muted-foreground">
                      {copy.attendanceLater}
                    </p>
                  </div>
                </div>
              ) : myAttendance ? (
                // markedAt = null → chưa có bản ghi được tutor lưu (BE trả present=false mặc định).
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium",
                    !myAttendance.markedAt
                      ? "bg-muted text-muted-foreground"
                      : myAttendance.present
                        ? "bg-emerald-600 text-white"
                        : "bg-rose-600 text-white",
                  )}
                >
                  {!myAttendance.markedAt
                    ? copy.notMarked
                    : myAttendance.present
                      ? copy.present
                      : copy.absent}
                </span>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {copy.noAttendance}
                </p>
              )}
            </Panel>

            <div className="rounded-2xl bg-emerald-900 px-6 py-6 text-white dark:bg-emerald-950">
              <h3 className="text-base font-semibold">
                {copy.questionTitle}
              </h3>
              <p className="mt-1 text-sm text-emerald-100">
                {copy.questionDesc}
              </p>
              <Button
                asChild
                className="mt-4 w-full bg-white dark:bg-card text-emerald-900 hover:bg-emerald-50"
              >
                <Link href="/discussions">{copy.messageTutor} {tutorName}</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
