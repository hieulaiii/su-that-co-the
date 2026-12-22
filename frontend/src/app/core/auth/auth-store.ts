import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, firstValueFrom } from 'rxjs';
import { APP_CONFIG } from '../config/app-config';
import { AuthStatus, LoginRequest, Me, RegisterRequest } from './auth.models';

/**
 * Nguồn sự thật duy nhất về "ai đang đăng nhập" ở frontend.
 *
 * Vì token là cookie httpOnly, JS KHÔNG đọc được nó → cách duy nhất để biết đã đăng nhập chưa
 * là hỏi server (GET /api/me). Store chỉ giữ thông tin hiển thị (tên, vai trò), không giữ bí mật gì.
 *
 * Là service (không phải hook) vì trạng thái này phải dùng chung cho cả app: header, trang đăng nhập,
 * sau này là trang tiến độ học. Component lấy nó qua `injectAuth()`.
 */
@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly http = inject(HttpClient);
  private readonly api = `${inject(APP_CONFIG).apiBaseUrl}/api`;

  /** undefined = chưa biết (đang hỏi server), null = khách */
  private readonly me = signal<Me | null | undefined>(undefined);

  readonly user = computed(() => this.me() ?? null);
  readonly status = computed<AuthStatus>(() => {
    const me = this.me();
    return me === undefined ? 'checking' : me === null ? 'guest' : 'signed-in';
  });

  /** Gọi 1 lần khi app khởi động. KHÔNG chặn việc hiển thị trang (backend có thể đang ngủ). */
  async refresh(): Promise<void> {
    try {
      this.me.set(await firstValueFrom(this.http.get<Me>(`${this.api}/me`)));
    } catch {
      this.me.set(null); // 401 hoặc lỗi mạng → coi như khách; nội dung công khai vẫn xem bình thường
    }
  }

  async login(request: LoginRequest): Promise<void> {
    this.me.set(await this.send(this.http.post<Me>(`${this.api}/auth/login`, request)));
  }

  async register(request: RegisterRequest): Promise<void> {
    this.me.set(await this.send(this.http.post<Me>(`${this.api}/auth/register`, request)));
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.http.post<void>(`${this.api}/auth/logout`, null));
    } finally {
      this.me.set(null); // kể cả khi request lỗi, giao diện vẫn về trạng thái khách
    }
  }

  private async send(request: Observable<Me>): Promise<Me> {
    try {
      return await firstValueFrom(request);
    } catch (error) {
      throw new AuthError(describe(error));
    }
  }
}

export const injectAuth = () => inject(AuthStore);

/** Lỗi đã được dịch sang câu tiếng Việt để hiện cho người dùng. */
export class AuthError extends Error {}

/** Backend trả ProblemDetail (RFC 9457) → ưu tiên `detail` vì server đã viết sẵn câu dễ hiểu. */
function describe(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'Không kết nối được máy chủ. Máy chủ miễn phí có thể đang khởi động, hãy thử lại sau ít phút.';
    }
    const detail = (error.error as { detail?: unknown } | null)?.detail;
    if (typeof detail === 'string' && error.status < 500) {
      return detail;
    }
  }
  return 'Có lỗi xảy ra phía máy chủ. Vui lòng thử lại.';
}
