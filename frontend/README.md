# BodyAtlas — Frontend

Angular 22: standalone, zoneless, OnPush mặc định, signals, `httpResource`, Vitest.
Quy ước code: xem [CLAUDE.md](CLAUDE.md) và [docs/adr/0003](../docs/adr/0003-frontend-hook-style.md).

| Lệnh              | Việc                                                                  |
| ----------------- | --------------------------------------------------------------------- |
| `npm start`       | Dev server http://localhost:4200, proxy `/api`, `/actuator` → `:8080` |
| `npm run test:ci` | Chạy unit test một lần (Vitest)                                       |
| `npm test`        | Vitest chế độ watch                                                   |
| `npm run lint`    | ESLint (angular-eslint)                                               |
| `npm run format`  | Prettier                                                              |
| `npm run build`   | Build production vào `dist/bodyatlas/browser`                         |
