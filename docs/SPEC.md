# SPEC: Web giáo dục cơ thể người, giải thích bằng tương tác trực quan

> Dán file này vào gốc repo. Claude Code đọc rồi làm theo từng milestone. Luôn lập kế hoạch và chờ duyệt trước khi sửa nhiều file.

## 1. Mục tiêu

- Web tiếng Việt giúp người dùng hiểu cơ chế các bộ phận cơ thể và vấn đề thường gặp bằng mô hình tương tác (kéo thanh trượt, bật/tắt trạng thái) thay vì chỉ đọc chữ.
- Ví dụ chủ đề đầu tiên: **Mắt**. Kéo trục nhãn cầu dài ra để thấy võng mạc bị đẩy ra sau điểm hội tụ (cận thị). Tương tự cho viễn thị, loạn thị, vai trò giác mạc, thủy tinh thể.
- Mục tiêu thứ hai của chủ nhân dự án: **học fullstack** (Angular + Java Spring Boot + PostgreSQL) và tận dụng AI agent. Ưu tiên kiến trúc rõ ràng, có test, dễ giải thích hơn là làm nhiều tính năng.

## 1b. Định hướng nội dung: câu hỏi "Vì sao…?" (cập nhật 2026-12-16, xem docs/adr/0005)

- Mỗi bài học là **một câu hỏi đời thường** dạng "Vì sao…?" (ví dụ: Vì sao bị cận thị? Vì sao đứng dậy nhanh bị choáng? Vì sao bị nấc?), không giới hạn ở mắt.
- Phân loại theo hai trục: **hệ cơ quan** (Mắt, Tai, Tim mạch, Hô hấp, Tiêu hoá, Cơ–xương, Thần kinh, Da; mỗi câu thuộc một hệ) và **tình huống đời sống** (Màn hình, Ăn uống, Giấc ngủ, Vận động, Di chuyển, Thời tiết; mỗi câu có thể thuộc nhiều tình huống).
- Trang chủ: tiêu đề "Vì sao ___?" đồng thời là ô tìm kiếm (không dấu), lọc theo hai trục; câu hỏi chưa có bài hiện nhãn "Đang soạn".
- URL bài học: `/hoi/<slug>`. Dữ liệu M1: `frontend/public/content/` (catalog.json, lessons/*.json).
- Mô hình dữ liệu M2 bổ sung: `context` (id, slug, name) và `lesson_context` (lesson_id, context_id); `topic` đóng vai trò hệ cơ quan; `lesson_version` có `question` thay cho `title`.

## 2. Quy tắc nội dung y khoa (bắt buộc)

- Chỉ giải thích cơ chế và kiến thức phổ thông. **Không chẩn đoán, không khuyên điều trị, không kê thuốc.**
- Mỗi bài học phải có **ít nhất 1 nguồn** (bảng `source`) và dòng cảnh báo: "Nội dung mang tính giáo dục, không thay thế tư vấn của bác sĩ."
- Nội dung chỉ được xuất bản khi đã qua quy trình duyệt (mục 6). Nội dung do AI soạn nháp luôn ở trạng thái DRAFT.
- Không dùng bất kỳ code hay dữ liệu nào của công ty làm việc. Toàn bộ dữ liệu mẫu là dữ liệu giả.

## 3. Công nghệ

| Lớp | Lựa chọn |
|---|---|
| Frontend | Angular (bản ổn định mới nhất, standalone components, signals), SVG cho mô hình tương tác |
| Backend | Java 21, Spring Boot 3, Spring Web, Spring Data JPA, Spring Security (JWT), Validation |
| Database | PostgreSQL, migration bằng Flyway |
| Test | JUnit 5, Testcontainers (BE); Jest hoặc Karma (FE) |
| Tài liệu API | springdoc-openapi |
| Chạy local | docker-compose (postgres, backend, frontend) |
| Sau này | Redis cache, pgvector + Spring AI cho hỏi đáp (RAG), PWA |

Cấu trúc thư mục:

```
/frontend   (Angular)
/backend    (Spring Boot, package gốc: dev.<tên>.bodyatlas)
/docs       (SPEC.md, ADR, ghi chú)
docker-compose.yml
```

## 4. Giao diện (wireframe)

### 4.1 Trang chủ

```
+------------------------------------------------------+
| LOGO   Tìm kiếm [__________]        [Đăng nhập]      |
+------------------------------------------------------+
|  Khám phá cơ thể                                     |
|  +--------+ +--------+ +--------+ +--------+         |
|  |  Mắt   | |  Gan   | |  Thận  | |  Cơ    |  ...    |
|  | 5 bài  | | (sắp)  | | (sắp)  | | (sắp)  |         |
|  +--------+ +--------+ +--------+ +--------+         |
|  Tiếp tục học: [Cận thị: 60%]                        |
+------------------------------------------------------+
```

### 4.2 Trang bài học (trang quan trọng nhất)

```
+------------------------------------------------------+
| Mắt > Cận thị                    [Lưu] [Chia sẻ]     |
+------------------------------------------------------+
|  +------------------------------------------------+  |
|  |   MÔ HÌNH TƯƠNG TÁC (SVG)                      |  |
|  |   nhãn cầu, tia sáng, võng mạc, điểm hội tụ    |  |
|  |   Trục nhãn cầu  o-------|---------  24.0 mm  |  |
|  |   [Bình thường] [Dài hơn chút] [Dài nhiều]     |  |
|  |   Trạng thái: Hội tụ đúng trên võng mạc        |  |
|  +------------------------------------------------+  |
|  Giải thích (các mục, có thể gập/mở)                 |
|  - Điều gì đang xảy ra?                              |
|  - Vì sao?                                           |
|  - Ghi nhớ nhanh                                     |
|  Nguồn tham khảo: [1] [2]                            |
|  Cảnh báo: nội dung giáo dục, không thay bác sĩ      |
|  +------------------------------------------------+  |
|  | KIỂM TRA NHANH (3-5 câu)       [Nộp bài]       |  |
|  +------------------------------------------------+  |
|  [< Bài trước]                        [Bài sau >]    |
+------------------------------------------------------+
```

Trên điện thoại: mô hình tương tác ở trên, phần giải thích nằm dưới, thanh điều khiển dính đáy màn hình.

### 4.3 Khu quản trị nội dung (cho EDITOR / REVIEWER)

```
Danh sách bài: [Tiêu đề | Trạng thái | Người sửa | Cập nhật]
Soạn bài: form (tiêu đề, tóm tắt, các section, nguồn, quiz)
          + chỗ dán/nhập JSON cấu hình mô hình tương tác (có xem trước)
Nút: [Lưu nháp] [Gửi duyệt]  |  Reviewer: [Duyệt] [Từ chối + lý do]
```

## 5. Frontend: thiết kế để tái sử dụng

Không viết một component riêng cho từng bộ phận. Làm **vài component tổng quát nhận cấu hình**:

- `SliderModelComponent`: một hoặc nhiều thanh trượt điều khiển các tham số; hình vẽ SVG thay đổi theo tham số; có các "preset" (nút Bình thường / Dài hơn...) và "trạng thái" tính từ tham số (ví dụ hội tụ đúng / trước võng mạc).
- `ToggleModelComponent`: bật/tắt các lớp, trạng thái (ví dụ so sánh mắt thường và mắt loạn thị).
- `QuizComponent`: nhận danh sách câu hỏi, chấm điểm, hiện giải thích.
- `SectionAccordionComponent`, `SourceListComponent`, `DisclaimerComponent`.

Cấu hình mô hình tương tác lưu dưới dạng JSON trong DB (ví dụ):

```json
{
  "type": "slider-model",
  "title": "Trục nhãn cầu và điểm hội tụ",
  "parameters": [
    { "id": "axialLength", "label": "Trục nhãn cầu", "unit": "mm", "min": 20, "max": 30, "step": 0.1, "default": 24.0 }
  ],
  "presets": [
    { "label": "Bình thường", "values": { "axialLength": 24.0 } },
    { "label": "Dài hơn một chút", "values": { "axialLength": 25.5 } },
    { "label": "Dài nhiều", "values": { "axialLength": 28.0 } }
  ],
  "states": [
    { "when": "axialLength <= 24.5", "label": "Hội tụ đúng trên võng mạc: nhìn xa rõ nét" },
    { "when": "axialLength > 24.5", "label": "Hội tụ trước võng mạc: nhìn xa bị mờ" }
  ],
  "diagram": "eye-axial"
}
```

Lưu ý: ngưỡng và số liệu trong ví dụ chỉ để minh họa cấu trúc. Số liệu thật phải lấy từ nguồn đã kiểm chứng. `when` được đánh giá bằng bộ phân tích biểu thức an toàn do mình viết, **không dùng `eval`**.

## 6. Backend: phạm vi và tính năng

Đây là phần để học BE. Chọn các tính năng có nghiệp vụ thật thay vì chỉ CRUD.

### 6.1 Mô hình dữ liệu (PostgreSQL)

- `app_user` (id, email, password_hash, display_name, created_at)
- `user_role` (user_id, role): `USER`, `EDITOR`, `REVIEWER`, `ADMIN`
- `topic` (id, slug, name, description, display_order): bộ phận cơ thể (Mắt, Gan...)
- `lesson` (id, topic_id, slug, current_published_version_id)
- `lesson_version` (id, lesson_id, version_no, title, summary, body_json, interactive_config_json, status, created_by, reviewed_by, review_note, created_at): status: `DRAFT`, `IN_REVIEW`, `PUBLISHED`, `REJECTED`, `ARCHIVED`
- `source` (id, lesson_version_id, title, url, publisher)
- `quiz_question` (id, lesson_version_id, text, options_json, correct_index, explanation)
- `quiz_attempt` (id, user_id, lesson_version_id, score, total, answers_json, submitted_at)
- `lesson_progress` (user_id, lesson_id, status, last_viewed_at)
- `bookmark` (user_id, lesson_id, created_at)
- `audit_log` (id, actor_id, action, entity_type, entity_id, detail_json, created_at)

### 6.2 Tính năng BE (theo độ ưu tiên)

1. **Đọc nội dung công khai:** danh sách topic, danh sách bài theo topic, chi tiết bài (chỉ bản PUBLISHED). Phân trang, 404 và lỗi chuẩn hóa (`ProblemDetail`).
2. **Xác thực & phân quyền:** đăng ký, đăng nhập, JWT, phân quyền theo vai trò, mật khẩu băm bằng BCrypt.
3. **Quy trình soạn và duyệt nội dung (maker-checker):** EDITOR tạo/sửa bản DRAFT và gửi duyệt; REVIEWER duyệt hoặc từ chối kèm lý do; người soạn không được tự duyệt bài của mình. Bản đã PUBLISHED không sửa trực tiếp, mà tạo phiên bản mới. Mỗi bước ghi `audit_log`. Có kiểm tra: bài phải có ít nhất 1 nguồn mới được gửi duyệt.
4. **Tiến độ học và quiz:** nộp bài quiz, chấm điểm phía server (không tin điểm từ client), lưu lịch sử, thống kê điểm cao nhất, tiến độ theo topic.
5. **Bookmark và tìm kiếm:** tìm bài bằng PostgreSQL full-text search (xử lý tiếng Việt có dấu, cân nhắc extension `unaccent`).
6. **Chất lượng kỹ thuật:** optimistic locking cho việc sửa bài (`@Version`), index hợp lý, test tích hợp bằng Testcontainers, rate limit cho đăng nhập.
7. **Giai đoạn sau:** Redis cache cho bài đã xuất bản, hỏi đáp RAG chỉ dựa trên nội dung PUBLISHED (pgvector + Spring AI), xuất bản dạng trang tĩnh để tốt cho SEO.

### 6.3 API chính (gợi ý)

```
GET  /api/topics
GET  /api/topics/{slug}/lessons
GET  /api/lessons/{topicSlug}/{lessonSlug}
POST /api/auth/register | /api/auth/login
POST /api/lessons/{id}/quiz-attempts
GET  /api/me/progress
POST /api/me/bookmarks/{lessonId}   DELETE ...

# Khu quản trị (EDITOR/REVIEWER/ADMIN)
GET  /api/admin/lesson-versions?status=
POST /api/admin/lessons/{id}/versions
PUT  /api/admin/lesson-versions/{id}
POST /api/admin/lesson-versions/{id}/submit
POST /api/admin/lesson-versions/{id}/approve
POST /api/admin/lesson-versions/{id}/reject
```

## 7. Lộ trình milestone

Mỗi milestone phải chạy được, có test, và được commit riêng.

- **M0: Khởi tạo.** Repo, docker-compose (postgres), khung Angular + Spring Boot, Flyway, CI cơ bản. *Xong khi:* `docker compose up` chạy được cả 3 phần, có endpoint health.
- **M1: Bài học đầu tiên, chưa cần BE phức tạp.** `SliderModelComponent` + trang bài "Cận thị" đọc từ file JSON tĩnh. *Xong khi:* kéo thanh trượt thì hình và trạng thái đổi đúng, đẹp trên mobile.
- **M2: BE đọc nội dung.** Schema DB, seed dữ liệu giả, API đọc (6.2 mục 1), FE gọi API thay file tĩnh. *Xong khi:* có test tích hợp cho API đọc.
- **M3: Auth + quiz + tiến độ** (6.2 mục 2 và 4).
- **M4: Quy trình soạn/duyệt + audit log** (6.2 mục 3) và khu quản trị cơ bản.
- **M5: Tìm kiếm, bookmark, hoàn thiện chủ đề Mắt** (loạn thị, viễn thị, giác mạc, thủy tinh thể) với nguồn đã kiểm chứng.
- **M6+: Chủ đề thứ hai** để kiểm tra thiết kế có tái sử dụng được không; sau đó mới cân nhắc RAG, cache, PWA.

## 8. Quy tắc làm việc cho Claude Code (đưa vào CLAUDE.md)

```
# CLAUDE.md
- Đọc docs/SPEC.md trước khi làm. Làm đúng một milestone mỗi lần.
- Trước khi sửa nhiều file: đưa kế hoạch ngắn, chờ tôi duyệt.
- Mỗi thay đổi đi kèm test. Chạy test và build trước khi báo xong.
- Backend: Java 21, Spring Boot, package theo tính năng (topic, lesson, auth, quiz, review). Controller mỏng, logic ở service, DTO tách khỏi entity.
- Frontend: Angular standalone components + signals, component tổng quát nhận cấu hình, không hard-code nội dung bài vào code.
- Không dùng eval. Không commit secret. Dữ liệu mẫu phải là dữ liệu giả.
- Nội dung y khoa: không tự bịa số liệu. Chỗ nào chưa có nguồn thì ghi TODO(nguồn), không tự điền.
- Giải thích ngắn gọn quyết định thiết kế quan trọng vào docs/adr/ để tôi học.
```

## 9. Việc cần chủ dự án tự làm

- Tìm và kiểm chứng nguồn y khoa cho từng bài; cân nhắc nhờ người có chuyên môn xem lại trước khi xuất bản.
- Tự đọc và tự viết ít nhất một phần BE (ví dụ quy trình duyệt) thay vì để agent làm hết, để thật sự học được.
