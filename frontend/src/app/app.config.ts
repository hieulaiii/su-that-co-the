import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { AuthStore } from './core/auth/auth-store';
import { csrfInterceptor } from './core/auth/csrf.interceptor';
import { provideAppConfig } from './core/config/app-config';

/**
 * Không NgModule, không zone.js: mọi thứ được cấu hình bằng các hàm `provideXxx()`.
 * - withComponentInputBinding: tham số route đi thẳng vào `input()` của component
 *   (dùng ở M1 cho /:topicSlug/:lessonSlug).
 * - withViewTransitions: đổi trang qua View Transitions API (trình duyệt chưa hỗ trợ thì đổi ngay);
 *   hiệu ứng mờ chéo nằm ở styles.scss, tắt khi người dùng chọn giảm chuyển động (M11, ADR 0015).
 * - HttpClient dùng Fetch API mặc định từ Angular 22.
 * - csrfInterceptor: bảo đảm POST nào cũng có token CSRF (M3, ADR 0007).
 * - provideAppInitializer: hỏi /api/me lúc khởi động nhưng KHÔNG await → trang hiện ngay,
 *   header cập nhật khi server trả lời (Render free có thể ngủ ~1 phút).
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding(), withViewTransitions()),
    provideHttpClient(withInterceptors([csrfInterceptor])),
    provideAppConfig({ apiBaseUrl: environment.apiBaseUrl }),
    provideAppInitializer(() => {
      void inject(AuthStore).refresh();
    }),
  ],
};
