# Hướng dẫn rà soát M4: Bài "đường đi của chất béo" + tiến độ học

> Chưa commit. Đọc theo thứ tự; mỗi phần có câu hỏi tự kiểm tra. Quyết định thiết kế: [ADR 0008](../adr/0008-tien-do-hoc-va-su-kien-giua-module.md).
> Bạn duyệt **nội dung bài** ở phần 1 trước. Nếu câu chữ cần sửa, sửa thẳng trong `V5__bai_duong_di_chat_beo.sql`
> (chưa deploy nên sửa migration được; sau khi lên production thì phải thêm migration mới).

## 1. Duyệt nội dung (V5)

| Phần | Ở đâu trong V5 |
|---|---|
| Câu trả lời ngắn | `short_answer` |
| 6 mục giải thích | `body_json` |
| 4 hành trình: tinh bột, đạm, chất béo thường, MCT | `interactive_config_json.tracers[].steps` |
| Bài phân loại (7 chất) | `interactive_config_json.sort` |
| 9 nguồn (StatPearls, Frontiers, Annual Review of Nutrition…) | `INSERT INTO source` |
| 3 câu quiz | `INSERT INTO quiz_question` |

Nguyên tắc đã áp dụng: không có con số nào chưa có nguồn. Chỗ nào khoa học còn ngoại lệ thì nói rõ
(MCT "phần lớn" chứ không phải "toàn bộ" đi về gan; vitamin A phần lớn theo bạch huyết).

## 2. Luồng một lần nộp quiz khi đã đăng nhập (đi qua 3 module)

```
POST /api/questions/{slug}/quiz/check   (cookie phiên + X-XSRF-TOKEN)
  │
  ├─ identity: JwtCookieAuthenticationFilter → AuthenticatedUser(id=42)
  │
  ├─ content: ContentController lấy @AuthenticationPrincipal (khách → null)
  │     └─ QuizService.check()  @Transactional(readOnly)
  │           ├─ chấm bằng QuizGrader (logic thuần, như M2)
  │           └─ userId != null → publishEvent(QuizGraded)   ← chưa giao ngay!
  │     ← commit transaction
  │
  ├─ learning: QuizGradedListener (@TransactionalEventListener = SAU commit)
  │     └─ transaction MỚI: upsert lesson_progress + insert quiz_attempt
  │        (lỗi → ghi log, KHÔNG ném ra ngoài)
  │
  └─ trả QuizResult cho trình duyệt
```

**Câu hỏi:**
- Bỏ `@Transactional` trên `QuizService.check` thì chuyện gì xảy ra với listener? (Gợi ý: AFTER_COMMIT của transaction nào?)
- Vì sao listener phải `REQUIRES_NEW`? Spring báo lỗi gì lúc khởi động nếu để `@Transactional` mặc định?
- Bỏ try/catch trong listener rồi làm DB lỗi lúc ghi: người dùng nhận được gì, dù việc chấm đã xong?

## 3. Thứ tự đọc code backend

| # | File | Đọc để hiểu |
|---|---|---|
| 1 | `V6__learning_progress.sql` | PK ghép (user, lesson), CHECK, index cho truy vấn chính |
| 2 | `content/QuizGraded.java`, `content/LessonDirectory.java` | "API công khai" của một module = những gì ở package gốc |
| 3 | `content/query/JdbcLessonDirectory.java` | Cài đặt ẩn trong package nội bộ; `IN (:ids)` và trường hợp rỗng |
| 4 | `content/quiz/QuizService.java` | Phát sự kiện thay vì gọi module khác |
| 5 | `learning/progress/ProgressStore.java` | Upsert `ON CONFLICT`, `GREATEST`, `LEFT JOIN LATERAL` |
| 6 | `learning/progress/LearningProgressService.java` | Quy tắc: làm quiz = đã đọc; bỏ qua bài đã bị xoá |
| 7 | `learning/progress/QuizGradedListener.java` | Bộ ba AFTER_COMMIT + REQUIRES_NEW + try/catch |
| 8 | `learning/web/ProgressController.java` | Không có userId trên URL: id lấy từ cookie → không xem trộm được tiến độ người khác |
| 9 | `learning/LearningApiIT.java` | Test đầu-cuối qua cả 3 module |

**Bài tập (tuỳ chọn, để luyện tay):** thêm `DELETE /api/me/progress/{slug}` ("quên bài này").
Bạn cần: một method trong `ProgressStore`, quyết định có xoá luôn `quiz_attempt` không (ghi lý do vào ADR),
một test trong `LearningApiIT`. Gợi ý: `/api/me/**` đã được bảo vệ, DELETE cũng cần CSRF.

## 4. Frontend

| File | Vai trò |
|---|---|
| `core/content/content.models.ts` | `InteractiveConfig` thành union phân biệt `SliderModelConfig \| RouteStepperConfig` |
| `features/lesson/lesson-page.html` | `@switch (interactive.type)`: mỗi nhánh có đúng kiểu |
| `features/interactive/route/route-geometry.ts` | Hàm thuần: điểm dọc đường gấp khúc **theo chiều dài**, tra đoạn đảo chiều |
| `.../route/digestion-map.ts` | Bản đồ chỉ là dữ liệu (trạm, đoạn). Bài khác = file dữ liệu khác |
| `.../route/route-map.ts` + `.html` | 3 lớp vẽ; chấm sáng chạy bằng requestAnimationFrame, đoạn mới "vẽ ra" bằng CSS |
| `.../route/inject-stepper.ts` | Hook đi từng bước; `linkedSignal` tự về chặng 0 khi đổi chất |
| `.../route/route-stepper.ts` | Ghép: chọn chất (nhóm radio tự làm, đủ phím mũi tên) + bản đồ + bảng chặng |
| `.../route/inject-sort-board.ts` + `sort-activity.ts` | Logic phân loại tách khỏi giao diện; kéo thả và chạm đều đi qua `place()` |
| `core/progress/learning-progress.ts` | `httpResource` với URL `undefined` khi là khách → không gửi request |
| `features/progress/progress-page.ts` | Trang `/tien-do` |

**Câu hỏi:**
- `pointAlong` chia theo chiều dài chứ không theo số đoạn. Nếu chia theo số đoạn, chấm sáng chạy đoạn
  "Các mô → Gan" (một đoạn dài, một đoạn ngắn) trông thế nào?
- Vì sao `select()` trong `RouteStepper` vẫn phải gọi `stepper.reset()` dù đã có `linkedSignal`?
  (Gợi ý: tinh bột và đạm đều có 7 chặng.)
- `markRead()` gọi `overview.reload()`. Trong `learning-progress.spec.ts`, vì sao phải chờ `Promise.resolve()`
  trước khi gọi? Điều đó nói gì về `reload()` khi resource đang `loading`?
- Bản đồ dùng **container query** chứ không dùng media query. Khác nhau ở đâu khi bản đồ nằm cạnh bảng chặng trên màn hình rộng?

## 5. Chạy và kiểm tra

```bash
cd backend && mvn spotless:apply && mvn verify      # Docker Desktop phải đang chạy
cd ../frontend && npm run test:ci && npm run lint && npm run format:check && npm run build
docker compose up --build    # thử thật: đăng ký → mở bài chất béo → làm quiz → /tien-do
```

Đã chạy được trong môi trường của Claude:
- Frontend: 21 file test / 82 test xanh, lint, format, build.
- Chụp màn hình desktop và mobile với dữ liệu thật từ V5.
- V1–V6 áp lên PostgreSQL 16; câu upsert và truy vấn LATERAL đã chạy thử trên dữ liệu mẫu.

**Chưa chạy được** `mvn verify` (môi trường của Claude không tải được thư viện từ Maven Central).
Nếu có test đỏ, gửi dòng `Caused by:` cuối cùng.

## 6. Giới hạn đã biết

- Sự kiện có thể mất nếu bên nghe lỗi (ADR 0008, mục 2).
- `reload()` bị bỏ qua khi tiến độ đang tải; trang `/tien-do` tự tải lại mỗi lần mở nên không ảnh hưởng người dùng.
- Bài 2 (bảng chọn trạng thái: lúc nào đốt đường, lúc nào đốt mỡ) là bước tiếp theo, dùng tư liệu đã lưu ở Project.

---

# Phần 2: Bài "Lúc nào cơ thể đốt đường, lúc nào đốt mỡ?" (V7)

Bài 1 nói chuyện **nạp vào** (đường đi của thức ăn), bài 2 nói chuyện **nhả năng lượng ra**.

## 7. Duyệt nội dung (V7)

| Phần | Ở đâu trong V7 |
|---|---|
| Chủ đề mới "Năng lượng và trao đổi chất" | `INSERT INTO topic` |
| 7 mục giải thích (có mục creatine, mục "đốt mỡ lúc này ≠ mất mỡ cả ngày") | `body_json` |
| 6 trạng thái: vừa ăn, nhịn qua đêm, nhịn nhiều ngày, chạy nhẹ, chạy nặng, nước rút | `interactive_config_json.states` |
| Bài phân loại 7 hoạt động vào 3 ngăn nhiên liệu | `interactive_config_json.sort` |
| 10 nguồn, 3 câu quiz | cuối file |

Quy ước nội dung: hormone chỉ ghi **hướng** (tăng/giảm/không phải yếu tố chính), nhiên liệu chỉ ghi **nguồn chính / có dùng**.
Hai con số duy nhất đều có nguồn: mức đốt mỡ cao nhất khoảng 45–65% VO2max (JISSN 2018) và phosphocreatine đủ cho
khoảng 5–10 giây gắng sức tối đa (J Sports Sci Med). Mục cuối nối với nghiên cứu NIH (Hall 2015) trong tư liệu đã lưu ở Project.

## 8. Mô hình thứ ba: `state-panel`

| File | Đọc để hiểu |
|---|---|
| `core/content/content.models.ts` | Union giờ có 3 nhánh; `HormoneTrend = 'up' \| 'down' \| null` (không có số) |
| `features/interactive/state/body-state.ts` | Hàm thuần: phẳng hoá 3 làn (đốt / nhả / cất), **so sánh hai trạng thái**, suy ra cơ quan "cung cấp" từ dữ liệu |
| `.../state/state-panel.ts` + `.html` | `previousId` nhớ trạng thái liền trước → thẻ nào mới hoặc đổi mức thì có chấm sáng |
| `features/lesson/lesson-page.html` | Thêm một `@case`; trong nhánh đó TypeScript biết `interactive` là `StatePanelConfig` |
| `.../route/sort-activity.*` | Dùng lại nguyên component phân loại của bài 1, chỉ thêm màu cho ngăn mới |

**Câu hỏi:**
- Vì sao "cái gì vừa đổi" (diff giữa hai trạng thái) lại là thứ đáng làm nổi bật nhất với người học?
- `isSupplier()` suy ra gan và mô mỡ là "nơi cung cấp" vì chúng không đốt ở trạng thái nào. Nếu bài sau cho gan "đốt axit béo"
  (điều có thật), giao diện sẽ đổi thế nào? Đó là ưu hay nhược điểm của việc suy ra từ dữ liệu?
- Glucose ở cơ đổi từ "nguồn chính" sang "một phần" cũng được đánh dấu. `signature()` trong `body-state.ts` làm điều đó thế nào?

## 9. Chạy kiểm tra

Như phần 5. Frontend lúc này: 23 file test / 92 test xanh. `ContentApiIT` đổi số liệu lần nữa (9 chủ đề, 14 câu hỏi).

---

# Phần 3: "Tập khi đói lâu" (thêm vào V7) và bài "Vì sao cơn đói đến đúng giờ?" (V8)

## 10. Trạng thái "Tập khi đói lâu" trong bài 2

- Thêm vào nhóm *Theo vận động*. Mẹo xem: chọn "Nhịn qua đêm" rồi chọn "Tập khi đói lâu". Chấm sáng chỉ hiện ở
  **adrenaline** và **glycogen trong cơ**: đó đúng là phần khác nhau giữa "nhịn" và "nhịn + tập".
- Mục giải thích mới "Tập khi đói lâu: kho vẫn đầy, mệt là chuyện khác": kho mỡ của người gầy vẫn rất lớn (JISSN 2018);
  pre-workout là "lệnh bài" chứ không phải nhiên liệu (caffeine, beta-alanine, citrulline, mỗi chất một câu có nguồn);
  tập đói và tập no cho lượng mỡ mất như nhau (Schoenfeld 2014).
- 4 nguồn mới (11–14).

## 11. Bài mới "Vì sao cơn đói đến đúng giờ?" (V8) và mô hình thứ tư `rhythm-chart`

| File | Đọc để hiểu |
|---|---|
| `V8__bai_con_doi_dung_gio.sql` | 6 mục: ghrelin, cơ thể học giờ ăn, bữa trước ảnh hưởng bữa sau, leptin, một bữa hay ba bữa, ghi nhớ; 8 nguồn |
| `features/interactive/rhythm/hunger-curve.ts` | Hàm thuần tạo **hình dạng** đường ghrelin từ giờ ăn; tính trên vòng 24 giờ (bữa 23h30 và 0h30 vẫn đúng) |
| `.../rhythm/rhythm-chart.*` | Chọn lịch, bật so sánh; trục dọc **không có số** và có test bảo đảm điều đó |

**Câu hỏi:**
- Vì sao biểu đồ không có trục số, và test cuối trong `rhythm-chart.spec.ts` bảo vệ quy tắc đó thế nào?
- `hoursForward(t, m) || DAY` trong `hungerLevel`: vì sao cần `|| DAY`? (Gợi ý: đúng lúc đang ăn thì "bữa sắp tới" là bữa nào?)
- Test "một bữa tối chỉ có một đỉnh" lúc đầu đếm sai vì đường đi ngang sau 16 giờ nhịn. Cách sửa (bỏ đoạn đi ngang rồi mới đếm) dạy gì về việc viết test cho dữ liệu dạng đường cong?

Frontend lúc này: 26 file test / 101 test xanh. `ContentApiIT`: 15 câu hỏi.
