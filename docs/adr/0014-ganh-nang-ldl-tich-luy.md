# ADR 0014: Cholesterol — gánh nặng LDL tích luỹ theo tuổi, hai hình liên kết bằng một con trượt

- Trạng thái: Đề xuất (M10, chờ rà soát)
- Ngày: 2026-12-25

## Bối cảnh

Bài cần cho thấy ba điều có bằng chứng: LDL bị giữ lại trong thành mạch trước rồi mới sinh viêm
(response-to-retention); LDL là nguyên nhân (gen, cohort, thử nghiệm); tác hại cộng dồn theo năm. Ý "cộng dồn theo năm" khó thấy nếu chỉ hiện một con số LDL tại một thời điểm.

## Quyết định

1. **Mô hình gánh nặng tích luỹ** (`ldl-model.ts`): mỗi năm cộng LDL năm đó × tích hệ số yếu tố nguy cơ;
   phần tử thứ i là gánh nặng khi tròn i tuổi. Giống "bao-năm" của thuốc lá (Ference 2024). Thuốc có
   tuổi bắt đầu (`fromAge`) nên đường cong gãy đúng lúc bắt đầu dùng: thấy ngay vì sao dùng sớm hơn
   chạm ngưỡng muộn hơn.
2. **Hai hình cùng một con trượt tuổi**: mặt cắt động mạch (mảng vàng lệch một bên, lòng mạch hẹp dần,
   hạt LDL trong máu, chấm đỏ tế bào viêm khi có yếu tố nguy cơ) và đồ thị gánh nặng với vùng dễ có
   biến cố. Một con trượt `linkedSignal` nằm ở component, hai hình đọc chung.
3. **Viêm là hệ số nhân, không phải nguồn gốc**: thuốc lá, huyết áp, tiểu đường nhân tốc độ tích luỹ
   (thành mạch giữ LDL và viêm nhiều hơn) nhưng không có LDL thì gánh nặng không tăng. Đây là cách mô
   hình hoá đúng thứ tự "giữ lại trước, viêm sau".
4. **Ngưỡng và mức LDL là minh hoạ, chọn để khớp hình dạng bằng chứng**: người trung bình chạm ở
   khoảng 75 tuổi, FH không điều trị khoảng 38 tuổi (CDC: 50% nam FH nhồi máu trước 50), gen thấp
   không chạm (Cohen 2006). Đồ thị không có số trên trục dọc để không giả vờ đo được; chú thích nói rõ.
5. **Câu chạm ngưỡng là mẫu có chỗ trống** (`crossText` với `{age}`), chữ nằm ở nội dung.
6. **Bố cục hai SVG xếp theo lưới** như M9; tách phần định dạng nút viên thuốc giống M8–M9.
   *Nợ kỹ thuật:* phần SCSS điều khiển/kết luận đang lặp ở ba component (stomach, urate, ldl). Nên tách
   thành một partial `_lesson-controls.scss` hoặc component `app-choice-group` ở milestone sau.

## Hệ quả

- Union `InteractiveConfig` có loại thứ mười (`ldl-lifetime`); backend không đổi.
- Thêm bài thứ 21: phân trang `size=5` có 5 trang, `ContentApiIT` cập nhật.
- Mô hình không có HDL, triglycerid, Lp(a); phần chữ không đi sâu các chỉ số này.
