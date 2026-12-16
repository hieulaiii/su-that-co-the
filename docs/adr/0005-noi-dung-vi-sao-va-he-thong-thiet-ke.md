# ADR 0005: Nội dung theo câu hỏi "Vì sao…?", mô hình tương tác cấu hình bằng JSON, hệ thống thiết kế

- Trạng thái: Đã chấp nhận
- Ngày: 2026-12-16

## 1. Nội dung: mỗi bài là một câu hỏi đời thường

Người dùng tò mò bằng câu hỏi ("Vì sao đứng dậy nhanh bị choáng?") chứ không bằng tên bộ phận.
Vì vậy:

- Mỗi bài học = một câu hỏi `Vì sao…?`, slug dạng `vi-sao-bi-can-thi`, URL `/hoi/<slug>`.
- Hai trục phân loại:
  - **Hệ cơ quan** (`system`): Mắt, Tai, Tim mạch, Hô hấp, Tiêu hoá, Cơ–xương, Thần kinh, Da. Một câu thuộc đúng một hệ.
  - **Tình huống đời sống** (`contexts`): Màn hình, Ăn uống, Giấc ngủ, Vận động, Di chuyển, Thời tiết. Một câu có thể thuộc nhiều tình huống.
- Câu hỏi chưa có bài vẫn hiện trong danh mục với nhãn "Đang soạn" → người đọc thấy được lộ trình.
- M2 ánh xạ sang DB: `topic` = hệ cơ quan; thêm bảng `context` và `lesson_context` (nhiều–nhiều).

## 2. Mô hình tương tác: dữ liệu ở JSON, vật lý ở code

| Ở đâu | Thứ gì | Ví dụ |
|---|---|---|
| JSON bài học | Nhãn, khoảng giá trị, preset, câu trạng thái, ngưỡng | `"when": "focusShift < 0"` |
| `diagrams/<tên>.ts` | Công thức khoa học (thuần TypeScript, có test) | `computeEyeOptics()` |
| `diagram-registry.ts` | Nối tên sơ đồ ↔ component vẽ + hàm `derive` | `'eye-optics'` |
| `SliderModel` | Thanh trượt, công tắc, nút, số đọc — dùng chung mọi chủ đề | |

Biểu thức trong JSON (`when`, `expr`, `set`) được phân tích bằng `shared/expression` — bộ phân tích tự viết
(recursive descent), chỉ hỗ trợ số, biến trong scope, toán tử và `abs/round/min/max`. **Không dùng `eval`**:
JSON do người soạn nhập không thể chạy code tuỳ ý trong trình duyệt.

Thêm chủ đề mới (ví dụ huyết áp khi đứng dậy) = viết 1 file công thức + 1 component vẽ + đăng ký vào registry.

### Mô hình mắt rút gọn

Coi giác mạc + thủy tinh thể là một mặt khúc xạ (≈ 60 D), mắt chuẩn 24 mm, kính cách mắt 12 mm,
quang hình học gần trục. Kết quả ≈ 2,7 D mỗi mm trục nhãn cầu — cùng bậc với số liệu StatPearls
(~0,35 mm mỗi điốp). Hình phóng đại chiều dọc và độ loe sau kính để mắt người nhìn thấy được.
Trang luôn ghi rõ đây là mô hình minh hoạ, không dùng để tự đo mắt.

## 3. Hệ thống thiết kế: "atlas có bàn thí nghiệm"

- **Một điểm nhấn duy nhất**: bàn quang học tối có lưới mm (lưới là thước đo thật, 1 ô = 1 mm).
  Phần còn lại của trang tiết chế: giấy xám xanh nhạt, đường kẻ mảnh, không đổ bóng.
- **Màu có nghĩa**: hổ phách = tia sáng, đỏ san hô = võng mạc/ảnh nhoè, xanh lá = hội tụ đúng, xanh kính = thấu kính.
  Không dùng màu chỉ để trang trí.
- **Chữ**: Alegreya (serif nhân văn) cho câu hỏi và văn bản để đọc; Be Vietnam Pro (sans, thiết kế cho tiếng Việt)
  cho giao diện và số liệu. Font tự host qua `@fontsource` (không gọi Google Fonts).
- **Trang chủ = một câu hỏi**: tiêu đề "Vì sao ___?" chính là ô tìm kiếm; tìm không dấu; bộ lọc nằm trên URL
  (`?q=&he=&tinhhuong=`) nên chia sẻ link giữ nguyên kết quả.
- **Phản hồi ngay bằng hình ảnh**: ô "Biển chỉ đường ở xa" nhoè theo đúng độ rộng vệt sáng trên võng mạc.
- **Chất lượng nền**: điều hướng bằng bàn phím, `/` để tìm, nút "bỏ qua tới nội dung", `aria-live` cho câu trạng thái,
  tôn trọng `prefers-reduced-motion`, điện thoại có thanh điều khiển dính đáy.
