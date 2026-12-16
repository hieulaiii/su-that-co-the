import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { QuizQuestion } from '../../core/content/content.models';

/**
 * Kiểm tra nhanh. M1 chấm ngay trên trình duyệt để tự ôn;
 * M3 sẽ gửi đáp án lên server chấm (không tin điểm do client gửi).
 */
@Component({
  selector: 'app-quiz',
  templateUrl: './quiz.html',
  styleUrl: './quiz.scss',
})
export class Quiz {
  readonly questions = input.required<readonly QuizQuestion[]>();

  /** Đáp án đã chọn theo từng câu (null = chưa chọn); reset khi đổi bộ câu hỏi. */
  protected readonly answers = linkedSignal<(number | null)[]>(() =>
    this.questions().map(() => null),
  );
  protected readonly submitted = signal(false);
  protected readonly showMissing = signal(false);

  protected readonly score = computed(
    () => this.questions().filter((q, i) => this.answers()[i] === q.correctIndex).length,
  );

  protected readonly allAnswered = computed(() => this.answers().every((a) => a !== null));

  protected choose(questionIndex: number, optionIndex: number): void {
    if (this.submitted()) return;
    this.answers.update((current) =>
      current.map((a, i) => (i === questionIndex ? optionIndex : a)),
    );
    this.showMissing.set(false);
  }

  protected submit(): void {
    if (!this.allAnswered()) {
      this.showMissing.set(true);
      return;
    }
    this.submitted.set(true);
  }

  protected retry(): void {
    this.answers.set(this.questions().map(() => null));
    this.submitted.set(false);
  }
}
