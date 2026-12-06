import type { SessionFile } from "./session.types";

/** Con của phụ huynh đang đăng nhập — `GET /students/my-children`. */
export type ParentChild = {
  id: string;
  firstName: string;
  lastName: string;
  userCode: string | null;
  tutorId: string | null;
};

/** Một dòng bài tập trong `GET /exercises` (BE đã enrich session/class/student). */
export type ParentExerciseRow = {
  id: string;
  status: "ASSIGNED" | "SUBMITTED" | "GRADED" | "RESUBMIT";
  score: number | null;
  exerciseUrls: SessionFile[] | null;
  session: { id: string; sessionNumber: number; classId: string } | null;
  class: { id: string; name: string; code: string } | null;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    userCode: string | null;
    avatar: string | null;
  } | null;
};

export type ParentExercisesPayload = {
  data: ParentExerciseRow[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

/** Giới tính phụ huynh (cùng bộ giá trị với học sinh). */
export type ParentGender = "MALE" | "FEMALE" | "OTHER";

/** Tài khoản phụ huynh do admin quản lý — `GET /admin/parents`. */
export type ApiParent = {
  id: string;
  email: string | null;
  username: string | null;
  /** Mã phụ huynh (dùng để đăng nhập) — BE sinh tự động. */
  userCode?: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  gender?: ParentGender | null;
  isActive: boolean;
  createdAt?: string;
};

export type AdminParentsPayload = {
  parents: ApiParent[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

/** POST /admin/parents — password bỏ trống thì BE tự sinh. */
export type ParentCreatePayload = {
  firstName: string;
  lastName: string;
  /** Email hoặc phone: cần ít nhất một. */
  email?: string;
  phone?: string;
  gender?: ParentGender;
  password?: string;
};

/** PUT /admin/parents/:id — chỉ gửi các trường cần đổi. */
export type ParentUpdatePayload = {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  gender?: ParentGender;
};

/** PUT /admin/parents/:id/password — id nằm trong URL. */
export type ParentPasswordPayload = { id: string; password: string };

/**
 * Gán / bỏ gán học sinh cho phụ huynh từ màn quản lý phụ huynh.
 * Mỗi học sinh gọi `PUT /admin/students/:id` với `{ parentId }` (null = bỏ liên kết).
 */
export type ParentStudentLinksPayload = {
  parentId: string;
  linkIds: string[];
  unlinkIds: string[];
};
