# ADR 0011: Bài nhịn ăn — độ mạnh bằng chứng là dữ liệu, một giờ dùng chung, mô hình trạng thái trong ngày

- Trạng thái: Đề xuất (M7, chờ rà soát)
- Ngày: 2026-12-25

## Bối cảnh

Bài "Nhịn ăn thật sự làm gì trong cơ thể?" phải làm ba việc cùng lúc:

1. Cho thấy cơ thể thay đổi theo giờ nhịn (0 đến 72 giờ): insulin, glycogen gan, tân tạo đường, mỡ,
   ketone, hormone tăng trưởng.
2. Tách điều đã đo được ở người khỏi điều mới thấy ở động vật hoặc chưa có bằng chứng (autophagy,
   tế bào gốc, trẻ hoá, tuổi thọ), vì đây là chủ đề dễ bị nói quá.
3. So sánh một ngày ăn 1, 2, 3 bữa và 3 bữa kèm ăn vặt (hoa quả, trà sữa, bánh kẹo).

## Quyết định

1. **Độ mạnh bằng chứng là một trường dữ liệu**, không phải chữ trong đoạn văn:
   `EvidenceLevel = 'human-trial' | 'human-observational' | 'animal' | 'cell' | 'none'`. Mỗi điều đã biết
   (`FastingFact`) có `title` (ý chính một dòng), `text`, `level` và khoảng giờ `from`-`to`. Component tự
   đổi nhãn ra tiếng Việt và số vạch (4 → 0). Lợi ích: biên tập viên phải chọn một mức khi viết thẻ;
   sau này có thể lọc hay thống kê theo mức. Thẻ có khoảng 0 tới hết dải là "điều chung" (tuổi thọ,
   giảm mỡ lâu dài): luôn hiện rõ, viền đứt, không đếm vào "thay đổi đang diễn ra".
2. **Một giờ dùng chung qua `model()`**. `FastingExplorer` giữ `hour = signal(16)`;
   `FastingTimeline` nhận bằng `[(hour)]` (hai chiều: con trượt và nút mốc ghi vào), `FastingFacts`
   nhận một chiều `[hour]` để làm sáng thẻ đúng khoảng giờ. Không cần service hay store: trạng thái chỉ
   sống trong một bài, cha giữ là đủ.
3. **Đường trên dòng thời gian là các điểm mốc trong cấu hình** (`knots`, mức tương đối 0..1), code chỉ
   nội suy tuyến tính (`valueAt`). Mốc lấy từ số đo có nguồn (Landau 1996, Webber 1994, GH sau 24 giờ);
   phần giữa mốc là minh hoạ và chú thích nói rõ. Như ADR 0010: số y khoa nằm ở nội dung, không ở code.
4. **Thanh tỉ lệ thay cho thanh mức tương đối** (`FastingSplit`): "Cơ thể đang đốt: đường / mỡ" và
   "Đường trong máu đến từ: kho glycogen / gan tự làm". Chỉ dùng cho hai chuỗi có nghĩa tỉ lệ thật
   (phần năng lượng từ mỡ theo thương số hô hấp, phần tân tạo đường theo Landau), làm tròn 5%. Thanh nguồn
   đường có `from: 4` và `beforeText`: trong giờ hấp thu đường đến từ bữa ăn, vẽ "kho 90%" sẽ sai.
   Các chuỗi còn lại (insulin, ketone, GH…) chỉ là mức tương đối nên hiện bằng chữ: thấp / vừa / cao /
   rất cao, không hiện phần trăm giả.
   *Đã thử và bỏ:* thẻ hai mặt "Video nói gì / Bằng chứng nói gì". Bài nên dạy điều đã biết, không xoay
   quanh một nguồn tham khảo; mặt "lời kể" làm người đọc phải đọc gấp đôi.
5. **Mô hình trạng thái trong ngày** (`fasting-model.ts`, hàm thuần): mỗi lần ăn đẩy cơ thể vào
   "đang hấp thu" trong `mealHours` (bữa chính, 4 giờ theo sách sinh lý) hoặc `snackHours` (ăn vặt,
   2 giờ minh hoạ), sau đó "sau hấp thu", và quá `deepAfter` (12 giờ) không ăn là "nhịn sâu". Ngày quấn
   vòng 24 giờ (bữa tối hôm trước ảnh hưởng sáng hôm sau). Số liệu bốn ô (số lần ăn, giờ hấp thu, khoảng
   nhịn dài nhất, giờ nhịn sâu) tính từ cùng mô hình, nên dải màu và con số không thể lệch nhau.

## Hệ quả

- Union `InteractiveConfig` có loại thứ bảy (`fasting-explorer`); backend không đổi.
- Đã gặp trùng tên interface `MealSchedule` (bài cơn đói đã có). TypeScript **gộp** hai interface cùng
  tên thay vì báo lỗi, nên lỗi chỉ hiện ra ở dữ liệu test. Kiểu mới đổi tên `DaySchedule`.
- Đường insulin trong ngày là hình minh hoạ (đỉnh gamma), không phải số đo; chú thích hình ghi rõ.
