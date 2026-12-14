import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { provideAppConfig } from './core/config/app-config';

/**
 * Không NgModule, không zone.js: mọi thứ được cấu hình bằng các hàm `provideXxx()`.
 * - withComponentInputBinding: tham số route đi thẳng vào `input()` của component
 *   (dùng ở M1 cho /:topicSlug/:lessonSlug).
 * - HttpClient dùng Fetch API mặc định từ Angular 22.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    provideAppConfig({ apiBaseUrl: environment.apiBaseUrl }),
  ],
};
