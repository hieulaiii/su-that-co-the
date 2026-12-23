# Rà soát M5: bài insulin, tiểu đường và chuyển động

Nhánh: `feat/m5-insulin-tieu-duong` (chưa commit). Quyết định thiết kế: ADR 0009.

## Đọc theo thứ tự này

1. `frontend/src/app/features/interactive/insulin/insulin-model.ts` và `.spec.ts`
   Toàn bộ "sinh lý minh hoạ" nằm ở đây, không có Angular. Đọc test trước: mỗi test là một câu trong bài
   (dậy thì bù được, béo bù đủ mà insulin cao, típ 1 không có chìa...).
2. `frontend/src/app/shared/motion/` — `MOTION` token và `injectTween`. Đây là hook dùng lại được cho
   mọi biểu đồ cần biến hình.
3. `insulin/inject-journey.ts` — hook hẹn giờ có dọn dẹp, so với `useEffect` + `setTimeout` của React.
4. `insulin/insulin-cell.*` — hình chính: insulin → thụ thể → tín hiệu → kho GLUT4 → màng, phép nhân
   bằng ô và công tắc "Đang vận động". `insulin/disposition-map.*` — bản đồ nâng cao.
   `insulin/insulin-map.*` — khung: chọn người, hành trình, đường cong sau ăn, ghép hai phần trên.
5. `backend/.../V9__bai_insulin_tieu_duong.sql` — nội dung, 18 nguồn, 3 câu quiz.
6. Chuyển động thêm vào bài cũ (thay đổi nhỏ, chỉ template + scss):
   - `rhythm-chart`: đường biến hình giữa các lịch (`injectTween` trên mảng mức), vạch giờ ăn nảy vào.
   - `state-panel`: chip nhiên liệu nảy vào / co lại khi đổi trạng thái; tiêu đề trượt lên.
   - `route-stepper`: khối chữ mỗi chặng trượt lên.
   - `sort-activity`: chip nảy khi đặt vào ngăn hoặc trả về.
   - `styles.scss`: 4 lớp hoạt ảnh dùng chung.

## Sơ đồ đọc thế nào (để duyệt nội dung)

- Hình chính: tụy (trái) gửi insulin (tím) tới thụ thể; tín hiệu (nét tím đứt) chạy xuống kho GLUT4;
  GLUT4 (xanh dương) được đưa lên màng, đường (vàng) đi vào. Giọt xanh ngọc có dấu X = mỡ chặn tín hiệu.
  Bật "Đang vận động": GLUT4 xanh lá đi lên theo đường co cơ.
- Bản đồ tổng quát (bấm mở): trục ngang: độ nhạy insulin. Trục dọc: insulin tụy tiết ra. Đường xanh: mức bù của người khỏe.
- Trẻ em → dậy thì: chấm trượt **dọc theo** đường cong (độ nhạy giảm, tiết tăng gấp đôi, vẫn khỏe).
- Trung niên → béo bù đủ: vẫn trên đường nhưng lên cao (tụy gồng). Tiền tiểu đường: rơi xuống dưới.
- Típ 2 béo và típ 2 gầy cùng vùng dưới đường cong nhưng từ hai hướng; típ 1 sát đáy.
- Tế bào: chìa tím = insulin, cửa = GLUT4, chấm vàng = đường (cùng màu với bài đốt đường, đốt mỡ),
  giọt xanh ngọc = mỡ trong tế bào.
- Sau bữa ăn: nét đứt luôn là người trưởng thành khỏe để so; chữ "pha sớm" / "mất pha sớm" chỉ vào đỉnh nhọn.

## Câu hỏi "insulin có gây tiểu đường không"

Bài trình bày cả hai phía có nguồn: quan điểm chính thống (kháng insulin trước, insulin cao là bù trừ)
và quan điểm đang tranh luận (insulin cao kéo dài góp phần gây kháng). Kết luận chỉ ở mức bằng chứng cho
phép, và nhắc rằng với người đang điều trị, insulin là thuốc.

## Lưu ý migration

V9 đã được sửa nội dung sau vòng phản hồi (thêm mục GLUT4 và vận động, 24 nguồn, 4 câu quiz). Nếu bạn đã
chạy bản V9 cũ vào database local, Flyway sẽ báo lệch checksum: xoá database local (hoặc `flyway repair`)
rồi chạy lại. Production chưa có V9 nên không ảnh hưởng.

## Bạn cần chạy

```bash
cd backend && mvn spotless:apply && mvn verify     # ContentApiIT đã sửa: 16 bài, bài mới ở vị trí 4
cd frontend && npm test -- --watch=false && npm run lint && npm run build
```

Đã kiểm tra trong môi trường của tôi: V1–V9 áp lên Postgres 16 sạch; frontend 125 test, lint, build,
chụp màn hình desktop và điện thoại (390 px, không tràn ngang), kiểm tra đường cong thực sự biến hình
giữa chừng. Backend không biên dịch được ở đây (chặn Maven Central) nên `mvn verify` là phần bạn chạy.

## Điểm nên thử khi rà

- Bật "giảm chuyển động" trong hệ điều hành: mọi thứ vẫn đúng, chỉ không còn hoạt ảnh.
- Bấm "Một đời theo đường béo" rồi bấm một hồ sơ giữa chừng: hành trình dừng ngay.
- Bàn phím: Tab vào nhóm hồ sơ, mũi tên để chuyển.
