import { InjectionToken, Provider } from '@angular/core';

/**
 * Cấu hình runtime của ứng dụng.
 *
 * Vì sao dùng InjectionToken thay vì import thẳng `environment` ở khắp nơi?
 * - Code nghiệp vụ không phụ thuộc vào file build-time → test chỉ cần provide giá trị giả.
 * - Chỉ có đúng 1 chỗ (app.config.ts) biết đến `environment`.
 */
export interface AppConfig {
  /** Gốc URL của backend. Chuỗi rỗng = cùng origin (dùng proxy khi chạy local/docker). */
  readonly apiBaseUrl: string;
}

export const APP_CONFIG = new InjectionToken<AppConfig>('APP_CONFIG');

/** Kiểu `provideXxx()` giống các API của Angular (provideRouter, provideHttpClient...). */
export function provideAppConfig(config: AppConfig): Provider {
  return { provide: APP_CONFIG, useValue: config };
}
