# CLAUDE.md

- Đọc docs/SPEC.md (và docs/CICD.md cho M0.5) trước khi làm. Làm đúng một milestone mỗi lần.
- Trước khi sửa nhiều file: đưa kế hoạch ngắn, chờ tôi duyệt.
- Mỗi thay đổi đi kèm test. Chạy test và build trước khi báo xong.
- Không dùng eval. Không commit secret. Dữ liệu mẫu phải là dữ liệu giả.
- Nội dung y khoa: không tự bịa số liệu. Chỗ nào chưa có nguồn thì ghi TODO(nguồn), không tự điền.
- Nguồn mỗi bài: khoảng 5 nguồn chính, chọn nguồn lớn nhất (cơ quan y tế, sách giáo khoa, hướng dẫn của
  hội chuyên ngành, tạp chí lớn). Nghiên cứu phụ không đưa vào danh sách link, ghi tên tác giả và năm
  ngay trong câu (ví dụ "Webber 1994") để vẫn tra lại được.
- Giọng nội dung: trình bày sự thật và các hiểu nhầm phổ biến về cơ thể, không nhắc tới, đánh giá hay
  tranh luận với quan điểm cá nhân của người đặt yêu cầu (repo công khai). Không viết kiểu "nhận định
  này đúng", "cách hiểu này đúng một nửa". Áp dụng cho cả bài học, ADR và tài liệu rà soát.
- Giải thích ngắn gọn quyết định thiết kế quan trọng vào docs/adr/ để tôi học.

## Backend (Java 21, Spring Boot 4.2) — xem docs/adr/0002

- Package gốc `dev.laihieudev.bodyatlas`. Module chia theo lý do thay đổi (ADR 0006): `content` (nội dung + soạn/duyệt), `identity` (M3), `learning` (M3, quiz attempt/tiến độ), `shared` (kiểu dùng chung).
  - Đường đọc công khai: `JdbcClient` + SQL viết tay trả record DTO. Đường ghi (M4): JPA.
  - API public của module: class ở package gốc của module. Phần nội bộ đặt trong `<module>.internal`.
  - `ModularityTest` (Spring Modulith) phải luôn xanh. Module nói chuyện với nhau qua API public hoặc event.
- Controller mỏng, logic ở service, DTO là `record`, tách khỏi entity. Không trả entity ra API.
- Constructor injection (không `@Autowired` field). `@Transactional` đặt ở service.
- Lỗi trả về `ProblemDetail`. Validation bằng Bean Validation trên record request.
- Schema chỉ đổi qua Flyway migration mới; không sửa migration cũ.
- Test: unit test `*Test` (không Spring nếu được), integration test `*IT` dùng `TestcontainersConfiguration`.
- Null-safety: package có `@NullMarked`, chỗ nullable ghi `@Nullable` (JSpecify).

## Frontend (Angular 22) — xem frontend/CLAUDE.md và docs/adr/0003

- Hook style `injectXxx()`, signals, `httpResource`, zoneless, OnPush mặc định, Signal Forms.
- Component tổng quát nhận cấu hình, không hard-code nội dung bài vào code.
