# Rà soát M8: bỏ bữa sáng có làm đau dạ dày không

Chưa commit. Code nằm chung cây làm việc với M7 (nhánh `feat/m7-nhin-an`), vì M7 chưa commit nên chưa
tách được nhánh mới. Cách tách ở cuối tài liệu. Quyết định thiết kế: ADR 0012.

## Đọc theo thứ tự này

1. `frontend/src/app/features/interactive/stomach/stomach-model.ts` và `.spec.ts`: quy tắc thuần.
2. `core/content/content.models.ts`: `StomachWallConfig`, `StomachCause`, `StomachTreatment`, các khoá kết luận.
3. `stomach/stomach-wall.*`: hình SVG, ba nhóm lựa chọn, ba thanh mức, hai kết luận.
4. `backend/.../V12__bai_dau_da_day.sql`: nội dung (10 mục), cấu hình hình, 5 nguồn, 4 câu quiz.
5. `ContentApiIT` (sửa tại chỗ trên máy bạn): 19 bài, bài mới ở vị trí 8.

## Trả lời các câu hỏi của bài

- **Bụng rỗng có gây loét?** Không có bằng chứng. Dạ dày luôn chua, kể cả lúc đói (chua nhất về đêm),
  nhưng có lớp nhày + bicarbonat. Khảo sát "ăn thất thường hay khó tiêu" chỉ là cắt ngang.
- **Vì sao đói thì xót?** Cách hiểu "lớp nhày tổn thương, đói thì axit làm xót" là đúng hướng; vết loét
  có trước, cái đói làm lộ ra. NIDDK: có người đau khi đói và đỡ sau ăn, có người ăn vào lại đau hơn.
- **Phải ăn để trung hoà?** Đúng một phần: thức ăn đệm tạm thời (bữa nhiều mỡ ~150 phút pH > 4, bữa sáng
  nhạt không lên quá 4 — Vo 2005), rồi chính nó kích thích tiết thêm.
- **Thừa hay thiếu axit?** Tuỳ bệnh: loét tá tràng thường chua hơn; viêm dạ dày mạn ở tuổi cao thì giảm;
  trào ngược là axit đi sai chỗ; khó tiêu chức năng thường axit bình thường.
- **Nhịn cho dạ dày nghỉ?** Dạ dày không nghỉ. Chế độ sữa, cháo nhạt không giúp lành nhanh; NIDDK không
  khuyên kiêng món nào; bỏ thuốc lá có ích.
- **Phổ biến nhất?** Khó tiêu chức năng (~70% người khó tiêu), trào ngược, viêm do H. pylori (~3/4 người
  lớn ở Hà Nội, Hà Tây có kháng thể — Hoang 2005), loét.
- **Thuốc chỉ chữa ngọn?** Không hẳn: bớt axit thì niêm mạc tự lành (PPI lành > 90% loét tá tràng sau
  4 tuần), nhưng gốc là H. pylori hoặc NSAID phải xử lý. Việt Nam kháng kháng sinh tăng (VNAGE 2022).

## Hình đọc thế nào

- Mặc định: dạ dày khoẻ, bụng đói → nhiều giọt axit (rất chua) nhưng lớp nhày dày, không ổ loét, không xót.
- Bật "Nhiễm H. pylori": lớp nhày mỏng, có vi khuẩn, ổ loét đỏ, khung "Lúc này" chuyển màu cảnh báo.
- "Vừa ăn": hiện thức ăn, mũi tên axit to lên (tiết nhiều), nhưng giọt axit ít đi (bớt chua).
- Thuốc trung hoà: hạt trắng dập axit, bơm vẫn chạy. PPI: dấu khoá trên bơm, mũi tên nhỏ lại.
  PPI + kháng sinh: vi khuẩn mờ dần, "8 tuần sau" đổi thành chữa tận gốc.

## Thay đổi đi kèm

- **M7**: danh sách nguồn 24 → 6 nguồn chính; các nghiên cứu phụ thêm tên tác giả và năm vào câu.
- **CLAUDE.md**: quy ước khoảng 5 nguồn chính mỗi bài.

## Đã kiểm tra ở đây

- V1–V12 áp lên Postgres 16 sạch; M7 còn 6 nguồn, M8 có 5.
- Frontend: 176 test (14 mới cho M8), lint, prettier, build không cảnh báo ngân sách.
- Chụp desktop và điện thoại 390 px, không tràn ngang.

## Bạn cần làm

Bạn đã stage toàn bộ M7, nên mọi thay đổi của M8 đang ở trạng thái **chưa stage**. Chỉ có ba file M7 tôi
sửa thêm (rút nguồn) cần stage lại:

```bash
# 1. Commit M7
git add backend/src/main/resources/db/migration/V11__bai_nhin_an.sql docs/review/M7-nhin-an.md CLAUDE.md
git diff --cached --stat        # chỉ có file M7
git commit -m "feat: m7 nhin an"

# 2. Nhánh M8 từ đó, phần chưa stage đi theo
git switch -c feat/m8-dau-da-day
git add -A && git status        # không có Claude outputs/, .env, docs/neon.md
git commit -m "feat: m8 dau da day"

# 3. Backend
cd backend && mvn spotless:apply && mvn verify
```

Thứ tự merge: M6 → M7 → M8.
