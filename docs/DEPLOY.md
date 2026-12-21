# Deploy BodyAtlas (gói miễn phí)

Tài liệu này đủ để dựng lại môi trường chạy thật từ đầu. Lý do chọn nền tảng: [ADR 0004](adr/0004-ha-tang-deploy.md).

Từ M3, trình duyệt chỉ nói chuyện với **một domain** (lý do: [ADR 0007](adr/0007-dang-nhap-cookie-httponly.md)):

```
Trình duyệt ──► Cloudflare Workers   bodyatlas.<tài-khoản>.workers.dev
                 ├─ /, /hoi/...        → file tĩnh Angular
                 └─ /api/*, /actuator/* → Worker chuyển tiếp ──► Render (BE Docker)  bodyatlas-api.onrender.com
                                                                     │
                                                                     └──► Neon (PostgreSQL)
```

| Biến / secret | Đặt ở đâu | Giá trị |
|---|---|---|
| `SPRING_DATASOURCE_URL` | Render → Environment | `jdbc:postgresql://<host-neon>/<db>?sslmode=require` |
| `SPRING_DATASOURCE_USERNAME` | Render → Environment | user Neon |
| `SPRING_DATASOURCE_PASSWORD` | Render → Environment | mật khẩu Neon |
| `JWT_SECRET` | Render → Environment | chuỗi ngẫu nhiên ≥ 32 byte, tạo bằng `openssl rand -base64 48` (M3) |
| `CORS_ALLOWED_ORIGINS` | Render → Environment | URL frontend (từ M3 không bắt buộc nữa vì cùng domain; giữ cũng không sao) |
| `RENDER_DEPLOY_HOOK_URL` | GitHub → Secrets | URL deploy hook của Render |
| `BE_URL` | GitHub → Variables | `https://bodyatlas-api.onrender.com` |
| `FE_URL` | GitHub → Variables | URL frontend |
| `DEPLOY_ENABLED` | GitHub → Variables | `true` (bật job deploy) |

> Secret (mật khẩu, deploy hook) chỉ nằm trên giao diện nền tảng. Không ghi vào repo, không dán vào chat/issue.

---

## Bước 1 — Database: Neon

1. Đăng ký https://neon.tech (đăng nhập bằng GitHub được).
2. **Create project**: tên `bodyatlas`, Postgres **17**, region **Asia Pacific (Singapore)** — gần Việt Nam và cùng region với Render.
3. Mở **Connect** → chọn database `neondb` (hoặc tạo `bodyatlas`) → tắt **Connection pooling** (Flyway nên dùng kết nối trực tiếp).
4. Neon đưa chuỗi dạng:
   ```
   postgresql://USER:PASSWORD@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```
   Tách ra cho Spring (JDBC không nhận user/password trong URL kiểu này):
   ```
   SPRING_DATASOURCE_URL=jdbc:postgresql://ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   SPRING_DATASOURCE_USERNAME=USER
   SPRING_DATASOURCE_PASSWORD=PASSWORD
   ```

Schema không cần tạo tay: Flyway tự chạy `backend/src/main/resources/db/migration/*.sql` khi backend khởi động.

## Bước 2 — Backend: Render

1. Đăng ký https://render.com bằng GitHub, cho phép truy cập repo `su-that-co-the`.
2. **New → Web Service** → chọn repo.
3. Điền:
   | Mục | Giá trị |
   |---|---|
   | Name | `bodyatlas-api` (→ URL `bodyatlas-api.onrender.com`; nếu tên bị trùng, sửa `frontend/src/environments/environment.ts` cho khớp) |
   | Language | Docker |
   | Branch | `main` |
   | Region | Singapore |
   | Root Directory | `backend` |
   | Dockerfile Path | `./Dockerfile` |
   | Instance Type | Free |
4. **Environment Variables**: thêm 3 biến `SPRING_DATASOURCE_*` ở bước 1 và `CORS_ALLOWED_ORIGINS` (tạm để `http://localhost:4200`, sửa ở bước 4).
5. **Advanced**:
   - Health Check Path: `/actuator/health`
   - **Auto-Deploy: Off** — ta muốn deploy chỉ xảy ra sau khi CI xanh (GitHub gọi deploy hook).
6. **Create Web Service**. Lần đầu Render build và chạy luôn. Xem tab **Logs**, chờ dòng `Started BodyAtlasApplication`.
7. Kiểm tra: mở `https://bodyatlas-api.onrender.com/actuator/health` → `{"status":"UP"}`.
8. **Settings → Deploy Hook** → copy URL (dùng ở bước 5).

Không cần đặt `PORT`: Render tự cấp, `application.yml` đã đọc `${PORT}`.
`RENDER_GIT_COMMIT` cũng do Render tự đặt; `/actuator/info` trả giá trị này để smoke test biết bản mới đã lên.

## Bước 3 — Frontend: Cloudflare Workers (Static Assets)

1. Đăng ký https://dash.cloudflare.com.
2. **Workers & Pages → Create → Import a repository** → kết nối GitHub → chọn `su-that-co-the`.
3. Điền:
   | Mục | Giá trị |
   |---|---|
   | Project name | `bodyatlas` |
   | Production branch | `main` |
   | Root directory (Path) | `frontend` |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` |
   | Non-production branch deploy command | `npx wrangler preview` (cần khối `"previews": {}` trong `wrangler.jsonc`, đã có) |
4. Deploy. URL dạng `https://bodyatlas.<tài-khoản>.workers.dev`.
5. (Nên làm) **Settings → Build → Build watch paths**: chỉ `frontend/*` → sửa backend không làm FE build lại.

Cấu hình nằm trong `frontend/wrangler.jsonc`: thư mục `dist/bodyatlas/browser`, chế độ SPA (URL lạ trả `index.html`),
Worker `worker/index.ts` chỉ chạy cho `/api/*` và `/actuator/*` (`run_worker_first`), biến `BACKEND_ORIGIN` = URL Render.
Nếu tên service Render khác `bodyatlas-api`, sửa `BACKEND_ORIGIN` trong `wrangler.jsonc`.

Cloudflare tự build lại mỗi khi `main` đổi. Vì `main` chỉ nhận code qua PR có CI xanh (bước 6), FE cũng chỉ deploy code đã qua CI.

## Bước 4 — Nối FE và BE

1. Render → `bodyatlas-api` → Environment → thêm `JWT_SECRET` (tạo trên máy: `openssl rand -base64 48`, dán thẳng vào Render, không lưu vào file nào trong repo). Thiếu biến này, backend **cố ý từ chối khởi động** trên Render.
2. Mở URL FE → góc phải hiện "Máy chủ: hoạt động". Lần đầu sau khi BE ngủ sẽ thấy "Đang đánh thức máy chủ…" khoảng 1 phút — bình thường với gói Free.
3. DevTools → Network: request phải là `https://bodyatlas.<...>.workers.dev/api/...` (cùng domain), không còn gọi thẳng `onrender.com`.
4. Đăng ký thử một tài khoản → DevTools → Application → Cookies: có `bodyatlas_session` (HttpOnly, Secure, Path=/api) và `XSRF-TOKEN`.

## Bước 5 — GitHub: secret và variable cho CD

Repo → **Settings → Secrets and variables → Actions**:

- Tab **Secrets** → New repository secret: `RENDER_DEPLOY_HOOK_URL`.
- Tab **Variables** → New repository variable: `BE_URL`, `FE_URL`, `DEPLOY_ENABLED` = `true`.

Từ giờ mỗi lần merge thay đổi `backend/` vào `main`: job `verify` chạy test → xanh → job `deploy` gọi hook → smoke test chờ đến khi `/actuator/info` trả đúng commit vừa merge, rồi kiểm tra health và trang FE.

Deploy lại bằng tay: Actions → `backend-ci` → **Run workflow** (nhánh `main`).

## Bước 6 — Bảo vệ nhánh `main` (bạn tự bật)

Repo → **Settings → Rules → Rulesets → New ruleset → New branch ruleset**:

- Name: `main`, Enforcement: **Active**, Target branches: **Include default branch**.
- ☑ **Restrict deletions**, ☑ **Block force pushes**.
- ☑ **Require a pull request before merging** (repo một người: để Required approvals = 0).
- ☑ **Require status checks to pass** → Add checks: `verify`, `build-test`, `gitleaks`.
  Tên check chỉ hiện trong danh sách sau khi workflow đã chạy ít nhất một lần.

Từ đây `git push origin main` sẽ bị từ chối — mọi thay đổi đi qua nhánh + PR.

## Kiểm tra hoàn thành M0.5

- [ ] PR có lỗi lint/test → CI đỏ; sửa → xanh (bài tập bên dưới).
- [ ] Merge vào `main` → FE và BE tự cập nhật.
- [ ] URL FE công khai hiện "Máy chủ: hoạt động".
- [ ] Không có secret trong repo (`secret-scan` xanh).

**Bài tập**: tạo nhánh, sửa `frontend/src/app/shared/reactivity/inject-delayed-flag.spec.ts` cho `expect(flag()).toBe(true)` thành `false`, mở PR → xem `frontend-ci` đỏ và không merge được → sửa lại → xanh → merge.

---

## Rollback

Ưu tiên theo thứ tự:

1. **Revert bằng git (chuẩn nhất)**: `git revert <sha>` trên nhánh mới → PR → merge. CI/CD deploy bản đã sửa, lịch sử rõ ràng.
2. **Khẩn cấp, cần nhanh**:
   - Render → service → **Events** → chọn lần deploy trước → **Rollback**.
   - Cloudflare → Workers → `bodyatlas` → **Deployments** → chọn phiên bản trước → **Rollback**.
   Sau đó vẫn phải revert trong git, nếu không lần deploy kế tiếp sẽ đưa lỗi quay lại.
3. **Database không tự rollback**. Flyway chỉ chạy tiến. Vì vậy thay đổi schema phải **tương thích ngược**:
   - Thêm cột mới (cho phép null hoặc có default) ở lần phát hành này; code mới dùng cột mới.
   - Xoá/đổi tên cột cũ ở lần phát hành **sau**, khi chắc chắn không còn code nào dùng.
   - Như vậy rollback code về bản trước vẫn chạy được với schema mới.
   - Không bao giờ sửa file migration đã chạy (Flyway báo lỗi checksum và BE không khởi động).

## Đánh dấu phiên bản

Mỗi lần phát hành có ý nghĩa, gắn tag theo [SemVer](https://semver.org/lang/vi/) `v0.MINOR.PATCH`:

```bash
git switch main && git pull
git tag -a v0.1.0 -m "M0.5: CI/CD và deploy"
git push origin v0.1.0
```

- Tăng MINOR khi xong một milestone (M1 → `v0.2.0`), PATCH khi sửa lỗi.
- Lên `v1.0.0` khi chủ đề đầu tiên hoàn chỉnh và đã được duyệt nội dung.

## Giới hạn gói miễn phí cần biết

- **Render Free**: ngủ sau ~15 phút không có request, thức dậy mất ~1 phút; RAM 512 MB, CPU yếu → khởi động Spring chậm hơn máy bạn nhiều.
- **Neon Free**: compute tự tạm dừng khi rảnh, lần truy vấn đầu chậm thêm chút.
- Gói và giới hạn thay đổi theo thời gian: kiểm tra trang giá chính thức trước khi dựa vào.

## Xử lý sự cố

| Triệu chứng | Nguyên nhân thường gặp |
|---|---|
| Render log `OutOfMemoryError` / bị kill | RAM 512 MB không đủ → xem lại `JAVA_TOOL_OPTIONS` trong `backend/Dockerfile` |
| Render deploy thất bại vì health check | Spring khởi động quá lâu trên CPU 0.1; xem log thời gian `Started ... in N seconds` |
| `FlywayValidateException ... checksum mismatch` | Đã sửa file migration cũ → hoàn tác, tạo file migration mới |
| `Connection refused` / `SSL` khi kết nối DB | Sai `SPRING_DATASOURCE_URL`, thiếu `?sslmode=require` |
| Console FE: `blocked by CORS policy` | FE vẫn gọi thẳng onrender.com → bản FE cũ (trước M3) hoặc `apiBaseUrl` không rỗng |
| Render log: `JWT_SECRET` ... từ chối khởi động | Chưa đặt `JWT_SECRET` trên Render (bước 4) |
| POST trả 403 `/problems/csrf` | Thiếu cookie `XSRF-TOKEN`; xoá cookie site rồi tải lại trang |
| Cloudflare build: `missing a previews block` | `wrangler.jsonc` thiếu `"previews": {}` (đã thêm ở M3) |
| Job `deploy` bị bỏ qua (skipped) | Chưa đặt variable `DEPLOY_ENABLED=true`, hoặc commit không đổi `backend/` |
| Smoke test hết thời gian ở bước "đúng commit" | Render build lỗi (xem tab Logs của Render) hoặc build lâu hơn 10 phút |
