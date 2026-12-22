import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectAuth } from '../../core/auth/auth-store';
import { injectLearningProgress } from '../../core/progress/learning-progress';

const DATE = new Intl.DateTimeFormat('vi-VN', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
});

/** /tien-do — các bài đã đọc và kết quả quiz tốt nhất, lưu trên server theo tài khoản. */
@Component({
  selector: 'app-progress-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './progress-page.html',
  styleUrl: './progress-page.scss',
})
export default class ProgressPage {
  protected readonly auth = injectAuth();
  protected readonly progress = injectLearningProgress();

  protected readonly lessons = computed(() =>
    this.progress.overview.hasValue() ? (this.progress.overview.value()?.lessons ?? []) : [],
  );
  protected readonly quizzed = computed(
    () => this.lessons().filter((l) => l.quizAttempts > 0).length,
  );

  constructor() {
    // Vào trang là lấy số mới nhất (có thể vừa làm quiz ở trang khác)
    if (this.auth.status() === 'signed-in') this.progress.overview.reload();
  }

  protected date(iso: string): string {
    return DATE.format(new Date(iso));
  }
}
