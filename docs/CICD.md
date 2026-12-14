# M0.5: CI/CD và deploy miễn phí

> Đặt file này tại `docs/CICD.md`, cùng chỗ với `docs/SPEC.md`. Làm milestone này ngay sau M0, **trước khi làm tính năng**. Quy tắc chung: lập kế hoạch ngắn và chờ duyệt trước khi sửa nhiều file; giải thích từng file được tạo để chủ dự án học.

## 1. Mục tiêu

- Mỗi Pull Request tự động chạy lint, test, build cho cả FE và BE.
- Merge vào `main` thì tự động deploy lên môi trường chạy thật miễn phí.
- Có smoke test sau deploy và cách rollback.
- Chủ dự án chưa từng làm CI/CD, nên ưu tiên cấu hình **đơn giản, dễ đọc, có chú thích**, không tối ưu sớm.

## 2. Luồng

```
feature branch → push → Pull Request
  → CI: frontend-ci + backend-ci (lint, test, build)
  → CI xanh + tự review diff → merge vào main
  → CD: FE deploy (hosting tĩnh), BE build Docker và deploy, Flyway migrate khi BE khởi động
  → smoke test: /actuator/health và trang chủ
  → lỗi thì rollback về bản trước
```

## 3. Hạ tầng đề xuất (miễn phí, kiểm tra lại gói trước khi đăng ký)

| Phần | Lựa chọn | Ghi chú |
|---|---|---|
| Code + CI | GitHub + GitHub Actions | Repo private có hạn mức phút mỗi tháng |
| Frontend | Cloudflare Pages, Netlify hoặc Vercel (chọn một) | Build ra file tĩnh, tự deploy khi `main` đổi |
| Backend | Render, web service dạng Docker | Gói free tự ngủ sau thời gian không dùng; lần gọi đầu sau khi ngủ chậm |
| Database | Neon hoặc Supabase (chọn một) | **Không dùng Postgres miễn phí của Render** vì có hạn sử dụng |
| Giám sát (tùy chọn) | Sentry free, UptimeRobot | Làm sau |

Nếu RAM miễn phí (khoảng 512 MB) không đủ cho Spring Boot, đề xuất lại phương án khác trước khi tự ý đổi, kèm lý do.

## 4. Việc cần làm

### 4.1 Chuẩn bị repo

- [ ] `.gitignore` đầy đủ (node_modules, target, .env, file IDE).
- [ ] `.env.example` liệt kê biến môi trường cần có (không chứa giá trị thật).
- [ ] BE: thêm Spring Boot Actuator, mở `/actuator/health`. Chỉ mở các endpoint thật sự cần.
- [ ] BE: mọi cấu hình nhạy cảm đọc từ biến môi trường: `DATABASE_URL` (hoặc `SPRING_DATASOURCE_URL/USERNAME/PASSWORD`), `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`.
- [ ] FE: địa chỉ API lấy từ file environment, không ghi cứng. Có cấu hình riêng cho local và production.
- [ ] Hướng dẫn chạy local bằng `docker compose up` trong README.

### 4.2 Dockerfile cho backend (`backend/Dockerfile`)

Build nhiều tầng. Mẫu tham khảo, hãy điều chỉnh theo cấu trúc dự án:

```dockerfile
# Tầng 1: build jar
FROM maven:3-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q dependency:go-offline
COPY src ./src
RUN mvn -q -DskipTests package

# Tầng 2: chỉ chứa JRE và jar
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
# Giới hạn bộ nhớ vì gói miễn phí ít RAM; cổng lấy từ biến PORT của nền tảng
ENV JAVA_TOOL_OPTIONS="-Xmx300m -XX:+UseSerialGC"
EXPOSE 8080
CMD ["sh", "-c", "java -Dserver.port=${PORT:-8080} -jar app.jar"]
```

Yêu cầu: chạy được cả local lẫn trên nền tảng; không chạy bằng root nếu làm được; có `.dockerignore`.

### 4.3 Workflow CI cho backend (`.github/workflows/backend-ci.yml`)

Mẫu tham khảo:

```yaml
name: backend-ci
on:
  pull_request:
    paths: ["backend/**"]
  push:
    branches: [main]
    paths: ["backend/**"]

jobs:
  test:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: backend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "21"
          cache: maven
      # Testcontainers dùng Docker có sẵn trên runner
      - run: mvn -B verify
```

(Dùng phiên bản action mới nhất đang ổn định khi triển khai, kiểm tra lại các số phiên bản ở trên.)

### 4.4 Workflow CI cho frontend (`.github/workflows/frontend-ci.yml`)

```yaml
name: frontend-ci
on:
  pull_request:
    paths: ["frontend/**"]
  push:
    branches: [main]
    paths: ["frontend/**"]

jobs:
  build-test:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: frontend/package-lock.json
      - run: npm ci
      - run: npm run lint
      - run: npm test -- --watch=false --browsers=ChromeHeadless
      - run: npm run build
```

Điều chỉnh lệnh test theo công cụ test thực tế của dự án.

### 4.5 Deploy (CD)

- **Frontend:** kết nối repo với nền tảng hosting tĩnh, thư mục `frontend`, lệnh build `npm run build`, thư mục output theo Angular hiện tại. Ghi lại các bước vào `docs/DEPLOY.md`.
- **Backend:** tạo web service từ `backend/Dockerfile` trên Render, khai báo biến môi trường trên giao diện nền tảng. Đề xuất cách chỉ deploy **sau khi CI xanh** (tùy chọn của nền tảng, hoặc gọi deploy hook ở bước cuối workflow bằng secret `RENDER_DEPLOY_HOOK_URL` trong GitHub Secrets). Giải thích hai cách và đề xuất một.
- **Database:** tạo project trên Neon hoặc Supabase, lấy connection string đưa vào biến môi trường của BE. Flyway tự chạy migration khi BE khởi động. Không sửa file migration cũ đã chạy.
- **CORS:** BE chỉ cho phép đúng domain của FE đã deploy.

### 4.6 Smoke test sau deploy

Thêm job (hoặc script) sau deploy: gọi `GET <BE_URL>/actuator/health` và `GET <FE_URL>/`, mong đợi HTTP 200, thử lại vài lần có chờ (backend gói miễn phí có thể đang ngủ). Fail thì workflow đỏ.

### 4.7 Bảo vệ nhánh main

Hướng dẫn chủ dự án bật trên GitHub (Claude Code chỉ hướng dẫn, không tự làm): không push thẳng vào `main`, bắt buộc PR, bắt buộc CI xanh mới merge.

### 4.8 Rollback và đánh dấu phiên bản

- Ghi trong `docs/DEPLOY.md`: cách deploy lại bản trước trên từng nền tảng.
- Quy ước gắn tag git `v0.x.y` cho mỗi lần phát hành.
- Ghi chú về migration: thay đổi schema phải tương thích ngược khi có thể (thêm cột trước, xóa cột ở lần phát hành sau).

## 5. Tiêu chí hoàn thành

- [ ] Mở PR có lỗi lint/test thì CI báo đỏ; sửa xong thì xanh.
- [ ] Merge vào `main` thì FE và BE tự cập nhật lên bản chạy thật.
- [ ] Mở URL công khai thấy trang Angular gọi được `/actuator/health` của BE.
- [ ] Không có secret nào trong repo (kiểm tra bằng cách tìm kiếm chuỗi nhạy cảm).
- [ ] `docs/DEPLOY.md` mô tả đủ để người khác tự deploy lại từ đầu.
- [ ] Chủ dự án tự làm được bài tập: cố tình làm một test fail, xem CI đỏ, rồi sửa lại.

## 6. Lưu ý

- Không dùng code, dữ liệu, tài khoản hay hạ tầng của công ty nơi chủ dự án làm việc cho dự án này.
- Không đưa secret vào repo, log hay output của workflow.
- Gói miễn phí và phiên bản các công cụ thay đổi theo thời gian: kiểm tra tài liệu chính thức khi triển khai, không dựa vào trí nhớ.
- Khi gặp lựa chọn có đánh đổi (nền tảng, cách deploy), nêu 2 phương án ngắn gọn và đề xuất một, đừng quyết một mình.
