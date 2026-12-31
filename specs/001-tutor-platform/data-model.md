# Mô hình dữ liệu

Nguồn: `tutor/prisma/schema.prisma` (xem research.md R-03 về nguồn migration).

```mermaid
erDiagram
  User ||--o{ User : "phụ huynh/gia sư"
  User ||--o{ Class : "dạy"
  Class ||--o{ ClassStudent : "ghi danh"
  User ||--o{ ClassStudent : ""
  Class ||--o{ Schedule : ""
  Class ||--o{ ClassSession : ""
  ClassSession ||--o{ Attendance : ""
  ClassSession ||--o{ Exercise : ""
  Curriculum ||--o{ Chapter : ""
  Chapter ||--o{ Lesson : ""
  Class ||--o{ Tuition : ""
  Conversation ||--o{ Message : ""
  Conversation ||--o{ ConversationParticipant : ""
```

## Vòng đời bài tập

```mermaid
stateDiagram-v2
  [*] --> ASSIGNED: giao bài
  [*] --> SUBMITTED: nộp trực tiếp
  ASSIGNED --> SUBMITTED: học sinh nộp
  SUBMITTED --> GRADING: bắt đầu chấm
  GRADING --> SUBMITTED: nộp lại
  SUBMITTED --> GRADED: chấm
  RESUBMIT --> GRADED: chấm
  GRADING --> GRADED: chấm
  SUBMITTED --> RESUBMIT: yêu cầu làm lại
  GRADING --> RESUBMIT
  RESUBMIT --> SUBMITTED: nộp lại
  GRADED --> RESUBMIT: chỉ khi chưa có đáp án
  GRADED --> GRADED: chấm lại
```

## Ràng buộc chính

- Một học sinh một bài tập cho mỗi buổi; một bản điểm danh cho mỗi buổi.
- Điểm 0–10. Khoản thu không đổi được lớp và học sinh sau khi tạo.
- Bài `RESUBMIT` hoặc chưa chấm: học sinh không thấy đáp án.

## Bảng

| Model | Trường |
|---|---|
| `User` | id, email, username, firstName, lastName, password, avatar, phone, isActive, emailVerified, role, description, userCode, gender, dateOfBirth, address, district, province, subjects, facebookId, googleId, school, relationship, gradesId, parentId, tutorId, createdAt, updatedAt, parent, children, tutor, tutees, classesTaught, classEnrollments, sessionsTaught, curriculums, tuitions, studentScores, aiMessages, attendances, exercisesAsTutor, exercisesAsStudent, tutorSetting, tutorPaymentSetting, conversationsCreated, conversationParticipation, messagesSent, notificationsReceived, notificationsSent, notificationsAbout |
| `Grade` | id, name, level, createdAt, updatedAt, curriculums |
| `Class` | id, name, code, subject, tuition, description, status, format, startTime, endTime, location, curriculumId, tutorId, maxStudents, createdAt, updatedAt, curriculum, tutor, students, schedules, sessions, tuitions, studentScores, conversations, notifications |
| `ClassStudent` | id, classId, studentId, createdAt, class, student |
| `Schedule` | id, classId, dayOfWeek, startTime, endTime, format, location, createdAt, updatedAt, class |
| `ClassSession` | id, classId, lessonId, tutorId, title, description, sessionNumber, lessionId, theoryUrls, exerciseUrls, startAt, endAt, location, status, note, actualStartAt, actualEndAt, objectives, agenda, exerciseDueAt, createdAt, updatedAt, class, lesson, legacyLesson, tutor, attendances, exercises |
| `Curriculum` | id, userId, gradesId, subject, code, grade, courseTime, description, createdAt, updatedAt, user, gradeRef, classes, chapters, lessons |
| `Chapter` | id, curriculumId, title, description, order, createdAt, updatedAt, curriculum, lessons |
| `Lesson` | id, curriculumId, chapterId, title, description, theoryUrls, exerciseUrls, order, createdAt, updatedAt, curriculum, chapter, sessions, legacySessions, exercises |
| `Tuition` | id, classId, studentId, amount, dueDate, paidDate, status, note, createdAt, updatedAt, class, student |
| `StudentScore` | id, studentId, classId, score, comment, createdAt, updatedAt, student, class |
| `AiMessage` | id, userId, role, content, createdAt, user |
| `Attendance` | id, sessionId, studentId, present, note, createdAt, updatedAt, session, student |
| `Exercise` | id, lessonId, sessionId, tutorId, studentId, issueUrls, exerciseUrls, answerKeyUrls, status, score, comment, gradedAt, createdAt, updatedAt, lesson, session, tutor, student |
| `Conversation` | id, type, name, classId, createdBy, lastMessageAt, createdAt, updatedAt, class, creator, participants, messages |
| `ConversationParticipant` | id, conversationId, userId, lastReadAt, joinedAt, conversation, user |
| `Message` | id, conversationId, senderId, content, status, createdAt, conversation, sender |
| `Notification` | id, userId, senderId, classId, studentId, type, title, content, subContent, redirectUrl, actionLabel, actionType, isRead, readAt, metadata, createdAt, updatedAt, user, sender, class, student |
| `RequestLog` | id, serviceName, type, method, path, statusCode, durationMs, correlationId, traceId, parentTraceId, userId, ip, requestBody, responseBody, requestHeaders, responseHeaders, host, errorMessage, createdAt |
| `CourseQuizAnswer` | userId, lessonId, questionIndex, optionIndex, wrongCount, flagged, answeredAt |
| `CourseQuizAttempt` | id, userId, lessonId, score, total, completedAt |
| `CourseItemResult` | userId, lessonId, kind, itemKey, passedAt |
| `CourseLearningResult` | userId, lessonId, quizAttempts, quizBest, quizTotal, quizLastAt, labsPassed, labsTotal, debugsSolved, wrongTotal, flagged, updatedAt |
| `ApiRouteResult` | routeId, status, doc, updatedBy, updatedAt |
| `ApiRoute` | id, scanId, key, svc, module, type, method, path, handler, file, line, auth, dto, dev, flags, details, createdAt |
| `ApiCatalog` | scanId, scannedAt, commits, branches, services, sends, orderList, createdAt |
| `TutorSetting` | tutorId, sessionDurationMinutes, defaultFee, timezone, workHoursStart, workHoursEnd, remindStudents, allowOnlineBooking, autoInvoiceMonthly, breakBetweenSessions, updatedAt, tutor |
| `TutorPaymentSetting` | tutorId, bankName, accountHolder, accountNumber, branch, autoPaymentReminder, electronicReceipt, updatedAt, tutor |

## Enum

- `UserRole`: STUDENT, ADMIN, TUTOR, PARENT
- `Gender`: MALE, FEMALE, OTHER
- `ClassStatus`: OPEN, CLOSED, UPCOMING
- `SessionFormat`: ONLINE, OFFLINE
- `SessionStatus`: UPCOMING, COMPLETED, CANCELLED
- `ClassSessionStatus`: SCHEDULED, ONGOING, COMPLETED, CANCELLED, POSTPONED
- `DayOfWeek`: MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY
- `CurriculumStatus`: COMPLETED, UPCOMING
- `AssignmentStatus`: COMPLETED, OVERDUE, IN_PROGRESS
- `ExerciseStatus`: ASSIGNED, SUBMITTED, GRADING, GRADED, RESUBMIT
- `TuitionStatus`: PAID, UNPAID, OVERDUE
- `AiMessageRole`: USER, ASSISTANT
- `ConversationType`: DIRECT, GROUP, CLASS
- `MessageStatus`: SENT, DELIVERED, READ
- `NotificationType`: SYSTEM, TUITION, STUDENT, TUTOR
- `NotificationAction`: VIEW, CONTACT, PAYMENT, UPDATE
- `LogType`: HTTP, RPC
- `CourseItemKind`: LAB, DEBUG
