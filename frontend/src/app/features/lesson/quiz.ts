import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { QuizQuestion, QuizQuestionResult } from '../../core/content/content.models';
import { RouterLink } from '@angular/router';
import { injectAuth } from '../../core/auth/auth-store';
import { injectQuizCheck } from '../../core/content/inject-content';

/**
 * Kiểm tra nhanh. Trình duyệt KHÔNG biết đáp án: bài nộp gửi lên server chấm
 * (POST /api/questions/{slug}/quiz/check), server trả điểm + đáp án đúng + giải thích.
 */
@Component({
  selector: 'app-quiz',
  imports: [RouterLink],
  templateUrl: './quiz.html',
  styleUrl: './quiz.scss',
})
export class Quiz {
  readonly slug = input.required<string>();
  readonly versionId = input.required<number>();
  readonly questions = input.required<readonly QuizQuestion[]>();

  protected readonly checker = injectQuizCheck(this.slug);
  /** Server chỉ lưu kết quả cho người đã đăng nhập; báo cho họ biết điều đó. */
  private readonly auth = injectAuth();
  protected readonly signedIn = computed(() => this.auth.status() === 'signed-in');

  /** Đáp án đã chọn theo từng câu (null = chưa chọn); reset khi đổi bộ câu hỏi. */
  protected readonly answers = linkedSignal<(number | null)[]>(() =>
    this.questions().map(() => null),
  );
  protected readonly showMissing = signal(false);

  protected readonly submitted = computed(() => this.checker.result() !== null);

  /** Kết quả server tra theo id câu hỏi, để template hiển thị đúng/sai từng lựa chọn. */
  protected readonly resultById = computed(
    () =>
      new Map<number, QuizQuestionResult>(
        (this.checker.result()?.results ?? []).map((r) => [r.questionId, r]),
      ),
  );

  protected choose(questionIndex: number, optionIndex: number): void {
    if (this.submitted() || this.checker.pending()) return;
    this.answers.update((current) =>
      current.map((a, i) => (i === questionIndex ? optionIndex : a)),
    );
    this.showMissing.set(false);
  }

  protected submit(): void {
    const answers = this.answers();
    if (answers.some((a) => a === null)) {
      this.showMissing.set(true);
      return;
    }
    this.checker.check({
      versionId: this.versionId(),
      answers: this.questions().map((q, i) => ({
        questionId: q.id,
        optionIndex: answers[i] as number,
      })),
    });
  }

  protected retry(): void {
    this.answers.set(this.questions().map(() => null));
    this.checker.reset();
  }
}
