import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AuthStore } from '../auth/auth-store';
import { APP_CONFIG } from '../config/app-config';

/** Khớp LessonProgressView.java */
export interface LessonProgress {
  readonly slug: string;
  readonly question: string;
  readonly firstReadAt: string;
  readonly lastReadAt: string;
  readonly quizAttempts: number;
  readonly bestScore: number | null;
  readonly bestTotal: number | null;
}

export interface ProgressOverview {
  readonly lessons: readonly LessonProgress[];
}

/**
 * Tiến độ học lưu trên SERVER (module learning), khác "Tiếp tục học" lưu tạm ở trình duyệt.
 * Khách thì không gọi gì: `overview` đứng yên (idle) cho tới khi đăng nhập.
 * Điểm quiz không cần gửi riêng: server tự lưu khi chấm (sự kiện QuizGraded).
 */
@Injectable({ providedIn: 'root' })
export class LearningProgress {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthStore);
  private readonly api = `${inject(APP_CONFIG).apiBaseUrl}/api/me/progress`;

  /** Trả undefined → httpResource không gửi request. Đăng nhập/đăng xuất → tự tải lại hoặc xoá. */
  readonly overview = httpResource<ProgressOverview>(() =>
    this.auth.status() === 'signed-in' ? this.api : undefined,
  );

  /** "Tôi vừa mở bài này". Lỗi thì bỏ qua: không đáng làm phiền người đang đọc. */
  markRead(slug: string): void {
    if (this.auth.status() !== 'signed-in') return;
    this.http.put<void>(`${this.api}/${encodeURIComponent(slug)}`, null).subscribe({
      next: () => this.overview.reload(),
      error: () => undefined,
    });
  }
}

export const injectLearningProgress = () => inject(LearningProgress);
