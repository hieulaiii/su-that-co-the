import {
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
  HttpXsrfTokenExtractor,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, defer, last, switchMap } from 'rxjs';
import { APP_CONFIG } from '../config/app-config';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Đảm bảo mọi request GHI (POST/PUT/DELETE) tới /api đều có header X-XSRF-TOKEN.
 *
 * Angular đã có sẵn cơ chế XSRF: đọc cookie `XSRF-TOKEN` rồi gắn header `X-XSRF-TOKEN`.
 * Nhưng cookie đó chỉ có SAU KHI server gửi về. Lần POST đầu tiên của một khách mới
 * (ví dụ nộp quiz ngay khi mở trang) sẽ không có cookie → server trả 403.
 *
 * Interceptor này lấp chỗ hở: nếu chưa có token thì gọi GET /api/auth/csrf trước
 * (server đặt cookie), rồi gắn header và gửi request thật.
 */
export const csrfInterceptor: HttpInterceptorFn = (req, next) => {
  const { apiBaseUrl } = inject(APP_CONFIG);
  const tokens = inject(HttpXsrfTokenExtractor);

  if (SAFE_METHODS.has(req.method) || !req.url.startsWith(`${apiBaseUrl}/api/`)) {
    return next(req);
  }

  const withToken = (): Observable<HttpEvent<unknown>> => {
    const token = tokens.getToken();
    return next(token ? req.clone({ setHeaders: { 'X-XSRF-TOKEN': token } }) : req);
  };

  if (tokens.getToken()) {
    return withToken();
  }
  return fetchCsrfCookie(next, apiBaseUrl).pipe(switchMap(withToken));
};

/** Gọi thẳng `next` (không qua HttpClient) để không lặp lại chuỗi interceptor. */
function fetchCsrfCookie(next: HttpHandlerFn, apiBaseUrl: string): Observable<unknown> {
  return defer(() => next(new HttpRequest('GET', `${apiBaseUrl}/api/auth/csrf`))).pipe(
    // next() phát nhiều sự kiện (Sent, Response...). last() = chờ request XONG HẲN mới đi tiếp,
    // nếu không request thật có thể bị gửi trước khi cookie kịp đặt.
    last(),
  );
}
