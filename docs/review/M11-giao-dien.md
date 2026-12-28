# Rà soát M11: chữ, thành phần dùng chung và chuyển động

Chưa commit. Chồng lên phần M10 chưa commit. Quyết định thiết kế: ADR 0015.

## Đọc theo thứ tự này

1. `frontend/src/styles.scss`: token màu, chữ, thang cỡ, chuyển động; các class dùng chung `.controls`,
   `.seg`, `.how`, `.note`, `.bench`, `.verdict`; keyframe View Transitions. Đây là "hệ thống thiết kế"
   của dự án, đọc kỹ nhất.
2. `angular.json`, `package.json`: thêm Literata, bỏ Alegreya.
3. `app.config.ts`: `withViewTransitions()`.
4. `shared/motion/inject-typewriter.ts` và `.spec.ts`: hàm thuần `typewriterStep` + phần gắn hẹn giờ.
5. `features/home/home-page.*`: ô hỏi gõ chữ, hàng câu hỏi có vệt quét khi rê/tab.
6. `features/lesson/lesson-page.*`: tiêu đề hiện từng chữ, thanh tiến độ đọc, dải xám cho phần tương
   tác, mục chi tiết mở mượt, đoạn văn chữ Literata.
7. `stomach-wall.scss`, `urate-balance.scss`, `ldl-lifetime.scss`: chỉ xoá phần đã chuyển lên
   `styles.scss`. `fasting-timeline.scss`: ẩn chữ mốc 4 giờ ở mọi cỡ màn (đè chữ mốc 0).

## Cách nghĩ

- Tông màu giữ như cũ (xám xanh, xanh than, nhấn xanh kính). Bản đen trắng đã thử rồi bỏ: chỉ đổi token
  ở `:root` là quay lại được, đó cũng là lợi ích của việc gom màu vào token.
- Chuyển động đáp lại thao tác của người dùng (rê, bấm, đổi lựa chọn, cuộn), không có hiệu ứng tự chạy
  ngoài dòng gõ chữ ở ô hỏi, và dòng đó dừng ngay khi người dùng bấm vào.
- CSS làm được thì không dùng JavaScript: thanh tiến độ đọc là scroll timeline, mở mục chi tiết là
  `::details-content`.
- Lặp ở ba component thì chuyển lên toàn cục (nợ kỹ thuật ghi ở ADR 0014 đã trả).

## Thử khi chạy

- Trang chủ: xem ô hỏi tự gõ các câu; bấm vào ô thì dừng. Rê hoặc Tab qua danh sách câu hỏi.
- Mở một bài: tiêu đề hiện từng chữ, cuộn xem thanh mảnh trên cùng chạy. Mở/đóng các mục.
- Bấm qua lại giữa trang chủ và bài: chuyển mờ chéo (Chrome, Edge).
- Bật "Giảm chuyển động" trong hệ điều hành: mọi hiệu ứng tắt, ô hỏi hiện câu cố định.

## Đã kiểm tra ở đây

- 8 bài cũ chụp lại phần tương tác với token mới: hiển thị đúng với token mới.
- Desktop 1280 px và điện thoại 390 px (ô hỏi không rớt dấu "?" xuống dòng).
- Kiểm tra chung với M12 bên dưới.
