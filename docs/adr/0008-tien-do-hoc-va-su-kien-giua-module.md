# ADR 0008: Module `learning`, giao tiếp giữa module bằng sự kiện, và mô hình tương tác "route-stepper"

- Trạng thái: Đề xuất (chờ chủ dự án rà soát)
- Ngày: 2026-12-22

## Bối cảnh

M4 có hai việc chạy song song:

1. **Lưu tiến độ học**: người đã đăng nhập thì ghi lại bài đã đọc và điểm quiz.
2. **Cụm nội dung "Năng lượng & trao đổi chất"**: bài đầu tiên (đường đi của chất béo) cần một kiểu mô hình tương tác
   mới. Kiểu thanh trượt của bài mắt không diễn tả được một hành trình nhiều chặng.

Bài toán thiết kế chính: quiz được chấm ở module `content`, nhưng kết quả phải được lưu ở module khác.

## Quyết định

### 1. Module mới `learning`, tách khỏi `content`

Tiến độ học thay đổi vì lý do khác nội dung. Ví dụ: thêm chuỗi ngày học liên tục, huy hiệu, thống kê.
Hai thứ không có chung lý do thay đổi thì đặt ở hai module (cùng nguyên tắc ADR 0006).

### 2. `content` phát sự kiện `QuizGraded`, `learning` nghe

```
identity  ←──  content  ←──  learning
(ai gọi?)     (chấm quiz,     (nghe QuizGraded,
               phát sự kiện)   tra bài qua LessonDirectory)
```

- Nếu `content` gọi thẳng `learning.record(...)` thì `content → learning`. Nhưng `learning` cũng cần `content`
  (để tra slug → id) nên sẽ thành vòng phụ thuộc. Sự kiện đảo chiều mũi tên: `content` chỉ thông báo việc đã xảy ra.
- Dùng cơ chế chuẩn của Spring: `ApplicationEventPublisher` + `@TransactionalEventListener` (AFTER_COMMIT)
  + `@Transactional(REQUIRES_NEW)`. Spring Modulith gói đúng bộ này thành `@ApplicationModuleListener`
  (kèm chạy bất đồng bộ). Viết tay để thấy rõ từng mảnh. Có thể đổi sang annotation đó khi hiểu rồi.
- Bên nghe bắt mọi lỗi và ghi log. Lưu tiến độ thất bại không được làm hỏng kết quả chấm mà người dùng đang chờ.
  **Đánh đổi:** có thể mất một bản ghi lịch sử. Khi cần không mất sự kiện nào, thêm Event Publication Registry
  của Spring Modulith: sự kiện được lưu vào DB và thử lại nếu bên nghe lỗi.

### 3. API công khai của `content` chỉ có hai thứ ở package gốc

- `QuizGraded` (record sự kiện).
- `LessonDirectory` (interface chỉ đọc: slug → id, tên bài). Cài đặt nằm ở `content.query`, là package nội bộ.

`learning` không viết SQL vào bảng `lesson`. Khoá ngoại ở DB vẫn trỏ sang `lesson` và `app_user` để giữ toàn vẹn dữ liệu:
ranh giới module nằm ở **code**, còn DB vẫn dùng chung (modular monolith). `ModularityTest` kiểm tra ranh giới đó.

### 4. Ghi tiến độ bằng SQL upsert

- `INSERT ... ON CONFLICT DO UPDATE` là thao tác nguyên tử: hai tab cùng mở một bài không tạo ra hai dòng.
- `PUT /api/me/progress/{slug}` là idempotent: gọi lặp lại cho cùng kết quả. Frontend gọi mỗi lần mở bài.
- Làm quiz thì tự động tính là đã đọc, nên không cần gọi PUT riêng.
- `quiz_attempt` chỉ thêm, không sửa, và lưu kèm phiên bản bài. Điểm tốt nhất xếp theo **tỉ lệ** đúng,
  vì các phiên bản có thể khác số câu.

### 5. Mô hình tương tác thứ hai: `route-stepper`

- `InteractiveConfig` thành union phân biệt theo `type`: `SliderModelConfig | RouteStepperConfig`.
  Trang bài học dùng `@switch` theo `type`, và trong mỗi nhánh TypeScript biết chính xác kiểu cấu hình.
- Tách **dữ liệu bản đồ** (`digestion-map.ts`: trạm, đoạn nối) khỏi **component vẽ** (`RouteMap`, dùng cho mọi bản đồ)
  và khỏi **câu chuyện** (các chặng nằm trong JSON của bài học ở DB). Bài sau cần bản đồ khác chỉ thêm một file dữ liệu.
- Bài phân loại có hai cách thao tác ngang hàng: kéo thả, và chạm chọn rồi chạm ngăn.
  Kéo thả HTML5 không chạy trên màn hình cảm ứng và không dùng được bằng bàn phím.
- Backend không phải sửa: `interactive_config_json` được lưu dạng jsonb và trả nguyên văn (ADR 0006).

### 6. Mô hình thứ ba: `state-panel` (bài 2)

- Cùng cách làm như `route-stepper`: thêm một nhánh vào union `InteractiveConfig` và một `@case` ở trang bài học.
- Dữ liệu chỉ có **hướng** (hormone tăng/giảm) và **mức** (nguồn chính/có dùng), không có tỉ lệ phần trăm, vì tỉ lệ thật khác nhau
  theo từng người và mức tập luyện. Ghi số cụ thể sẽ là bịa số liệu y khoa.
- Điểm nhấn của giao diện là **so sánh với trạng thái trước** (thẻ nào mới, thẻ nào đổi mức). Logic so sánh là hàm thuần
  trong `body-state.ts`, có unit test riêng.

### 7. Mô hình thứ tư: `rhythm-chart` (bài "Vì sao cơn đói đến đúng giờ?")

- Đường ghrelin là **hình dạng minh hoạ** sinh ra từ giờ ăn theo mô tả định tính của nghiên cứu (tăng trước bữa quen,
  giảm trong khoảng một giờ sau ăn, nhích lên khi nhịn lâu). Hằng số trong `hunger-curve.ts` chỉ quyết định độ cong.
  Vì vậy biểu đồ không có trục số, và chú thích bắt buộc (`caption`) nói rõ điều đó.

## Hệ quả

- Migration V5 (nội dung bài) và V6 (bảng của learning).
- `ContentApiIT` đổi số liệu vì có thêm một bài đã xuất bản. Test gắn chặt vào dữ liệu mẫu là đánh đổi đã chấp nhận
  từ M2; khi khu soạn bài (M5) xong, dữ liệu test nên tách khỏi dữ liệu thật.
- Phát sự kiện chỉ xảy ra khi đã đăng nhập, nên khách không tốn thêm truy vấn nào.
