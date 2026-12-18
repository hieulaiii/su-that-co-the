# ADR 0006: Module `content`, read model bằng SQL, hợp đồng API và chấm quiz phía server

- Trạng thái: Đề xuất (chờ chủ dự án rà soát)
- Ngày: 2026-12-17

## Bối cảnh

M2: nội dung chuyển từ file JSON tĩnh vào PostgreSQL, frontend gọi API. Cần quyết định cách chia module,
công nghệ truy cập dữ liệu cho đường đọc, hình dạng API và cách xử lý quiz.

## Quyết định

### 1. Một module `content` thay vì hai module `topic` + `lesson`

SPEC gợi ý package `topic`, `lesson`. Nhưng hệ cơ quan, câu hỏi, phiên bản, nguồn, quiz được **soạn và duyệt cùng nhau**
và luôn thay đổi vì cùng một lý do (nội dung). Tách thành hai module sẽ buộc chúng gọi chéo nhau liên tục
và JOIN qua ranh giới module. Ranh giới module nên đặt theo **lý do thay đổi**:

| Module (dự kiến) | Lý do thay đổi |
|---|---|
| `content` (M2, M4) | Nội dung và quy trình soạn/duyệt |
| `identity` (M3) | Tài khoản, đăng nhập, vai trò |
| `learning` (M3) | Lượt làm quiz, tiến độ, bookmark của từng người |

### 2. Đường đọc dùng `JdbcClient` + SQL viết tay, chưa dùng JPA

- API công khai chỉ đọc: không cần entity được quản lý, dirty checking, lazy loading.
- Danh sách câu hỏi cần JOIN 4 bảng + `array_agg` → SQL ngắn, rõ, kiểm soát được hiệu năng (không N+1).
- Trả thẳng `record` DTO → không bao giờ lỡ lộ entity ra API.
- Đường ghi ở M4 (soạn/duyệt, `@Version`) sẽ dùng JPA. Tách đọc/ghi = CQRS ở mức nhẹ, cùng một database.

Phương án không chọn: JPA entity + DTO projection (nhiều code mapping hơn cho đường chỉ đọc);
jOOQ (an toàn kiểu tốt nhưng thêm công cụ sinh code, chưa cần ở quy mô này).

### 3. jsonb cho phần cấu trúc linh hoạt, cột thường cho phần cần truy vấn

- `body_json` (các mục giải thích) và `interactive_config_json` là jsonb: backend không diễn giải,
  chỉ chuyển nguyên văn bằng `@JsonRawValue` (không tốn parse/serialize lại).
- Nguồn tham khảo và quiz là **bảng riêng**: cần ràng buộc (URL hợp lệ, `correct_index` trong khoảng),
  cần đếm (bài phải có ≥ 1 nguồn mới được gửi duyệt ở M4), và đáp án quiz phải giấu khỏi API đọc.

### 4. Hợp đồng API

```
GET  /api/catalog                                  hệ cơ quan (kèm số câu hỏi) + tình huống
GET  /api/questions?system=&context=&page=&size=   PageResponse<QuestionSummary>
GET  /api/questions/{slug}                         LessonView (phiên bản đang xuất bản) | 404
POST /api/questions/{slug}/quiz/check              QuizResult | 400 | 404
```

- Phân trang bằng `PageResponse` tự định nghĩa (không lộ `Page<T>` của Spring Data).
- Lỗi theo RFC 9457 (`application/problem+json`) với `type` ổn định (`/problems/lesson-not-found`) để frontend phân biệt.
- `Cache-Control: public, max-age=300` cho nội dung công khai.

### 5. Chấm quiz phía server ngay từ M2

API đọc **không** trả `correctIndex`/`explanation`. Người đọc nộp bài → server chấm và trả đáp án.
Bài nộp kèm `versionId`; nếu bài vừa được xuất bản phiên bản mới, server trả 400 thay vì chấm sai.
M3 chỉ cần thêm bước lưu `quiz_attempt` khi đã đăng nhập.

## Hệ quả

- Trang chủ giờ phụ thuộc backend: trên Render Free, lần đầu sau khi server ngủ phải chờ ~1 phút.
  Cần quyết định có giữ hay không (xem câu hỏi mở trong `docs/review/M2-api-noi-dung.md`).
- Nội dung ban đầu nằm trong migration `V3__seed_content.sql`. Từ M4, nội dung mới đi qua khu quản trị.
