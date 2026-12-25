# ADR 0013: Bể urate — cân bằng vào/ra, hai vạch ngưỡng, viêm là trục riêng

- Trạng thái: Đề xuất (M9, chờ rà soát)
- Ngày: 2026-12-25

## Bối cảnh

Bài gout phải sửa hai hiểu lầm phổ biến: "urate thừa trôi xuống ngón chân" (thật ra là kết tinh khi vượt
ngưỡng bão hoà) và "kiêng thịt là chữa được" (ăn uống chỉ góp phần nhỏ, gen và thận góp phần lớn). Đồng
thời phải cho thấy điều trị chuẩn gồm hai việc khác nhau: dập cơn và hạ urate.

## Quyết định

1. **Ẩn dụ bể nước**: hai ống vào (cơ thể tự sinh ~2/3, thức ăn ~1/3), hai ống ra (thận ~2/3, ruột ~1/3),
   độ to ống theo dòng chảy. Mức ổn định = mức gốc × (nguồn vào / nguồn vào gốc) ÷ (khả năng thải /
   khả năng thải gốc). Một công thức, dễ kiểm bằng tay, đủ để thấy vì sao thận thải kém nặng hơn ăn uống.
2. **Hai vạch có nguồn, phần còn lại là minh hoạ**: bão hoà 6,8 mg/dL và mục tiêu < 6 mg/dL (ACR 2020) là
   số thật; mức gốc, hệ số thận và tác động món ăn là minh hoạ, cố ý giữ nhỏ theo Major 2018 (ăn uống
   giải thích < 1% khác biệt urate). Chú thích hình nói rõ. Thang không hiện số cho mực nước để không
   giả vờ đo được.
3. **"Chỉnh tới mục tiêu" là một lựa chọn riêng** (`toTarget`), kéo mức về `targetReach` thay vì nhân hệ
   số: mô phỏng chiến lược điều trị theo đích (tăng liều theo xét nghiệm), khác với "liều khởi đầu" chỉ
   giảm một phần. Thuốc được vẽ như van trên ống tự sinh (allopurinol giảm sản xuất).
4. **Viêm là trục riêng**: "Đang lên cơn" và "Thuốc chống viêm" không đổi mực nước. Đây là ý chính
   "dập lửa không phải rút nước".
5. **Hai SVG riêng thay cho một SVG rộng**: bể và khớp nằm cạnh nhau trên màn rộng, xếp dọc trên điện
   thoại (CSS grid `auto-fit`). Bỏ cách phóng chữ bằng container query đã dùng ở M6–M8, vì một khung
   680 px thu về 324 px làm chữ chồng nhau dù phóng to.
6. **Ghi chú theo món** (`UrateFood.note`): chọn "đạm từ đậu, trứng" thì mực nước không đổi và hiện
   ghi chú có nguồn. Cách này trả lời thẳng câu "đạm bị đổ oan" ngay trên hình.

## Hệ quả

- Union `InteractiveConfig` có loại thứ chín (`urate-balance`); backend không đổi.
- Mô hình bỏ qua động học theo thời gian (tinh thể tan trong nhiều tháng) và chỉ báo trạng thái
  tích thêm / đứng yên / tan dần; phần chữ nói về thời gian.
- Nhãn hai vạch nằm trong nội dung (`saturationLabel`, `targetLabel`) để biên tập viên chọn cách
  ghi đơn vị (mg/dL, µmol/L) mà không đổi code.
