# Rà soát M9: gout thật ra là gì, và chữa thế nào cho đúng

Chưa commit. Nằm chung cây làm việc với M8 (cũng chưa commit). Quyết định thiết kế: ADR 0013.

## Đọc theo thứ tự này

1. `frontend/src/app/features/interactive/urate/urate-model.ts` và `.spec.ts`: công thức bể, trạng thái
   tinh thể, trục viêm.
2. `core/content/content.models.ts`: `UrateBalanceConfig`, `UrateFood`, `UrateTreatment`, các khoá kết luận.
3. `urate/urate-balance.*`: hai SVG (bể, khớp), bốn nhóm lựa chọn, ba kết luận.
4. `backend/.../V13__bai_gout.sql`: nội dung (8 mục), cấu hình hình, 5 nguồn, 4 câu quiz.
5. `ContentApiIT` (sửa tại chỗ trên máy bạn): 20 bài, gout ở vị trí 9.

## Nhận định của bạn, đối chiếu bằng chứng

- **"Thận không lọc được urate"**: đúng hướng. Khoảng 2/3 urate do cơ thể tự sinh, 1/3 từ thức ăn; 2/3
  thải qua thận. Phần lớn người urate cao là do thải kém; gen giải thích ~24% khác biệt, ăn uống < 1%
  (Major 2018).
- **"Tích ở các ngón chân"**: cần sửa một chút. Urate không trôi về ngón chân; nó tan khắp cơ thể và
  **kết tinh** khi vượt ~6,8 mg/dL (~405 µmol/L). Ngón chân cái mát hơn nên urate dễ kết tinh ở đó.
  Cơn đau là miễn dịch tấn công tinh thể. 85–90% người urate cao không có triệu chứng.
- **"Nhiều mức độ"**: đúng. Tăng urate không triệu chứng → cơn cấp → giữa các cơn (tinh thể vẫn còn) →
  gout mạn có tophi.
- **"Đạm bị đổ oan"**: đúng. Choi NEJM 2004: thịt +41%, hải sản +51%, nhưng tổng đạm và rau giàu purin
  không tăng nguy cơ; sữa −44%. Thêm: nước ngọt có đường từ 2 lon/ngày +85% (Choi BMJ 2008).

## Điều trị chuẩn (ACR 2020)

- Dập cơn: colchicine, NSAID hoặc corticoid, càng sớm càng tốt. Không hạ urate.
- Hạ urate khi ≥ 2 cơn/năm, có tophi hoặc tổn thương trên phim; cân nhắc sau cơn đầu nếu bệnh thận
  giai đoạn ≥ 3, urate > 9 mg/dL hoặc sỏi thận.
- Allopurinol đầu tay, bắt đầu ≤ 100 mg/ngày, tăng mỗi 2–5 tuần tới urate < 6 mg/dL (~360 µmol/L);
  phòng cơn 3–6 tháng; có thể bắt đầu trong cơn; thường dùng lâu dài.
- Người Việt: HLA-B*58:01 ~7% ở nhóm chứng người Kinh (2020), gắn với dị ứng da nặng; ACR khuyên xét
  nghiệm trước khi dùng cho người gốc Đông Nam Á.

## Hình đọc thế nào

- Mặc định: thận thải kém, ăn bình thường → mực nước giữa hai vạch, tinh thể đứng yên.
- Bật thịt, bia, nước ngọt → nước dâng quá vạch bão hoà, chuyển màu cam, tinh thể tăng.
- Bật "đạm từ đậu, trứng" → mực nước không đổi, hiện ghi chú "đạm bị đổ oan".
- Bật "Sữa ít béo" với thận kém → xuống dưới bão hoà nhưng chưa tới mục tiêu: ăn uống giúp, chưa đủ.
- "Allopurinol chỉnh tới mục tiêu" → van trên ống tự sinh, nước dưới vạch 6, tinh thể mờ dần.
- "Đang lên cơn" → quầng đỏ quanh khớp; "Thuốc chống viêm" → quầng dịu, mực nước không đổi.

## Đã kiểm tra ở đây

- V1–V13 áp lên Postgres 16 sạch.
- Frontend: 188 test (12 mới cho M9), lint, prettier, build không cảnh báo ngân sách.
- Chụp desktop và điện thoại 390 px, không tràn ngang.

## Bạn cần làm

M7 (`eff0217`) và M8 (`caf8073`) đã commit, cùng nằm trên nhánh `feat/m7-nhin-an`. M9 đang ở trạng thái
chưa commit, chồng lên M8.

```bash
git switch -c feat/m9-gout          # phần chưa commit đi theo
git status                          # không add Claude outputs/
git add backend frontend docs
git commit -m "feat: m9 gout"
cd backend && mvn spotless:apply && mvn verify
```

Thứ tự merge: M6 → nhánh M7 (gồm M7, M8) → M9. Nếu đổi thứ tự thì `ContentApiIT` sẽ lệch số bài.
