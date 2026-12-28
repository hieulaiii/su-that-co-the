# Rà soát M12: vì sao tính calo không bao giờ đúng?

Chưa commit. Chồng lên M11. Quyết định thiết kế: ADR 0016.

## Đọc theo thứ tự này

1. `frontend/src/app/features/interactive/calorie/calorie-model.ts` và `.spec.ts`: nhân khoảng qua bốn
   bước, cán cân một ngày, làm tròn và ghi dấu.
2. `core/content/content.models.ts`: `Range`, `CalorieMeal`, `CalorieFunnelConfig`.
3. `calorie/calorie-funnel.*`: chọn món → phễu bốn hàng; chọn cách ghi lượng ăn và cách ước tiêu hao
   → thước chênh lệch quanh 0 và kết luận.
4. `backend/.../V15__bai_tinh_calo.sql`: nội dung (8 mục), cấu hình, 5 nguồn, 4 câu quiz.
5. `ContentApiIT` (sửa tại chỗ trên máy bạn): 22 bài, bài mới ở vị trí 10 (đếm từ 0), vẫn 5 trang.

## Nội dung chính

- **Nhãn**: hệ số Atwater 4/9/4 là trung bình cuối thế kỷ 19 (FAO 2003); món nhà hàng đo thật trung bình
  cao hơn công bố 18%, có món gấp đôi (Urban 2010).
- **Nấu nướng**: cơm chín nặng gấp 2–3 gạo, thịt chín nhẹ đi, dầu trong chảo không ai ghi; hạt nguyên,
  hạt cắt, bơ hạt cho năng lượng khác nhau; bánh mì nguyên cám tốn năng lượng tiêu hoá gần gấp đôi
  (Barr 2010).
- **Hấp thu**: người khoẻ khoảng 90–98% với chế độ ăn hỗn hợp; hạnh nhân 129 so với 170 kcal (Novotny
  2012); vi sinh đường ruột khoảng 150 kcal (Jumpertz 2011). Mất một nửa là bệnh kém hấp thu, có dấu hiệu
  rõ, cần khám.
- **Chi phí tiêu hoá**: đạm 20–30%, tinh bột 5–10%, chất béo 0–3% (Westerterp 2004).
- **Ghi chép**: thiếu 50% không hiếm, sai số cá nhân độ lệch chuẩn gần 20% (Schoeller 1995); nhóm
  "ăn dưới 1.200 kcal mà không giảm" ghi thiếu 47%, ghi thừa vận động 51%, chuyển hoá bình thường
  (Lichtman 1992).
- **Tiêu hao**: đồng hồ không thiết bị nào sai dưới 20% (Shcherbina 2017); công thức tốt nhất ±10% ở
  khoảng 80% người (Frankenfield 2005); tiêu hao giảm khi ăn ít lâu (Leibel 1995).
- **Dùng thế nào**: calo là bản đồ thô; theo dõi cân nặng trung bình tuần, vòng eo, sức tập, cảm giác đói
  rồi chỉnh từng bước. Vận động viên hạng cân và chế độ ăn điều trị vẫn cần đo kỹ.

## Hình đọc thế nào

- Hạnh nhân: nhãn 170, trong đĩa gần như nguyên, hấp thu tụt về 120–140.
- Ức gà ước bằng mắt: khoảng trong đĩa rộng (200–340); bước cuối tụt nhiều vì đạm tốn năng lượng tiêu hoá.
- Mặc định "ước bằng mắt" + "đồng hồ": thâm hụt 400 trên giấy, khoảng thật −1.200 đến +900, kết luận
  "Không biết là thâm hụt hay dư".
- "Cân từng món" + "Công thức": khoảng hẹp lại nhưng vẫn chạm 0. Chỉ "Đo trong phòng thí nghiệm" mới cho
  "Chắc chắn thâm hụt".

## Đã kiểm tra ở đây

- V1–V15 áp lên Postgres 16 sạch: 22 bài, 11 bài đã xuất bản, bài mới đứng thứ 11 trong danh sách.
- Frontend: 214 test (12 mới ở M11–M12), lint, prettier, build không cảnh báo ngân sách.
- Chụp desktop 1280 px và điện thoại 390 px: chữ trong hình còn khoảng 11 px, vạch thước không đè nhau.
- Câu đúng của quiz đặt ở các vị trí khác nhau (các bài trước đều ở vị trí đầu, nên đổi ở bài sau).

## Bạn cần làm

```bash
cd backend && mvn spotless:apply && mvn verify   # ContentApiIT chạy với Testcontainers
cd ../frontend && npm ci && npx ng test --watch=false && npx ng build
```
