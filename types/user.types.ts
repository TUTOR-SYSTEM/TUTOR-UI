export type ApiUser = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  avatar?: string | null;
  role?: string;
  subjects?: string | null;
  description?: string | null;
  address?: string | null;
  district?: string | null;
  province?: string | null;
  isActive?: boolean;
  /** true: a staff-created or admin-reset password must be changed before using the app. */
  mustChangePassword?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type UpdateUserPayload = {
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
  subjects?: string;
  description?: string;
  address?: string;
  district?: string;
  province?: string;
  avatar?: string | null;
};

/** `PUT /users` body — profile self-edit (different shape from `UpdateUserPayload`, no `avatar`). */
export type UpdateUserProfilePayload = {
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
  subjects?: string;
  description?: string;
  address?: string;
  district?: string;
  province?: string;
};

/** `POST /users/change-password` body. */
export type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

/** `POST /users/change-password` response. */
export type ChangePasswordResult = { message: string };

/** Grade row from `GET /users/grades` / `GET /curriculum/grades`. */
export type UserGrade = { id: string; name: string; level: number };

export type ManagedUserRole = "ADMIN" | "TUTOR" | "STUDENT" | "PARENT";

export type ApiManagedUser = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  avatar?: string | null;
  role: ManagedUserRole;
  isActive: boolean;
  subjects?: string[] | null;
  school?: string | null;
  classCount?: number;
  /** Tổng số học sinh do gia sư quản lý (`users.tutor_id`). */
  studentCount?: number;
  /** Toàn bộ học sinh của gia sư (theo tên) — chỉ có ở danh sách `/admin/tutors`. */
  students?: TutorStudentSummary[];
  createdAt?: string;
};

export type TutorStudentSummary = {
  id: string;
  firstName: string;
  lastName: string;
};

export type ManagedUsersApiPayload = {
  users: ApiManagedUser[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

/** `POST /users` body — gateway `createUserSchema` (password optional; 8–20 chars when sent). */
export type CreateManagedUserPayload = {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: ManagedUserRole;
  /** Optional: BE generates a random password when omitted. */
  password?: string;
  gender?: AdminGender;
};

export type UpdateManagedUserPayload = {
  firstName?: string;
  lastName?: string;
  /** `null` clears the phone (gateway `updateUserSchema` allows null). */
  phone?: string | null;
  role?: ManagedUserRole;
};

// ── Admin module (/admin/tutors, /admin/students) ────────────────────────────
// The BE returns paginated lists keyed by resource name, not `data`.

export type AdminGender = "MALE" | "FEMALE" | "OTHER";

export type AdminPagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type AdminTutorsApiPayload = {
  tutors: ApiManagedUser[];
  pagination: AdminPagination;
};

export type AdminStudentsApiPayload = {
  students: ApiManagedUser[];
  pagination: AdminPagination;
};

/** Body for `POST /admin/tutors` and `POST /admin/students`. */
export type CreateAdminUserPayload = {
  email: string;
  firstName: string;
  lastName: string;
  /** Optional: BE generates a random password when omitted. */
  password?: string;
  username?: string;
  phone?: string;
  gender?: AdminGender;
  dateOfBirth?: string;
  school?: string;
  subjects?: string[];
  description?: string;
  isActive?: boolean;
};

/** Body for `PUT /admin/tutors/:id` and `PUT /admin/students/:id` (no password). */
export type UpdateAdminUserPayload = {
  email?: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  phone?: string | null;
  gender?: AdminGender | null;
  dateOfBirth?: string | null;
  school?: string | null;
  subjects?: string[] | null;
  description?: string | null;
  avatar?: string | null;
  isActive?: boolean;
};

/** Admin đặt mật khẩu gia sư (`components/tutors/set-tutor-password-dialog.tsx`). */
export type TutorPasswordFormValues = {
  password: string;
  confirm: string;
};

/** Create-tutor form values (`components/tutors/add-tutor-dialog.tsx`). */
export type TutorCreateFormValues = {
  lastName: string;
  firstName: string;
  email: string;
  password: string;
  phone: string;
  gender: AdminGender;
  subjects: string[];
  school: string;
};

/** Edit-tutor form values (`components/tutors/edit-tutor-dialog.tsx`). */
export type TutorEditFormValues = {
  lastName: string;
  firstName: string;
  email: string;
  phone: string;
  school: string;
  subjects: string[];
};
