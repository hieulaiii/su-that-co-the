/** Khớp với `MeView` ở backend. Không có token: token nằm trong cookie httpOnly, JS không thấy được. */
export interface Me {
  readonly id: number;
  readonly email: string;
  readonly displayName: string;
  readonly roles: readonly string[];
}

export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}

export interface RegisterRequest extends LoginRequest {
  readonly displayName: string;
}

/**
 * - `checking`: đang hỏi server /api/me (lúc mở trang; Render ngủ có thể mất ~1 phút)
 * - `guest`: chưa đăng nhập
 * - `signed-in`: đã đăng nhập
 */
export type AuthStatus = 'checking' | 'guest' | 'signed-in';
