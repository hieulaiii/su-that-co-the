# ADR 0007: Đăng nhập bằng JWT trong cookie httpOnly, API cùng domain qua Cloudflare Worker

- Trạng thái: Đề xuất (chờ chủ dự án rà soát)
- Ngày: 2026-12-21

## Bối cảnh

M3 cần tài khoản để lưu tiến độ học. Có ba câu hỏi thiết kế:

1. Trình duyệt giữ "bằng chứng đã đăng nhập" ở đâu?
2. Server nhớ phiên ở đâu (session trong RAM/DB hay token tự chứa)?
3. FE ở `*.workers.dev`, BE ở `*.onrender.com`: hai domain khác nhau thì cookie có tới được BE không?

Chủ dự án đã chọn: **cookie httpOnly + cho `/api` chạy chung domain với frontend** (phương án B).

## Quyết định

### 1. Token nằm trong cookie httpOnly, không nằm trong localStorage

| | localStorage + header `Authorization` | Cookie httpOnly (chọn) |
|---|---|---|
| JS đọc được token? | Có → một lỗi XSS là mất token | Không |
| Cần chống CSRF? | Không | Có (xem mục 4) |
| FE phải tự gắn header? | Có (interceptor) | Không, trình duyệt tự gửi |

XSS khó loại trừ tuyệt đối (thư viện bên thứ ba, nội dung bài học), còn CSRF có cách chống chuẩn, nên ta chọn cookie.

Cờ cookie `bodyatlas_session`: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/api`, `Max-Age` 7 ngày.

### 2. Token tự chứa (JWT HS256), server stateless

- Server không lưu phiên → Render ngủ/khởi động lại không làm người dùng bị đăng xuất, không cần Redis.
- Ký bằng HMAC-SHA256 với `JWT_SECRET` (≥ 32 byte, chỉ có trên Render). Dùng Nimbus qua
  `spring-security-oauth2-jose`, không tự viết thuật toán ký.
- Nội dung token: `sub` = id người dùng, `roles`, `iss`, `iat`, `exp`. Không có email, không có gì bí mật.
- **Đánh đổi đã chấp nhận:** JWT không thu hồi được trước khi hết hạn. Đăng xuất = xoá cookie trên trình duyệt đó.
  Nếu sau này cần "đăng xuất mọi thiết bị" thì thêm cột `token_version` vào `app_user` và kiểm tra khi verify.
- `/api/me` đọc lại từ DB để tên và vai trò luôn mới; các request khác tin vai trò trong token (tối đa 7 ngày trễ).

### 3. Cùng domain bằng Cloudflare Worker làm reverse proxy

Cookie đặt bởi `onrender.com` khi người dùng đang ở `workers.dev` là **cookie bên thứ ba**: Safari chặn hẳn,
Chrome đang siết dần, và phải dùng `SameSite=None` (yếu hơn với CSRF). Vì vậy:

- `wrangler.jsonc`: `run_worker_first: ["/api/*", "/actuator/*"]`. Chỉ các đường dẫn này chạy Worker
  (`worker/index.ts`, khoảng 20 dòng), còn lại Cloudflare trả file tĩnh trực tiếp.
- Worker chuyển request sang `BACKEND_ORIGIN`, giữ nguyên method, body và cookie.
- FE build production dùng `apiBaseUrl: ''`, nghĩa là gọi cùng origin, giống hệt local (`ng serve` proxy, nginx trong Docker).
  Ba môi trường giờ có cùng một hình dạng.
- CORS không còn cần cho production (vẫn giữ cấu hình để không vỡ gì).

Chi phí: thêm một bước nhảy mạng (Cloudflare → Render), vài chục ms, không đáng kể so với thời gian Render thức dậy.
Gói Free của Workers cho 100.000 request/ngày, đủ cho dự án học.

### 4. CSRF: `csrf.spa()` của Spring Security 7 + interceptor nhỏ ở FE

- Server đặt cookie `XSRF-TOKEN` (JS đọc được), FE gửi lại trong header `X-XSRF-TOKEN`. Trang độc hại ở domain khác
  không đọc được cookie của ta nên không làm giả được header.
- Angular có sẵn cơ chế này. `csrfInterceptor` chỉ lấp một chỗ hở: lần POST đầu tiên khi chưa có cookie thì gọi
  `GET /api/auth/csrf` trước.
- Áp dụng cho mọi POST, kể cả `POST /api/questions/*/quiz/check` của khách (vì sao không miễn: xem tài liệu rà soát M3).

### 5. Mật khẩu và chống dò

- BCrypt qua `DelegatingPasswordEncoder` (hash có tiền tố `{bcrypt}`, đổi thuật toán sau này không phải migrate ngay).
- BCrypt chỉ dùng 72 byte đầu → chặn mật khẩu > 72 byte UTF-8 (tiếng Việt có dấu tốn 2–3 byte/ký tự).
- Sai email hay sai mật khẩu đều trả cùng một câu, và email không tồn tại vẫn chạy BCrypt với một hash giả,
  để thời gian phản hồi không tiết lộ email nào đã đăng ký.
- Giới hạn 5 lần sai / 15 phút **theo email**, đếm trong RAM. Đủ cho một instance Render. Khi chạy nhiều instance phải
  chuyển sang bảng DB hoặc Redis. Đây là giới hạn đã biết, không phải lỗi.

### 6. Module `identity` (Spring Modulith)

`identity` chỉ công khai `AuthenticatedUser` (record id + roles). Các module khác (ví dụ `learning` ở M3c) chỉ cần
biết "ai đang gọi", không được đụng tới `AppUser`, mật khẩu hay JWT. `ModularityTest` kiểm tra điều này.

## Hệ quả

- Thêm biến môi trường bắt buộc `JWT_SECRET` trên Render. Nếu thiếu, app từ chối khởi động (fail fast)
  thay vì chạy với khoá mặc định ai cũng biết.
- Mọi test gửi POST phải thêm `.with(csrf())`.
- Local Docker chạy HTTP nên `AUTH_COOKIE_SECURE=false` trong `docker-compose.yml`.

## Phương án đã loại

- **Session phía server (JSESSIONID)**: đơn giản, thu hồi được ngay, nhưng phải lưu phiên. Render ngủ → mất phiên trong RAM,
  còn lưu DB thì mỗi request thêm một truy vấn. Có thể quay lại nếu cần thu hồi tức thì.
- **OAuth (Google)**: tiện cho người dùng nhưng thêm phụ thuộc bên ngoài. Để sau, có thể thêm song song.
- **Custom domain cho cả FE và BE** (`app.x.vn`, `api.x.vn`): cũng giải quyết cookie, nhưng tốn tiền mua domain. Worker thì miễn phí.
