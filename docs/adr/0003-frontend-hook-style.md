# ADR 0003: Frontend Angular theo "hook style" và signal-first

- Trạng thái: Đã chấp nhận
- Ngày: 2026-12-14

## Bối cảnh

Chủ dự án quen Angular nhưng thích phong cách custom hook của React. Angular 22 đã có đủ
công cụ để viết theo hướng đó: `inject()`, signals, `effect`, `resource`/`httpResource` (stable),
Signal Forms (stable), zoneless và OnPush mặc định.

## Quyết định

### 1. Logic có trạng thái viết thành hàm `injectXxx()` ("hook")

```ts
// features/system-status/inject-backend-health.ts
export function injectBackendHealth() {
  const { apiBaseUrl } = inject(APP_CONFIG);
  const health = httpResource<HealthResponse>(() => `${apiBaseUrl}/actuator/health`);
  const status = computed(() => /* ... */);
  return { status, reload: () => health.reload() };
}

// component chỉ hiển thị
export class BackendStatusBadge {
  protected readonly health = injectBackendHealth();
}
```

| React | Angular 22 |
|---|---|
| `useState` | `signal()` |
| `useMemo` | `computed()` |
| `useEffect` + cleanup | `effect((onCleanup) => ...)` |
| custom hook `useX()` | hàm `injectX()` gọi trong field initializer |
| React Query / SWR | `httpResource()` / `resource()` |
| Context | `InjectionToken` + `provideXxx()` |

Khác React: hook Angular chỉ chạy **một lần** khi tạo component (không chạy lại mỗi render),
nên không có "rules of hooks" hay dependency array — signal tự theo dõi phụ thuộc.

Khi nào vẫn dùng service (`@Service()` / `@Injectable`)? Khi cần **trạng thái dùng chung** giữa
nhiều component (ví dụ user đang đăng nhập). Hook cho trạng thái riêng của từng component.

### 2. Các phong cách hiện đại khác áp dụng

| Truyền thống | Hiện đại (dự án dùng) |
|---|---|
| NgModule | Standalone + `provideXxx()` trong `app.config.ts` |
| zone.js | Zoneless (mặc định) |
| `ChangeDetectionStrategy.Default` | OnPush (mặc định từ v22) |
| `@Input()` / `@Output()` / `@ViewChild` | `input()`, `output()`, `model()`, `viewChild()` |
| constructor injection | `inject()` |
| `*ngIf`, `*ngFor` | `@if`, `@for`, `@switch`, `@let` |
| `@HostBinding`, `@HostListener` | `host: {}` trong decorator |
| Observable + subscribe + unsubscribe | signal + `httpResource`; RxJS chỉ khi thật sự cần luồng sự kiện |
| Reactive Forms | Signal Forms |
| NgRx store cho mọi thứ | signal trong hook/service; cân nhắc NgRx SignalStore khi phức tạp |
| `app.component.ts` | style guide 2025: `app.ts` |
| Karma + Jasmine | Vitest |
| Module được eager load | `loadComponent` + `export default` (lazy) |
| Import `environment` khắp nơi | `APP_CONFIG` token, chỉ `app.config.ts` biết `environment` |

ESLint được cấu hình để **cấm** cách cũ (`prefer-inject`, `prefer-signals`, `prefer-control-flow`...).

### 3. Cấu trúc thư mục

```
src/app/
├── core/       singleton toàn app (config, interceptor, auth)
├── shared/     tái sử dụng, không biết nghiệp vụ (reactivity helpers, UI cơ bản)
└── features/   theo tính năng; mỗi feature chứa hook + component + test
```

## Hệ quả

- Component nhỏ, dễ test; logic test được qua `TestBed.runInInjectionContext(() => injectX())`.
- App zoneless: trong test dùng `TestBed.tick()` để chạy effect; `whenStable()` chờ cả HTTP đang treo.
- Tài liệu/StackOverflow cũ (NgModule, zone.js) cần "dịch" sang cách mới.
