# Hợp đồng RPC (RabbitMQ)

Tên pattern `<feature>.<method>`, định tuyến theo tiền tố tới `user_queue`, `tutor_queue`, `third_queue`.
Payload được ký HMAC theo cặp service (`RPC_KEY_*`). Sinh từ `@MessagePattern`/`@EventPattern` ngày 2026-12-27.

## user (`user_queue`)

| Nhóm | Phương thức |
|---|---|
| `admin` | createParent, createStudent, createTutor, deleteParent, deleteStudent, deleteTutor, getStudent, getTutor, listParents, listStudents, listTutors, setParentPassword, setTutorPassword, updateParent, updateStudent, updateTutor |
| `auth` | forgotPassword, googleLogin, login, loginByUserCode, logout, refresh, register, resendVerifyEmail, resetPassword, setupParentPassword, verifyEmail |
| `health` | postgres |
| `kafka` | emit, ping, send, user.error |
| `student` | create, delete, findAll, findById, findChildren, findParents, generateCode, setPassword, update |
| `user` | changePassword, createUser, deleteUserByAdmin, getDetailUser, getMyGrades, getUserByField, getUsers, linkStudentsToTutor, releaseStudentParent, updateStatusUser, updateUser, updateUserByAdmin |

## tutor (`tutor_queue`)

| Nhóm | Phương thức |
|---|---|
| `apiRoutes` | getCatalog, getResults, saveResult |
| `attendance` | getBySession, upsert |
| `chapter` | create, delete, getAll, getById, update |
| `class` | addStudents, create, delete, generateCode, getAll, getById, getMaterials, getStudents, getWatch, removeStudent, update |
| `courseProgress` | getResults, sync |
| `curriculum` | create, delete, generateCode, getAll, getById, update |
| `dashboard` | overview |
| `exercise` | create, fileAccess, getAll, getById, grade, requestResubmit, startGrading, submit |
| `lesson` | create, delete, getAll, getById, update |
| `report` | attendanceTrend, classList, summary |
| `schedule` | create, createBulk, delete, getAll, getByClass, getById, update |
| `session` | create, createBulk, delete, getAll, getByClass, getById, update |
| `settings` | paymentGet, paymentUpdate, teachingGet, teachingUpdate |
| `tuition` | create, delete, getAll, getById, getSummary, update |

## third (`third_queue`)

| Nhóm | Phương thức |
|---|---|
| `email` | sendAccountCreated, sendAccountExists, sendParentLinked, sendPasswordResetOtp, sendVerifyEmail, test |
| `health` | redis |
| `notification` | create, delete, getAll, getById, markAllAsRead, markAsRead |
| `redis` | del, delByPrefix, exists, get, getdel, incr, set, ttl |
| `upload` | delete, download, owner, upload, uploadMultiple |
