# Rà soát M7: nhịn ăn thật sự làm gì trong cơ thể

Nhánh: `feat/m7-nhin-an` (chưa commit), tạo từ `feat/m6-duong-huyet-cao`. Quyết định thiết kế: ADR 0011.

## Đọc theo thứ tự này

1. `frontend/src/app/features/interactive/fasting/fasting-model.ts` và `.spec.ts`: hàm thuần (nội suy
   mốc, trạng thái từng giờ trong ngày, số liệu, đường insulin minh hoạ).
2. `core/content/content.models.ts`: `EvidenceLevel`, `FastingFact`, `FastingSplit`, `DaySchedule`,
   `FastingExplorerConfig`.
3. `fasting/fasting-timeline.*`: biểu đồ 0-72 giờ, con trượt, nút mốc, chú giải bật/tắt đường, hai thanh
   tỉ lệ (đốt đường / mỡ; đường từ kho / gan tự làm) và mức bằng chữ.
4. `fasting/fasting-facts.*`: thẻ điều đã biết (ý chính + độ mạnh bằng chứng), sáng theo giờ.
5. `fasting/meal-day.*`: bốn lịch ăn, dải 24 giờ, đường insulin biến hình, bốn con số.
6. `fasting/fasting-explorer.ts`: ghép ba phần, giữ giờ dùng chung.
7. `backend/.../V11__bai_nhin_an.sql`: nội dung (9 mục), cấu hình hình, 6 nguồn chính (nghiên cứu phụ
   ghi tên tác giả và năm trong câu), 4 câu quiz.
8. `ContentApiIT` (sửa tại chỗ trên máy bạn): 18 bài, bài mới ở vị trí 7.

## Nội dung chính và chỗ dễ hiểu sai

- **Trạng thái sau hấp thu bắt đầu khoảng 4 giờ sau ăn**: ai ngủ qua đêm cũng đã nhịn, không phải chế độ lạ.
- **Gan**: tân tạo đường chiếm khoảng 47% sau 14 giờ, 67% sau 22 giờ, 93% sau 42 giờ (Landau 1996);
  Rothman 1991 đo 64% trong 22 giờ đầu.
- **Mỡ**: thương số hô hấp 0,80 → 0,76 → 0,72 ở giờ 12, 36, 72 (Webber 1994). Ketone tăng chậm, tới
  khoảng ngày 17 mới chững (Owen 1969).
- **Hormone**: GH khoảng 5 lần sau 24 giờ. Trao đổi chất: tiêu hao lúc nghỉ không giảm trong 3 ngày đầu
  (Zauner 2000), nhưng tổng tiêu hao của một ngày nhịn 24 giờ giảm trung bình khoảng 8% (nghiên cứu buồng
  chuyển hoá). Bài nói cả hai mặt thay vì "nhịn làm tăng trao đổi chất".
- **Autophagy**: tái chế thành phần bên trong tế bào, không phải "tái chế tế bào hư". Ở người chưa đo
  được chắc chắn (thử nghiệm 2025). Tế bào gốc: trên chuột.
- **Lão hoá**: CALERIE là giảm calo hằng ngày, không phải nhịn theo giờ; chậm DunedinPACE 2-3%, các đồng
  hồ khác không đổi. Chưa có bằng chứng "trẻ hoá".
- **Số bữa**: không đổi tiêu hao năng lượng (Bellisle 1997). TRE ngang giảm calo (NEJM 2022, Annals 2023,
  TREAT 2020 — TREAT còn mất thêm 0,47 kg khối nạc). Giờ ăn có tác dụng: cùng bữa, 8 giờ tối đường huyết
  cao hơn 17% so với 8 giờ sáng (Morris 2015); ăn sớm cải thiện độ nhạy insulin (Sutton 2018).
- **Ai không nên tự nhịn**: người dùng insulin hoặc sulfonylurea, típ 1, mang thai, trẻ em, tiền sử rối
  loạn ăn uống (NIDDK).

## Hình đọc thế nào

- Kéo con trượt hoặc bấm mốc: vạch đứt di chuyển, dải giai đoạn trên cùng sáng lên, đoạn mô tả đổi.
  Bên phải: "Cơ thể đang đốt" (đường / mỡ) và "Đường trong máu đến từ" (kho / gan tự làm; trước giờ 4
  ghi là từ bữa ăn), dưới cùng là mức insulin, ketone, GH… bằng chữ. Bấm chú giải để ẩn bớt đường.
- 15 thẻ chia 5 chủ đề, mỗi thẻ một ý chính và số vạch bằng chứng. Thẻ gắn giờ sáng khi đúng khoảng,
  mờ khi ngoài khoảng; thẻ "điều chung" viền đứt, luôn hiện rõ. Câu dẫn đếm số thay đổi đang diễn ra.
- Chọn một lịch ăn: đường insulin biến hình, chấm vàng là bữa chính, chấm cam là ăn vặt; bốn ô số liệu
  và ghi chú đổi theo. Phím mũi tên chuyển lịch.

## Đã kiểm tra ở đây

- V1–V11 áp lên Postgres 16 sạch.
- Frontend: 162 test (23 mới), lint, prettier, build không cảnh báo ngân sách.
- Chụp màn hình desktop và điện thoại 390 px, không tràn ngang. Trên màn hẹp ẩn chữ "cao/thấp" và chữ
  mốc 4 giờ để khỏi chồng chữ.
- Backend không biên dịch được ở đây (Maven Central bị chặn).

## Bạn cần chạy

```bash
cd backend && mvn spotless:apply && mvn verify
cd frontend && npm test -- --watch=false && npm run lint && npm run build
```

Nhánh này xếp chồng trên M6: nên merge M6 trước rồi mới mở PR cho M7.
