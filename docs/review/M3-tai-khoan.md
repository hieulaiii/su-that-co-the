# Hướng dẫn rà soát M3: Tài khoản (đăng ký, đăng nhập, cookie httpOnly)

> Mục đích: hiểu **một request đã đăng nhập đi qua những lớp nào**, và vì sao mỗi lớp tồn tại.
> Chưa commit. Đọc theo thứ tự, mỗi phần có câu hỏi tự kiểm tra. Quyết định thiết kế: [ADR 0007](../adr/0007-dang-nhap-cookie-httponly.md).

## 1. Bức tranh tổng thể

```
Trình duyệt ─ cookie: bodyatlas_session (httpOnly), XSRF-TOKEN (JS đọc được)
   │  POST /api/auth/login   + header X-XSRF-TOKEN
   ▼
Cloudflare Worker (worker/index.ts) ── chỉ chạy cho /api/*, /actuator/*
   │  chuyển nguyên request sang Render
   ▼
Spring Security filter chain  (identity/security/SecurityConfig)
   1. CsrfFilter                  POST không có token khớp → 403 /problems/csrf
   2. JwtCookieAuthenticationFilter  đọc cookie → verify JWT → đặt AuthenticatedUser vào SecurityContext
                                     (token hỏng → coi là khách + xoá cookie, KHÔNG báo lỗi)
   3. AuthorizationFilter         đối chiếu bảng quy tắc URL → 401 / 403 / cho qua
   ▼
Controller (identity/web) → AuthService (identity/auth) → AppUserRepository (JPA) → PostgreSQL app_user, user_role
   ▼
Response + Set-Cookie: bodyatlas_session=<JWT>; HttpOnly; Secure; SameSite=Lax; Path=/api
```

**Câu hỏi:** Vì sao filter JWT gặp token hỏng lại cho đi tiếp như khách, thay vì trả 401 luôn?
(Gợi ý: người dùng có cookie hết hạn mở một bài học công khai thì nên thấy gì?)

## 2. Thứ tự đọc code backend

| # | File | Đọc để hiểu |
|---|---|---|
| 1 | `db/migration/V4__identity.sql` | Ràng buộc nằm ở DB: email chữ thường (CHECK), duy nhất (unique index), vai trò chỉ 4 giá trị |
| 2 | `identity/package-info.java`, `AuthenticatedUser.java` | Module chỉ công khai **một** record. Module khác không thấy `AppUser` |
| 3 | `identity/user/AppUser.java` | Vì sao phía ghi dùng JPA còn phía đọc nội dung (M2) dùng SQL tay |
| 4 | `identity/auth/AuthService.java` | Đăng ký: chuẩn hoá email → kiểm tra 72 byte → hash → lưu. Đăng nhập: limiter → tìm user → BCrypt (có hash giả) |
| 5 | `identity/auth/TokenService.java` | Phát / kiểm JWT. Fail fast khi khoá yếu hoặc còn khoá dev trên Render |
| 6 | `identity/auth/AuthCookies.java` | Mọi cờ cookie nằm ở **một chỗ** |
| 7 | `identity/auth/LoginAttemptLimiter.java` | Cửa sổ trượt 15 phút. Nhận `Clock` để test "tua giờ" |
| 8 | `identity/security/*` | Filter, bảng quy tắc URL, lỗi 401/403 thành ProblemDetail |
| 9 | `identity/web/*` | Controller mỏng: validate → gọi service → đặt cookie. Exception → ProblemDetail |

**Câu hỏi:**
- `AuthService.register` vừa gọi `existsByEmail` vừa bắt `DataIntegrityViolationException`. Bỏ một trong hai được không?
  (Gợi ý: hai request đăng ký cùng email đến cùng lúc.)
- Vì sao `SecurityConfig` kết thúc bằng `.anyRequest().denyAll()` thay vì `permitAll()`?
  Khi M3c thêm `/api/learning/...` mà quên khai báo quy tắc thì chuyện gì xảy ra? Đó là lỗi hay tính năng?

## 3. Bảng quy tắc truy cập

| Đường dẫn | Ai được gọi |
|---|---|
| `GET /api/catalog`, `GET /api/questions/**` | Mọi người |
| `POST /api/questions/*/quiz/check` | Mọi người (vẫn cần CSRF) |
| `/api/auth/**` | Mọi người |
| `/api/me` | Đã đăng nhập |
| `/api/admin/**` | EDITOR, REVIEWER, ADMIN (chuẩn bị cho M4) |
| `/actuator/health/**`, `/actuator/info` | Mọi người |
| Mọi thứ khác | **Không ai** (đóng mặc định) |

**Vì sao chấm quiz của khách cũng cần CSRF?** Endpoint này không đổi dữ liệu nên CSRF gần như vô hại.
Nhưng miễn CSRF cho từng endpoint là thứ dễ quên khi endpoint đó đổi hành vi (M3c sẽ **lưu** kết quả quiz cho người đã đăng nhập).
Quy tắc đơn giản "mọi POST đều cần CSRF" dễ giữ đúng hơn.

## 4. Frontend

| File | Vai trò |
|---|---|
| `worker/index.ts` | Reverse proxy cùng domain. Hai hàm thuần `isBackendPath`, `toBackendRequest` |
| `wrangler.jsonc` | `main`, `ASSETS`, `run_worker_first`, `BACKEND_ORIGIN`, `previews` |
| `core/auth/auth-store.ts` | Nguồn sự thật "ai đang đăng nhập". 3 trạng thái: `checking` / `guest` / `signed-in` |
| `core/auth/csrf.interceptor.ts` | POST đầu tiên chưa có cookie XSRF → lấy token trước |
| `features/auth/login-page.ts`, `register-page.ts` | Signal Forms: `form(signal, schema)`, `[formField]`, `submit()` |
| `features/auth/safe-return-url.ts` | Chặn open redirect qua `?tiep=` |
| `features/auth/account-menu.ts` | Góc phải header |
| `app.config.ts` | `provideAppInitializer` gọi `refresh()` mà **không await** |

**Câu hỏi:**
- Vì sao `AuthStore` là service còn `injectLesson()` là hook? (Gợi ý: trạng thái nào cần dùng chung cho cả app?)
- Mở trang khi Render đang ngủ: header hiển thị gì trong ~1 phút đầu? Vì sao để trống mà không hiện "Đăng nhập"?
- Trong `csrfInterceptor`, nếu thay `last()` bằng `switchMap` ngay trên `next(...)` thì sẽ hỏng ở đâu?
  (Gợi ý: `next()` phát nhiều sự kiện cho một request.)

## 5. Chạy và kiểm tra

```bash
# Backend (Docker Desktop phải đang chạy vì test dùng Testcontainers)
cd backend && mvn spotless:apply && mvn verify

# Frontend
cd frontend && npm run test:ci && npm run lint && npm run format:check && npm run build

# Chạy cả hệ thống local rồi thử đăng ký ở http://localhost:8081/dang-ky (hoặc cổng bạn đang dùng)
docker compose up --build
```

Đã chạy được trong môi trường của Claude: frontend 16 file test / 60 test xanh, lint, format, build; V1–V4 áp lên
PostgreSQL 16 thật; logic Worker và `LoginAttemptLimiter` chạy bằng script. **Chưa chạy được** `mvn verify`
(môi trường của Claude không tải được thư viện từ Maven Central). Đây là việc bạn cần chạy đầu tiên.
Nếu có test đỏ, đọc dòng `Caused by:` cuối cùng như lần lỗi Flyway ở M2.

Test mới phía backend:

| Test | Kiểm tra |
|---|---|
| `LoginAttemptLimiterTest` | 5 lần sai thì khoá, 15 phút sau mở, đúng thì reset, mỗi email đếm riêng (dùng Clock giả) |
| `TokenServiceTest` | Token sửa / hết hạn / khoá khác bị từ chối. Khoá yếu hoặc khoá dev trên Render thì không khởi động |
| `AuthApiIT` | 11 kịch bản HTTP thật: cờ cookie, 409, 400, 401 không lộ email, 429 + Retry-After, CSRF 403, cookie hỏng, logout |
| `ContentApiIT` | Thêm `.with(csrf())` cho các POST chấm quiz |

## 6. Việc bạn làm trên các nền tảng trước khi merge

1. Render → Environment: thêm `JWT_SECRET` (`openssl rand -base64 48`). Thiếu là backend không khởi động.
2. Cloudflare: sau khi merge, kiểm tra Network tab: request đi tới `.../api/...` cùng domain.
3. GitHub → Variables/Secrets: `DEPLOY_ENABLED=true`, `RENDER_DEPLOY_HOOK_URL` để job deploy BE tự chạy.

## 7. Giới hạn đã biết (cố ý để sau)

- JWT không thu hồi được trước 7 ngày (ADR 0007, mục 2).
- Bộ đếm đăng nhập sai nằm trong RAM: restart là reset, nhiều instance thì đếm riêng.
- Chưa có quên mật khẩu / xác minh email (cần dịch vụ gửi mail).
- Chưa có trang tiến độ học. Đó là M3c, nơi bạn tự viết `LearningProgressService` theo test có sẵn.
