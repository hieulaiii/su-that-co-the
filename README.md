# BodyAtlas

Web tiếng Việt giải thích cơ chế cơ thể người bằng mô hình tương tác.
Đặc tả: [docs/SPEC.md](docs/SPEC.md) · CI/CD: [docs/CICD.md](docs/CICD.md) · Deploy: [docs/DEPLOY.md](docs/DEPLOY.md) · Quyết định thiết kế: [docs/adr/](docs/adr/)

| Phần | Công nghệ |
|---|---|
| Frontend | Angular 22 (zoneless, signals, httpResource, Vitest) |
| Backend | Java 21, Spring Boot 4.2, Spring Modulith, Flyway |
| Database | PostgreSQL 17 |

## Chạy nhanh bằng Docker

Cần Docker Desktop.

```bash
docker compose up --build
```

- Frontend: http://localhost:4200 (góc trên bên phải hiện "Máy chủ: hoạt động")
- Backend health: http://localhost:8080/actuator/health

## Chạy để phát triển

**Backend** (cần JDK 21, Maven, Docker):

```bash
cd backend
mvn verify                 # unit test + integration test (Testcontainers tự dựng Postgres)
mvn spring-boot:test-run   # chạy app với Postgres tạm do Testcontainers dựng
```

**Frontend** (cần Node 22):

```bash
cd frontend
npm ci
npm start          # http://localhost:4200, proxy /api và /actuator sang :8080
npm run test:ci    # Vitest
npm run lint
```

## Cấu trúc

```
backend/    Spring Boot, package dev.laihieudev.bodyatlas
frontend/   Angular
docs/       SPEC, CICD, ADR
.github/    CI workflows, Dependabot
```
