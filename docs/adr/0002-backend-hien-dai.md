# ADR 0002: Cách tiếp cận backend hiện đại — Modular Monolith

- Trạng thái: Đã chấp nhận
- Ngày: 2026-12-14

## Bối cảnh

Chủ dự án là Angular dev, học backend qua dự án này. Cần một kiến trúc:
dễ hiểu, có ranh giới rõ, test được, và không "làm to" quá sớm (không microservices).

## Quyết định

### 1. Modular monolith, chia theo tính năng (không chia theo tầng)

Cách cũ (chia theo tầng) — mọi tính năng trộn lẫn trong cùng thư mục:

```
controller/  TopicController, LessonController, QuizController...
service/     TopicService, LessonService, QuizService...
repository/  ...
```

Cách mới (chia theo tính năng) — mỗi tính năng là một "module" tự chứa:

```
dev.laihieudev.bodyatlas
├── topic/                      ← module
│   ├── TopicApi.java           ← public: module khác được dùng
│   ├── TopicSummary.java       ← public DTO (record)
│   └── internal/               ← nội bộ: module khác KHÔNG được import
│       ├── TopicController.java
│       ├── TopicService.java
│       ├── TopicEntity.java
│       └── TopicRepository.java
├── lesson/
├── quiz/
└── review/
```

**Spring Modulith** biến quy tắc trên thành test (`ModularityTest`): nếu `quiz` import
`lesson.internal.LessonEntity` thì build đỏ. Tương tự cách Angular tách `features/` và chỉ export
qua public API — nhưng ở đây được máy kiểm tra.

Giao tiếp giữa module:
- Gọi đồng bộ qua API public (`TopicApi`) khi cần kết quả ngay.
- Phát **event** khi chỉ cần thông báo (`LessonPublished` → module khác tự xử lý: ghi audit log,
  xoá cache...). Giảm phụ thuộc chéo; sau này muốn tách service riêng thì dễ.

### 2. Java hiện đại

| Thay vì | Dùng | Vì sao |
|---|---|---|
| Class DTO với getter/setter, Lombok | `record` | Bất biến, ngắn, equals/hashCode sẵn |
| `if (x instanceof A) { A a = (A) x; ... }` | Pattern matching, `switch` trên `sealed interface` | Compiler bắt thiếu case (giống union type của TypeScript) |
| Thread pool, async phức tạp | Virtual threads (`spring.threads.virtual.enabled`) | Code đồng bộ dễ đọc mà vẫn chịu tải tốt |
| `null` mơ hồ | `@NullMarked` / `@Nullable` (JSpecify) | Giống `strictNullChecks` của TypeScript |

Ví dụ trạng thái bài học sẽ làm ở M4 (máy trạng thái, compiler kiểm tra đủ trường hợp):

```java
sealed interface ReviewDecision permits Approve, Reject {}
record Approve(UserId reviewer) implements ReviewDecision {}
record Reject(UserId reviewer, String reason) implements ReviewDecision {}

LessonVersion apply(ReviewDecision decision) {
    return switch (decision) {
        case Approve a -> publish(a.reviewer());
        case Reject r  -> reject(r.reviewer(), r.reason());
    };
}
```

### 3. Spring hiện đại

- Constructor injection, không `@Autowired` field (giống `inject()` thay vì field decorator).
- `RestClient` (không `RestTemplate`), `ProblemDetail` cho lỗi (RFC 9457).
- Lớp HTTP mỏng: controller chỉ map request ↔ record và gọi service.
- Logic nghiệp vụ đặt trong domain/service, test được bằng JUnit thuần không cần Spring.

### 4. Test như production

- Integration test với **PostgreSQL thật** (Testcontainers + `@ServiceConnection`), không dùng H2:
  full-text search, `unaccent`, JSONB chỉ có ở Postgres.
- `MockMvcTester` (AssertJ) cho test HTTP.
- Unit test `*Test` (surefire) tách khỏi integration test `*IT` (failsafe).

## Không chọn (lúc này)

- **Hexagonal/Clean Architecture đầy đủ** (port/adapter cho mọi thứ): quá nhiều lớp so với quy mô;
  modular monolith + `internal` đã cho ranh giới đủ rõ. Có thể áp dụng cục bộ cho module `review`.
- **Microservices**: một người làm, một DB, gói hosting miễn phí → chỉ thêm độ phức tạp.
- **WebFlux/reactive**: virtual threads cho cùng lợi ích với code đồng bộ dễ học hơn.
- **Lombok**: record và IDE đã đủ; bớt "phép thuật" khi học.

## Lộ trình học gợi ý

1. M2: tự viết module `topic` (entity → repository → service → controller → IT). Đọc log SQL.
2. M3: Spring Security + JWT — hiểu filter chain.
3. M4: tự viết quy trình duyệt (sealed interface + event + audit log) — phần "nghiệp vụ thật".
