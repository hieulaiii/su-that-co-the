# Hướng dẫn rà soát M2: API nội dung

> Mục đích: hiểu **vì sao** code được tổ chức như vậy, không chỉ "nó chạy". Đọc theo thứ tự bên dưới,
> mỗi bước có câu hỏi tự kiểm tra. Chưa commit — bạn đọc xong, chạy thử, sửa nếu muốn, rồi mới commit.

## 1. Bức tranh tổng thể

```
Trình duyệt (Angular)
   │  GET /api/questions/vi-sao-bi-can-thi
   ▼
nginx (docker) / Cloudflare → Render
   │
   ▼
┌──────────────────────── module content ────────────────────────┐
│ web/ContentController        ← nhận HTTP, validate tham số       │
│      │                         (sai → 400 ProblemDetail tự động) │
│      ▼                                                           │
│ query/ContentQueries         ← SQL viết tay qua JdbcClient       │
│      │   (không tìm thấy → ném LessonNotFoundException)          │
│      ▼                                                           │
│ web/ContentExceptionHandler  ← exception → 404 ProblemDetail     │
│                                                                  │
│ quiz/QuizService → quiz/QuizGrader (logic thuần, không Spring)   │
└──────────────────────────────────────────────────────────────────┘
   │
   ▼
PostgreSQL: topic, life_context, lesson, lesson_context, lesson_version, source, quiz_question
```

Ba lớp, mỗi lớp **một trách nhiệm**:

| Lớp | Biết về HTTP? | Biết về SQL? | Có quy tắc nghiệp vụ? |
|---|---|---|---|
| `web` | Có | Không | Không |
| `query` | Không | Có | Không (chỉ đọc) |
| `quiz/QuizGrader` | Không | Không | **Có** |

Nếu một ngày bạn thấy `@GetMapping` cạnh câu SQL, hoặc `HttpStatus` trong `QuizGrader` → có gì đó sai chỗ.

## 2. Thứ tự đọc

### Bước 1 — Database: `backend/src/main/resources/db/migration/V2__content_schema.sql`

Đọc kỹ phần chú thích đầu file. Ý quan trọng nhất: **`lesson` là câu hỏi, `lesson_version` là câu trả lời**.
Sửa một bài đã xuất bản = tạo phiên bản mới, không ghi đè (SPEC 6.2 mục 3).

Tự hỏi:
- Vì sao `lesson.current_published_version_id` được thêm FK **sau** khi tạo `lesson_version`?
- `CHECK (correct_index < jsonb_array_length(options_json))` chặn được lỗi gì mà Java có thể bỏ sót?
- Vì sao có index `lesson_context_context_idx` mà không cần index cho `lesson_id`?

### Bước 2 — Dữ liệu: `V3__seed_content.sql`

Sinh tự động từ JSON của M1 (8 hệ, 6 tình huống, 12 câu hỏi, bài cận thị v1). Để ý cách dùng
`$json$ ... $json$::jsonb` (dollar-quoting) để nhét JSON mà không phải escape dấu nháy.

**Lỗi thật đã gặp ở bước này** (lần chạy `mvn verify` đầu tiên, 17/17 integration test đỏ):
Flyway coi chuỗi đô-la + ngoặc nhọn là *placeholder* (biến thay thế) ở mọi chỗ trong file, kể cả trong JSON
và chú thích. Thẻ dollar-quote viết sát dấu ngoặc nhọn mở của JSON vô tình tạo ra đúng chuỗi đó. Khi chạy thử
bằng psql thì không lỗi (psql không có placeholder) → bài học: **kiểm thử bằng đúng công cụ chạy thật**.
Đã sửa (xuống dòng sau thẻ) và thêm `MigrationFilesTest` để lỗi này không lặp lại.
Cách đọc log: tìm dòng `Caused by:` **cuối cùng** — đó thường là nguyên nhân gốc, các dòng trên chỉ là hệ quả.

Thử: `docker compose up -d postgres`, chạy backend một lần, rồi
`docker compose exec postgres psql -U bodyatlas -c "select slug, question, current_published_version_id from lesson;"`

### Bước 3 — Hợp đồng dữ liệu: các `record` trong `content/query/`

`CatalogView`, `QuestionSummary`, `LessonView`, `QuizQuestionView`... Đây là **hình dạng JSON** API trả ra.
So với `frontend/src/app/core/content/content.models.ts` — hai bên phải khớp.

Tự hỏi:
- `QuizQuestionView` cố ý thiếu trường gì? Vì sao?
- `@JsonRawValue` trên `sections` tiết kiệm được bước nào?
- Vì sao `QuestionStatus` (published/planned) khác với `lesson_version.status` (DRAFT, IN_REVIEW...)?

### Bước 4 — Truy vấn: `content/query/ContentQueries.java`

Trái tim của M2. Đọc chú thích lớp trước, rồi từng hàm.

Tự hỏi:
- `CAST(:system AS text) IS NULL OR t.slug = :system` — bỏ `CAST` thì lỗi gì? (gợi ý: thử trong psql)
- Vì sao `publishedLesson` dùng 3 câu SQL thay vì 1 câu JOIN?
- `@Transactional(readOnly = true)` mang lại gì ở đây? Ở mức cô lập READ COMMITTED mặc định, 3 câu SQL
  có chắc thấy cùng một "ảnh chụp" dữ liệu không? (đáp án: không — đủ dùng ở đây vì sao?)
- Tìm chỗ nào có thể bị SQL injection. (Không có — vì sao?)

### Bước 5 — Logic nghiệp vụ: `content/quiz/QuizGrader.java` + `QuizGraderTest.java`

Đọc **test trước**, code sau. Test là đặc tả: đọc tên test là biết quy tắc.

Tự hỏi:
- Vì sao `QuizGrader` là `final class` với hàm `static`, không phải `@Service`?
- Vì sao kiểm tra `versionId`? Kịch bản nào xảy ra nếu bỏ?

### Bước 6 — HTTP: `content/web/ContentController.java` + `ContentExceptionHandler.java`

Tự hỏi:
- Controller có bao nhiêu dòng logic? (Mục tiêu: gần như không có.)
- `@Max(100)` trên `size`: ai kiểm tra, trả lỗi dạng gì? (Spring method validation → 400 ProblemDetail.)
- Vì sao `LessonNotFoundException` không kế thừa `ResponseStatusException`?
- `Cache-Control: max-age=300`: lợi gì với server gói Free? Hại gì khi vừa xuất bản bài mới?

### Bước 7 — Test tích hợp: `content/web/ContentApiIT.java`

Chạy với PostgreSQL thật + dữ liệu V3. Mỗi `@Nested` là một endpoint.

Tự hỏi: test nào sẽ đỏ nếu ai đó vô tình thêm `correctIndex` vào `QuizQuestionView`?

### Bước 8 — Frontend: `core/content/inject-content.ts`, `features/lesson/quiz.ts`

- `injectCatalog` ghép 2 API chạy song song.
- `injectQuizCheck` dùng `HttpClient.post` (thao tác ghi) thay vì `httpResource` (đọc).
- **Bẫy đã gặp khi viết M2**: resource ở trạng thái lỗi thì `.value()` **ném exception**. Luôn hỏi
  `hasValue()` trước (xem `current` trong `lesson-page.ts`). Test `báo chưa có bài khi API trả 404` bắt được lỗi này.

## 3. Chạy thử

```bash
# Backend: test (cần Docker Desktop đang chạy)
cd backend
mvn spotless:apply      # format code theo chuẩn (lần đầu)
mvn verify              # unit test + integration test

# Chạy app + gọi thử API
mvn spring-boot:test-run
curl -s localhost:8080/api/catalog | jq
curl -s 'localhost:8080/api/questions?system=mat' | jq
curl -s localhost:8080/api/questions/vi-sao-bi-can-thi | jq '.quiz'
curl -s localhost:8080/api/questions/vi-sao-bi-nac | jq          # 404 ProblemDetail
curl -s 'localhost:8080/api/questions?size=500' | jq            # 400 ProblemDetail

# Frontend
cd ../frontend && npm ci && npm start                            # gọi API qua proxy
```

Thử nộp quiz bằng curl (lấy `versionId` và `id` từ lệnh `.quiz` ở trên):

```bash
curl -s -X POST localhost:8080/api/questions/vi-sao-bi-can-thi/quiz/check \
  -H 'Content-Type: application/json' \
  -d '{"versionId":1,"answers":[{"questionId":1,"optionIndex":1}]}' | jq
```

## 4. Danh sách soát khi review (dùng lại cho mọi PR backend)

- [ ] Controller không chứa SQL hay quy tắc nghiệp vụ.
- [ ] Không trả entity/bảng ra API; chỉ trả record DTO.
- [ ] Mọi tham số SQL là named parameter, không ghép chuỗi từ input.
- [ ] Không có vòng lặp gọi DB cho từng phần tử (N+1).
- [ ] Dữ liệu nhạy cảm (đáp án quiz, sau này là mật khẩu) không lọt ra API.
- [ ] Lỗi trả ProblemDetail có `type` ổn định.
- [ ] Ràng buộc quan trọng có ở **cả** DB (CHECK/FK) lẫn Java (validation).
- [ ] Có test cho đường thành công và đường lỗi.

## 5. Bài tập tự làm (nên làm trước M3)

1. **Dễ** — Thêm test: `GET /api/questions?context=khong-ton-tai` nên trả gì? Danh sách rỗng hay 404?
   Quyết định, viết test, sửa code nếu cần.
2. **Vừa** — Thêm trường `sourceCount` vào `QuestionSummary` (số nguồn của bài đã xuất bản).
   Viết bằng subquery hay JOIN + GROUP BY? Chạy `EXPLAIN ANALYZE` so sánh.
3. **Vừa** — Thêm `ETag` cho `GET /api/questions/{slug}` (gợi ý: dùng `versionId`), trả 304 khi không đổi.
4. **Khó** — Tìm kiếm không dấu phía server: `GET /api/questions?q=can thi`. Cần extension `unaccent`
   (migration V4) và quyết định có tạo index không. Đây là việc của M5 — làm thử để hiểu trước.

## 6. Câu hỏi mở cần bạn quyết

**Trang chủ phụ thuộc backend.** M1 đọc file tĩnh nên mở là có ngay; M2 gọi API nên khi Render Free đang ngủ,
người đọc chờ ~1 phút. Các hướng:

| Hướng | Ưu | Nhược |
|---|---|---|
| Giữ nguyên, hiện trạng thái "đang đánh thức" | Đơn giản, đúng kiến trúc | Trải nghiệm lần đầu chậm |
| Build-time: CI gọi API xuất ra JSON tĩnh kèm frontend, API chỉ dùng cho quiz/tài khoản | Nhanh, tốt cho SEO (SPEC 6.2 mục 7) | Phải build lại FE mỗi khi xuất bản bài |
| Nâng gói Render | Không ngủ | Tốn phí |

Gợi ý: giữ nguyên ở M2–M4 (để học đủ luồng API), cân nhắc hướng 2 khi làm SEO.
