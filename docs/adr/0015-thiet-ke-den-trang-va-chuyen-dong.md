# ADR 0015: Giữ tông màu cũ, một bộ thành phần dùng chung và chuyển động đáp lại thao tác

- Trạng thái: Đề xuất (M11, chờ rà soát)
- Ngày: 2026-12-28

## Bối cảnh

Giao diện M1–M10 dùng nền kem, màu teal và thẻ bo góc. Mỗi component tương tác tự định nghĩa lại nút
lựa chọn, ô ghi chú và khung kết luận (nợ kỹ thuật ghi ở ADR 0014). Yêu cầu: trông chuyên nghiệp, đơn
giản, tông đen trắng, chuyển động mượt và trẻ hơn ở những chỗ người dùng tương tác.

## Quyết định

1. **Tông màu giữ như M1–M10**: giấy xám xanh `#eef1ec`, mực xanh than `#17262e`, nhấn xanh kính
   (`--accent` `#1f6f8b`, `--accent-ink` `#165469`), bàn quang học xanh than cho sơ đồ. Bản đen trắng
   thuần đã thử và bỏ vì trông quá đơn điệu; chỉ đổi token ở `:root`, không phải sửa component. Trạng
   thái được chọn (nút lựa chọn, bộ lọc), vệt quét khi rê và thanh tiến độ đọc dùng màu nhấn.
2. **Hai họ chữ**: Be Vietnam Pro (giao diện, tiêu đề đậm 700, chữ khít âm) và Literata (đoạn văn bài
   học, có chân, dòng thoáng 1.75). Bỏ Alegreya. Cả hai tự host qua `@fontsource`, khai trong
   `angular.json`, không gọi Google Fonts.
3. **Thang cỡ chữ và token chuyển động** ở `:root`: `--step--1..--step-6`, `--ease-out`, `--ease-spring`,
   `--dur-1/2/3` (140/240/420 ms). Component dùng token, không tự đặt thời gian.
4. **Thành phần dùng chung chuyển lên `styles.scss`**: `.controls`, `.seg` (nút viên thuốc: viền đen khi
   rê, thu nhỏ khi bấm, nền đen khi chọn), `.how`, `.note`, `.bench`, `.verdicts`, `.verdict`. Ba
   component M8–M10 bỏ phần lặp (mỗi file nhẹ đi 1,6–1,9 kB). Đây là lựa chọn thay cho component
   `app-choice-group`: input radio/checkbox vẫn nằm trong template của từng sơ đồ nên test và truy cập
   bàn phím không đổi; đổi lại các class này là API toàn cục, đổi tên phải tìm trong toàn bộ dự án.
5. **Chuyển động đáp lại thao tác, không trang trí**:
   - Trang chủ: ô hỏi gõ lần lượt các câu hỏi đã có (`injectTypewriter`), dừng khi người dùng bấm vào ô
     hoặc đã gõ; hàng câu hỏi có vệt đen quét ngang khi rê hoặc tab tới (`clip-path`).
   - Trang bài: tiêu đề hiện từng chữ (mỗi chữ trễ 45 ms, có `aria-label` cả câu cho trình đọc màn hình);
     thanh tiến độ đọc dùng `animation-timeline: scroll()`, không JavaScript; mục chi tiết mở bằng
     `::details-content` + `interpolate-size`.
   - Đổi trang dùng View Transitions (`withViewTransitions()`).
   - Trong sơ đồ: dải, cột chuyển theo `--ease-spring` khi đổi lựa chọn.
   - Mọi hiệu ứng tắt khi `prefers-reduced-motion`; `injectTypewriter` trả câu đầu tiên khi `MOTION` tắt
     nên test không cần giả thời gian.
6. **Logic gõ chữ là hàm thuần** `typewriterStep(phrases, state)`; phần gắn `setTimeout` và dọn dẹp
   qua `DestroyRef` mỏng, test được từng bước.

## Hệ quả

- Ảnh tham chiếu dạng bảng điều khiển tối với tim 3D không áp nguyên: nội dung là bài đọc dài, nền
  sáng đọc dễ hơn; phần tối giữ cho sơ đồ.
- `::details-content`, `interpolate-size`, scroll timeline mới có ở Chromium; trình duyệt khác vẫn dùng
  được, chỉ không có chuyển động.
- Test trang bài kiểm `aria-label` của tiêu đề thay vì `textContent` (chữ đã tách thành từng span).
