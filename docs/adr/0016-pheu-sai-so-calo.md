# ADR 0016: Calo — phễu khoảng sai số nhân dần và cán cân một ngày

- Trạng thái: Đề xuất (M12, chờ rà soát)
- Ngày: 2026-12-28

## Bối cảnh

Bài "Vì sao tính calo không bao giờ đúng?" cần cho thấy: mỗi bước từ nhãn tới năng lượng cơ thể dùng
có sai số riêng; các sai số nhân với nhau; và khi cộng sai số ghi lượng ăn với sai số ước tiêu hao, một
mức thâm hụt nhỏ trên giấy có thể không còn là thâm hụt. Một con số duy nhất (kiểu "hấp thu 76%") che
mất ý "khoảng".

## Quyết định

1. **Mọi đại lượng là khoảng `[thấp, cao]`** (kiểu `Range`). Mô hình `calorie-model.ts` nhân khoảng qua
   bốn bước: nhãn (một điểm) → trong đĩa (`content`) → hấp thu (`absorb`) → còn dùng (trừ chi phí tiêu
   hoá theo tỉ lệ đạm, tinh bột, chất béo của món). Ở bước cuối, chi phí cao nhất ghép với năng lượng
   thấp nhất để khoảng là khoảng xấu nhất hai phía.
2. **Cán cân một ngày** (`dayBalance`): khoảng thật = ăn thấp nhất − tiêu hao cao nhất, tới ăn cao nhất
   − tiêu hao thấp nhất. Kết luận ba trạng thái: chắc thâm hụt, chắc dư, không chắc (khoảng vắt qua 0).
3. **Thước chung cho mọi món** (tới 1,3 lần nhãn lớn nhất) để so được độ lệch giữa các món; khoảng
   vẽ thành dải bo tròn, điểm vẽ thành viên nhỏ.
4. **Làm tròn 10 kcal và dấu trừ thật** khi hiển thị, để hình không giả vờ chính xác tới từng kcal.
5. **Hệ số là minh hoạ có căn cứ**, ghi nguồn ở đầu `V15`: Novotny 2012, Urban 2010, Westerterp 2004,
   Schoeller 1995, Shcherbina 2017, Frankenfield 2005. Chú thích hình nói rõ không phải số đo một người.
6. **Màn hẹp**: tăng cỡ chữ trong hệ toạ độ SVG bằng media query và ẩn vạch thước lẻ, thay vì vẽ hai
   bố cục.

## Hệ quả

- Union `InteractiveConfig` có loại thứ mười một (`calorie-funnel`); backend không đổi.
- Bài thứ 22, đứng thứ 11 trong danh sách; `size=5` vẫn 5 trang; bài gắn hai tình huống `an-uong`,
  `van-dong`.
- Mô hình không có thích nghi chuyển hoá theo thời gian; phần chữ nói định tính (Leibel 1995).
