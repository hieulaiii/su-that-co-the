# Rà soát M10: cholesterol gây bệnh tim mạch như thế nào?

Chưa commit. Chồng lên commit `7275c71` (là M9 gout, dù tên commit là "feat: choresterol").
Quyết định thiết kế: ADR 0014.

## Đọc theo thứ tự này

1. `frontend/src/app/features/interactive/ldl/ldl-model.ts` và `.spec.ts`: LDL theo tuổi, đường tích luỹ,
   tuổi chạm ngưỡng, vùng mảng xơ vữa.
2. `core/content/content.models.ts`: `LdlLifetimeConfig` và các kiểu đi kèm.
3. `ldl/ldl-lifetime.*`: bốn nhóm lựa chọn, con trượt tuổi, hai SVG, hai kết luận.
4. `backend/.../V14__bai_cholesterol.sql`: nội dung (8 mục), cấu hình, 5 nguồn, 4 câu quiz.
5. `ContentApiIT` (sửa tại chỗ trên máy bạn): 21 bài, bài mới ở vị trí 10, phân trang 5 trang.

## Nội dung chính

- **Vai trò**: cholesterol làm màng tế bào, hormone, vitamin D, dịch mật. Gan tự điều chỉnh: ăn nhiều thì
  tổng hợp ít (mức vừa phải). Cơ chế này nhắm vào nhu cầu tế bào; người tăng cholesterol gia đình vẫn có
  LDL cao suốt đời.
- **Cơ chế xơ vữa**: LDL bị giữ lại trong thành mạch, rồi kích hoạt viêm (Williams & Tabas 1995). Viêm làm
  bệnh nặng thêm (CANTOS giảm ~15% biến cố không đổi LDL). Thuốc lá, huyết áp, tiểu đường làm nhanh hơn.
- **LDL là nguyên nhân**: >200 nghiên cứu, >2 triệu người (EAS 2017); PCSK9 −28% LDL → −88% bệnh mạch vành;
  mỗi 1 mmol/L giảm → −22% biến cố (CTT).
- **Cộng dồn theo năm**: như "bao-năm" thuốc lá; tích sớm hại hơn tích muộn (Domanski 2020).
- **Ăn uống**: trứng ít ảnh hưởng ở đa số (AHA 2019: 1 quả/ngày được). Thay mỡ bão hoà bằng dầu thực vật
  giảm ~30% bệnh tim (AHA 2017).
- **LDL rất thấp**: FOURIER trung vị ~0,8 mmol/L không tăng tác dụng phụ.

## Hình đọc thế nào

- Mặc định: gen trung bình, 50 tuổi. Kéo tuổi: mảng vàng dày lên, lòng mạch đỏ hẹp lại, chấm trên đồ thị
  leo dần.
- Chọn "Tăng cholesterol gia đình": đường dốc gấp đôi, chạm vùng nguy cơ ở khoảng 38 tuổi.
- Chọn "Thấp (PCSK9)": đường không chạm trước 80 tuổi.
- Bật "Hút thuốc": hiện chấm đỏ tế bào viêm, đường dốc hơn dù LDL không đổi.
- Bật "1-2 quả trứng": LDL gần như không đổi, hiện ghi chú AHA. Bật "mỡ bão hoà": LDL tăng rõ hơn.
- "Statin từ 60" so với "từ 40": cùng thuốc, đường gãy sớm hơn thì chạm muộn hơn hoặc không chạm.

## Sửa giọng nội dung (cùng đợt)

Bài học, ADR và tài liệu rà soát chỉ trình bày sự thật và hiểu nhầm phổ biến, không đánh giá quan điểm
của người yêu cầu (quy tắc mới trong `CLAUDE.md`). Đã sửa:

- M10: đổi câu hỏi thành "Cholesterol gây bệnh tim mạch như thế nào?", slug
  `cholesterol-gay-benh-tim-mach-nhu-the-nao`; viết lại câu trả lời ngắn, tóm tắt, một câu quiz.
- M9 (V13): bỏ "đúng một nửa", "nhận định này đúng", "đổ oan"; đổi hai tiêu đề mục.
- M8 (V12): bỏ "cách hiểu… là đúng hướng", "chỉ đúng một phần".
- M7 (V11): viết lại một câu về "3 bữa".
- Tài liệu rà soát M8, M9 và ADR 0013, 0014: thay phần đánh giá quan điểm bằng "Nội dung chính".

V11–V13 là migration đã commit nhưng **chưa merge vào main, chưa chạy trên Neon**, nên sửa trực tiếp được
(Flyway chỉ kiểm checksum migration đã chạy). Nếu nhánh nào đã deploy thì phải làm migration mới thay vì sửa.

## Đã kiểm tra ở đây

- V1–V14 áp lên Postgres 16 sạch; 21 bài, bài mới đứng thứ 10 trong danh sách.
- Frontend: 202 test (14 mới), lint, prettier, build không cảnh báo ngân sách.
- Chụp desktop và điện thoại 390 px, không tràn ngang.

## Bạn cần làm

```bash
# 1. (Tuỳ chọn) Sửa tên commit M9 trước: HEAD hiện là 7275c71 "feat: choresterol" nhưng chứa gout.
#    Chưa stage gì thì --amend chỉ đổi tên. Bỏ qua nếu đã push.
git commit --amend -m "feat: m9 gout"

# 2. M10 sang nhánh mới, phần chưa commit đi theo
git switch -c feat/m10-cholesterol
git status                           # không add Claude outputs/
git add backend frontend docs
git commit -m "feat: m10 cholesterol"

# 3. Backend
cd backend && mvn spotless:apply && mvn verify
```
