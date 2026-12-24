# ADR 0010: Thang đường huyết, ngưỡng lấy từ nội dung

- Trạng thái: Đề xuất (M6, chờ rà soát)
- Ngày: 2026-12-24

## Bối cảnh

Bài "Vì sao đường trong máu cao lại nguy hiểm?" cần cho người đọc thấy bốn hệ luỵ xảy ra ở những mức
đường huyết khác nhau và trong những khoảng thời gian khác nhau: mất nước (vượt ngưỡng thận), đường dính
protein (kéo dài nhiều tháng), đói giữa kho đầy (thiếu insulin), não thiếu nhiên liệu (hạ đường huyết).

## Quyết định

1. **Một thanh trượt, bốn nơi phản ứng** (`glucose-gauge`): não, thận, tế bào cơ và mỡ, hồng cầu nằm
   quanh một mạch máu. Ba điều khiển độc lập: mức đường, thời gian (vài giờ / nhiều tháng), insulin
   (đủ / thiếu), cộng các tình huống mẫu đặt cả ba cùng lúc. Tự kéo thanh trượt thì bỏ chọn tình huống.
   Thời gian và insulin là trục riêng vì chúng quyết định hệ luỵ khác với con số đường huyết: cùng
   12 mmol/L, vài giờ không đổi HbA1c còn nhiều tháng thì có; cùng 18 mmol/L, có insulin thì không sinh
   ketone, thiếu insulin thì có.
2. **Ngưỡng là dữ liệu, không phải code.** `thresholds` (mmol/L) và `thresholdsMg` nằm trong cấu hình
   bài học (V10), có nguồn. Lưu cả mg/dL vì nguồn công bố số tròn: 5,6 mmol/L đổi máy móc ra 101 mg/dL,
   trong khi ADA viết 100. Code (`glucose-effects.ts`) chỉ giữ phương trình ADAG cho HbA1c và hệ số đổi
   đơn vị 18, cả hai đều là hằng số khoa học có nguồn ghi trong chú thích.
3. **Mô hình thuần** `effectsOf(state, thresholds)` trả về toàn bộ trạng thái hình (độ đầy thanh, số chấm,
   bốn cờ hệ luỵ); component chỉ ghép. Test của mô hình là các câu trong bài (dưới ngưỡng thận không lọt
   đường; vài giờ không đổi HbA1c; thiếu insulin thì đói và sinh ketone).
4. **Chuyển động** theo ngôn ngữ chung của ADR 0009: dòng chảy trong mạch, giọt nhỏ ở thận, bọt ketone bay
   lên là hoạt ảnh CSS lặp (tắt khi giảm chuyển động); chấm và nhãn xuất hiện, biến mất bằng
   `animate.enter` / `animate.leave`.

## Hệ quả

- Union `InteractiveConfig` có loại thứ sáu; backend không đổi.
- Thẻ hệ luỵ dùng chữ từ cấu hình (`cards`) để biên tập nội dung không phải sửa code.
