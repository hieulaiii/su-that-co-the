# ADR 0012: Mặt cắt thành dạ dày — quy tắc ở code, chữ ở nội dung; giới hạn nguồn mỗi bài

- Trạng thái: Đề xuất (M8, chờ rà soát)
- Ngày: 2026-12-25

## Bối cảnh

Bài "Bỏ bữa sáng có làm đau dạ dày không?" phải trả lời nhiều câu cùng lúc: bụng đói có làm loét
không, vì sao đói thì xót, thừa hay thiếu axit, ăn kiêng có chữa được không, thuốc dạ dày làm gì và có
phải chỉ chữa ngọn. Nếu mỗi câu một hình thì bài rời rạc. Các câu này thật ra là một hệ: **axit (tiết ra
và độ chua trong lòng) – lớp bảo vệ – nguyên nhân tổn thương – thuốc**.

Thêm vào đó, người dùng góp ý danh sách nguồn dài (24 link ở bài M7) trông "làm màu".

## Quyết định

1. **Một hình mặt cắt thành dạ dày với ba nhóm lựa chọn**: lúc này (bụng đói / vừa ăn), nguyên nhân
   (H. pylori, NSAID; bật tắt độc lập, cộng dồn), thuốc (không, trung hoà, PPI, PPI + kháng sinh).
   Hình cho thấy cùng lúc: giọt axit trong lòng (độ chua), mũi tên từ bơm (lượng tiết ra), độ dày lớp
   nhày, ổ loét, và khoá trên bơm khi dùng PPI.
2. **Tách "lượng axit tiết ra" khỏi "độ chua trong lòng"**. Đây là ý chính của bài: ăn vào thì tiết
   nhiều hơn nhưng thức ăn đệm nên bớt chua; thuốc trung hoà làm bớt chua nhưng không bớt tiết; PPI
   bớt cả hai. Gộp làm một chỉ số sẽ dạy sai.
3. **Quy tắc ở code, số và chữ ở nội dung** (tiếp ADR 0010, 0011). `stomach-model.ts` là hàm thuần:
   nhân mức axit theo bữa và thuốc, trừ lớp bảo vệ theo nguyên nhân, chọn **khoá** kết luận
   (`StomachNowKey`, `StomachLaterKey`). Cấu hình chứa mức axit tương đối, ngưỡng xót và toàn bộ chữ
   kết luận. Biên tập viên sửa lời mà không đụng code; đổi quy tắc thì có test bắt.
4. **Hai kết luận: "Lúc này" và "8 tuần sau"**. Một hình tĩnh chỉ nói được cảm giác hiện tại; câu hỏi
   "thuốc chỉ chữa ngọn?" cần thấy hệ quả về sau (lành nhưng tái phát nếu còn H. pylori, kháng sinh thừa
   nếu không nhiễm).
5. **Điều khiển bằng radio và checkbox gốc** (ẩn đi, tạo kiểu như nút viên thuốc) thay vì nút tự làm
   `role="radio"` như bài M7: bàn phím, trình đọc màn hình và nhóm `fieldset/legend` có sẵn, ít code.
6. **Mỗi bài khoảng 5 nguồn chính** (ghi vào CLAUDE.md): cơ quan y tế, sách/cẩm nang lâm sàng, hướng dẫn
   hội chuyên ngành, tạp chí lớn. Nghiên cứu phụ ghi tên tác giả và năm ngay trong câu để vẫn tra được.
   Áp dụng cho M7 (24 → 6) và M8 (5). Các bài đã merge (V3–V10) không sửa, vì Flyway kiểm checksum của
   migration đã chạy; nếu muốn rút gọn thì làm bằng một migration mới.

## Hệ quả

- Union `InteractiveConfig` có loại thứ tám (`stomach-wall`); backend không đổi.
- Mức axit là tương đối (minh hoạ), chú thích hình ghi rõ; các con số thật (pH > 4 trong 150 phút sau
  bữa nhiều mỡ, 42% / 36% loét do H. pylori / NSAID…) nằm trong phần chữ, có tên nghiên cứu.
- Quy tắc "8 tuần sau" là đơn giản hoá có chủ ý (ví dụ không phân biệt loét dạ dày với tá tràng, không
  tính thất bại diệt khuẩn). Chú thích nhắc hình không thay chẩn đoán.
