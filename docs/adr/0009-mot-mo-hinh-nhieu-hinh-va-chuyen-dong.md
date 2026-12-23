# ADR 0009: Một mô hình điều khiển nhiều hình, và một "ngôn ngữ chuyển động" chung

- Trạng thái: Đề xuất (M5, chờ rà soát)
- Ngày: 2026-12-23

## Bối cảnh

Bài insulin và tiểu đường phải trả lời nhiều câu cùng lúc: người khỏe khác típ 1, típ 2 thế nào;
insulin sau bữa ăn ra sao; trẻ em, dậy thì, trung niên; người béo và người gầy; tụy có yếu dần không;
mất độ nhạy là gì. Yêu cầu: nhìn một sơ đồ là bao quát gần hết, ít chữ. Đồng thời cần thêm chuyển động
hiện đại cho cả các bài trước.

## Quyết định

### 1. Một mô hình hai biến, ba cách nhìn (`insulin-map`)

Mỗi "người" chỉ có hai toạ độ: độ nhạy insulin và lượng insulin tiết ra (cộng mức mỡ sai chỗ để vẽ
tế bào). Hàm thuần trong `insulin-model.ts` suy ra mọi thứ còn lại:

| Hình | Suy ra từ | Ý nghĩa |
| --- | --- | --- |
| Bản đồ bù trừ | vị trí so với hyperbol `độ nhạy × tiết = hằng số` (disposition index, Kahn) | trên đường = khỏe, dưới = không bù kịp |
| Tế bào cơ | số chìa = lượng tiết, độ mở cửa = độ nhạy, giọt mỡ = mỡ sai chỗ | "mất độ nhạy" là gì |
| Đường cong sau ăn | mức bù → đường huyết; lượng tiết + pha sớm → insulin | pha sớm mất trước tiên |

Vì sao không ghi sẵn ba hình trong JSON: nếu biên tập viên ghi tay đường cong sau ăn cho từng hồ sơ,
rất dễ vẽ một người "bù đủ" mà đường huyết lại cao. Suy ra từ một nguồn thì ba hình không thể mâu thuẫn
nhau, và test (`insulin-model.spec.ts`) khoá các tính chất sinh lý cần giữ: dậy thì nằm trên đường cong,
béo bù đủ có insulin cao mà đường huyết như người khỏe, típ 1 gần như không có insulin...

Giới hạn, ghi rõ trong bài: các hằng số chỉ để vẽ hình dạng, không phải số đo. Hai con số duy nhất nêu
trong chữ (dậy thì giảm nửa độ nhạy và tăng gấp đôi tiết; lúc chẩn đoán típ 2 còn khoảng nửa chức năng
tế bào beta) có nguồn.

### 1b. Sửa sau phản hồi: hình chính là tế bào, bản đồ thành phần nâng cao

Phản hồi đầu tiên: hai trục "độ nhạy" và "insulin tiết ra" khó hiểu, người xem tưởng độ nhạy chính là
lượng insulin. Nguyên nhân: bản đồ hyperbol là một kết quả, không phải cơ chế. Sửa lại:

- Hình chính (`InsulinCell`) vẽ cơ chế theo đúng thứ tự xảy ra: tụy gửi insulin → thụ thể → tín hiệu →
  kho GLUT4 → GLUT4 lên màng → đường vào. Độ nhạy hiện ra như một thứ nhìn thấy được: độ đậm của tín
  hiệu và các giọt mỡ chặn trên đường tín hiệu.
- Bên dưới là phép nhân viết bằng ô: insulin × tín hiệu (+ co cơ) = cửa GLUT4 lên màng (cần 6).
- Thêm công tắc "Đang vận động": co cơ là đường thứ hai đưa GLUT4 lên, không cần insulin.
- Bản đồ hyperbol (`DispositionMap`) chuyển vào `<details>` "Bản đồ tổng quát".

Component được tách ba phần (khung chính, tế bào, bản đồ); mô hình thuần vẫn là một (`glut4Picture`
thay `cellPicture`).

Bẫy CSS gặp phải: với ViewEncapsulation mặc định, Angular gắn thuộc tính vào MỌI phần của selector, nên
`.pips i` thành `.pips[a] i[a]` (độ ưu tiên 0,3,1) và thắng `.pip-key.on[a]` (0,3,0). Cách tránh: viết
lớp bổ nghĩa kèm cùng tiền tố (`.pips .pip-key.on`), hoặc không dùng selector thẻ cho kiểu nền.

### 2. Hành trình tự chạy (`injectJourney`)

"Một đời theo đường béo / đường gầy" phát lần lượt các hồ sơ. Trạng thái là 3 signal; hẹn giờ sống
trong `effect(onCleanup)` nên mỗi lần đổi chặng hẹn giờ cũ bị huỷ, không bao giờ có hai bộ đếm song song.
Người dùng tự chọn một hồ sơ thì thoát hành trình (người dùng luôn thắng hoạt ảnh).

### 3. Ngôn ngữ chuyển động chung

Hai loại, hai công cụ:

- **Biến hình liên tục** (chấm di chuyển, đường cong đổi dạng): hook `injectTween(target)` trong
  `shared/motion`. Component chỉ khai báo đích; hook lo `requestAnimationFrame`, huỷ khung khi đích đổi
  giữa chừng, dọn dẹp khi huỷ. Điều kiện: số điểm cố định (đường cong lấy mẫu đều), nên `hungerCurve`
  và `mealCurves` đều trả mảng độ dài không đổi.
- **Xuất hiện / biến mất** (chip, chìa, chấm đường, vạch giờ ăn): `animate.enter` / `animate.leave` có
  sẵn trong Angular, với 4 lớp toàn cục `enter-pop`, `enter-drop`, `enter-rise`, `leave-pop` trong
  `styles.scss`. Không cần `@angular/animations` (gói cũ, nặng).
- **Chuyển trạng thái đơn giản** (thanh đo, cánh cửa, màu chấm): CSS `transition` trên `transform`.

Mẹo cần biết: `animate.enter` chỉ chạy khi phần tử được tạo. Muốn khối nội dung "hiện lại" mỗi lần
đổi chặng, bọc bằng `@for (x of [value]; track x.id)`; vùng `aria-live` để ở ngoài, đứng yên, để trình
đọc màn hình vẫn đọc thay đổi.

### 4. Tôn trọng "giảm chuyển động" ở cả hai tầng

- CSS: mọi `animation` nằm trong `@media (prefers-reduced-motion: no-preference)`.
- JS: `InjectionToken` `MOTION` (mặc định đọc media query). Test cung cấp `provideNoMotion()` để kết quả
  xác định ngay, cùng tinh thần inject `Clock` ở backend thay vì gọi giờ hệ thống.

## Hệ quả

- Thêm một loại tương tác thứ năm vào union `InteractiveConfig`; backend không đổi (jsonb đi thẳng).
- Ngân sách CSS mỗi component nâng lên 8 kB cảnh báo / 10 kB lỗi: các component sơ đồ SVG có nhiều
  lớp vẽ; tách lớp dùng chung ra global (lớp hoạt ảnh) đã làm, phần còn lại là style riêng của hình.
- Lỗi đã gặp và cách tránh: hook không được đọc signal phụ thuộc `input()` ngay khi khởi tạo field
  (NG0950). `injectTween` để giá trị ban đầu là `null` và hiển thị thẳng đích cho tới lần chạy đầu.
