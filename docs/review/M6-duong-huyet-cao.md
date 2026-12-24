# Rà soát M6: vì sao đường trong máu cao lại nguy hiểm

Nhánh: `feat/m6-duong-huyet-cao` (chưa commit). Quyết định thiết kế: ADR 0010.

## Đọc theo thứ tự này

1. `frontend/src/app/features/interactive/glucose/glucose-effects.ts` và `.spec.ts` — mô hình thuần.
2. `glucose/glucose-gauge.ts/.html/.scss` — component: tình huống, thanh trượt có tô vùng, hai công tắc,
   hình bốn nơi phản ứng, bốn thẻ hệ luỵ.
3. `backend/.../V10__bai_duong_huyet_cao.sql` — nội dung (7 mục), 16 nguồn, 4 câu quiz.
4. `ContentApiIT` (sửa tại chỗ trên máy bạn): 17 bài, bài mới ở vị trí 6.

## Nội dung: đã bổ sung và chỉnh gì so với bản nháp của bạn

- Thêm con số dễ hình dung: cả máu người 70 kg chỉ có khoảng 4 gam glucose, chưa tới một thìa cà phê.
- "Máu đặc hơn" → tăng độ thẩm thấu (kéo nước), không phải máu sánh lại; thêm mức HHS (trên 33 mmol/L).
- Ngưỡng thận khoảng 10 mmol/L có ghi rõ là khác nhau giữa người với người.
- HbA1c: thêm vì sao là 2-3 tháng (hồng cầu sống khoảng 120 ngày), phương trình ADAG, ngưỡng 5,7 và 6,5%;
  nói rõ HbA1c không gây hại, chỉ là dấu vết; tổn thương mạch nhỏ còn qua polyol, PKC, hexosamine.
- Bằng chứng: DCCT (giảm 76% nguy cơ bệnh võng mạc khi kiểm soát chặt) và mặt trái (hạ đường huyết nặng
  tăng 2-3 lần) — cơ sở cho câu "giữ trong khoảng, không phải càng thấp càng tốt".
- "Đói giữa kho đầy" và ketone: chủ yếu khi thiếu insulin; tiêu chuẩn DKA theo đồng thuận 2024; ở típ 2
  còn insulin, ketone thường không tăng nặng.
- Hạ đường huyết: ba mức của ADA; não 2% cân nặng nhưng dùng khoảng một phần tư glucose.

## Hình đọc thế nào

- Kéo thanh trượt: vạch 3,0 / 3,9 / 5,6 / 10,0 mmol/L chia các vùng màu.
- Vượt 10: thận viền màu, đường và nước nhỏ giọt xuống cốc nước tiểu.
- Bật "Nhiều tháng": nhãn đường bám lên hồng cầu, hiện HbA1c ước tính.
- Bật insulin "Thiếu": cửa tế bào có dấu X, thanh nhiên liệu tụt, bọt ketone bay ra máu.
- Kéo xuống dưới 3,9: não viền đỏ nhấp nháy, thanh nhiên liệu não tụt.

## Bạn cần chạy

```bash
cd backend && mvn spotless:apply && mvn verify
cd frontend && npm test -- --watch=false && npm run lint && npm run build
```

Đã kiểm tra ở đây: V1–V10 áp lên Postgres 16 sạch; frontend 139 test, lint, build, chụp màn hình desktop
và điện thoại (390 px, không tràn ngang). Backend không biên dịch được ở đây.
