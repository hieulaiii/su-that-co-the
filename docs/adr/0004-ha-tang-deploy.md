# ADR 0004: Hạ tầng deploy miễn phí và cách kích hoạt deploy

- Trạng thái: Đã chấp nhận
- Ngày: 2026-12-15

## Bối cảnh

Cần môi trường chạy thật miễn phí, tự deploy khi merge vào `main`, chỉ deploy code đã qua CI.

## Quyết định

| Phần | Chọn | Lý do |
|---|---|---|
| Frontend | **Cloudflare Workers Static Assets** | Cloudflare khuyến nghị cho dự án mới (Pages vẫn chạy nhưng tính năng mới chỉ có trên Workers). Băng thông file tĩnh miễn phí, CDN toàn cầu, chế độ SPA có sẵn |
| Backend | **Render**, web service Docker, gói Free | Chạy được Dockerfile có sẵn, không cần viết lại cấu hình |
| Database | **Neon** | PostgreSQL thuần (Flyway, `unaccent`, sau này `pgvector`), gói Free không hết hạn. Không dùng Postgres Free của Render vì có hạn sử dụng |

### Kích hoạt deploy backend: deploy hook (đã chọn) vs auto-deploy

- **A. Auto-deploy của Render** (đợi CI checks xong): ít cấu hình, nhưng smoke test phải đặt ở workflow khác và không biết lúc nào deploy xong.
- **B. Deploy hook gọi từ GitHub Actions** (chọn): luồng `verify → deploy → smoke test` nằm trong một file `backend-ci.yml`; lỗi ở bước nào thì đỏ đúng bước đó. Smoke test so `RENDER_GIT_COMMIT` qua `/actuator/info` với `github.sha` nên biết chắc bản mới đã lên.

Frontend dùng Git integration của Cloudflare (tự build khi `main` đổi). Không cần cổng CI riêng vì `main` được bảo vệ: chỉ nhận code qua PR có CI xanh.

### Cấu hình theo môi trường

| Môi trường | Gọi BE thế nào | Cấu hình |
|---|---|---|
| `ng serve` | cùng origin, `proxy.conf.json` | `environment.development.ts` |
| docker compose | cùng origin, nginx proxy | `environment.docker.ts` (`--configuration production,docker`) |
| Production | khác domain → cần CORS | `environment.ts` + `CORS_ALLOWED_ORIGINS` trên Render |

## Hệ quả

- Lần gọi đầu sau khi BE ngủ mất ~1 phút → FE có trạng thái "Đang đánh thức máy chủ…".
- Nếu Spring Boot không vừa 512 MB RAM / 0.1 CPU của Render Free, phải đánh giá lại (Koyeb, Fly.io, hoặc gói trả phí) — quyết định lúc đó, kèm số đo thực tế.
