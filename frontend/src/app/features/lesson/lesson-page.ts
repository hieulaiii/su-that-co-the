import { Component, computed, effect, inject, input, untracked } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { injectCatalog, injectLesson } from '../../core/content/inject-content';
import { injectRecentLessons } from '../../core/progress/inject-recent-lessons';
import { injectLearningProgress } from '../../core/progress/learning-progress';
import { injectAuth } from '../../core/auth/auth-store';
import { RouteStepper } from '../interactive/route/route-stepper';
import { StatePanel } from '../interactive/state/state-panel';
import { RhythmChart } from '../interactive/rhythm/rhythm-chart';
import { InsulinMap } from '../interactive/insulin/insulin-map';
import { GlucoseGauge } from '../interactive/glucose/glucose-gauge';
import { FastingExplorer } from '../interactive/fasting/fasting-explorer';
import { StomachWall } from '../interactive/stomach/stomach-wall';
import { UrateBalance } from '../interactive/urate/urate-balance';
import { LdlLifetime } from '../interactive/ldl/ldl-lifetime';
import { CalorieFunnel } from '../interactive/calorie/calorie-funnel';
import { SliderModel } from '../interactive/slider-model';
import { Quiz } from './quiz';

/** Trang bài học: /hoi/:slug — `slug` đến thẳng từ route nhờ withComponentInputBinding. */
@Component({
  selector: 'app-lesson-page',
  imports: [
    RouterLink,
    SliderModel,
    RouteStepper,
    StatePanel,
    RhythmChart,
    InsulinMap,
    GlucoseGauge,
    FastingExplorer,
    StomachWall,
    UrateBalance,
    LdlLifetime,
    CalorieFunnel,
    Quiz,
  ],
  templateUrl: './lesson-page.html',
  styleUrl: './lesson-page.scss',
})
export default class LessonPage {
  readonly slug = input<string>();

  protected readonly lesson = injectLesson(this.slug);
  /** Bài học hiện tại hoặc undefined (đang tải / lỗi). Không gọi lesson.value() trực tiếp: lỗi sẽ ném exception. */
  protected readonly current = computed(() =>
    this.lesson.hasValue() ? this.lesson.value() : undefined,
  );
  protected readonly catalog = injectCatalog();
  private readonly recent = injectRecentLessons();
  private readonly title = inject(Title);
  private readonly auth = injectAuth();
  private readonly progress = injectLearningProgress();

  /** Các chữ của câu hỏi, để tiêu đề hiện lần lượt từng chữ (CSS lo phần chuyển động) */
  protected readonly words = computed(() => this.current()?.question.split(/\s+/) ?? []);

  protected readonly systemName = computed(() => {
    const system = this.current()?.system;
    return system ? this.catalog.systemNames().get(system) : undefined;
  });

  /** Các câu hỏi khác cùng hệ cơ quan, để gợi ý đọc tiếp. */
  protected readonly related = computed(() => {
    const lesson = this.current();
    const questions = this.catalog.value()?.questions ?? [];
    return lesson
      ? questions.filter((q) => q.system === lesson.system && q.slug !== lesson.slug).slice(0, 4)
      : [];
  });

  constructor() {
    effect(() => {
      const lesson = this.current();
      if (!lesson) return;
      this.title.setTitle(`${lesson.question} | BodyAtlas`);
      this.recent.remember({ slug: lesson.slug, question: lesson.question });
    });

    // Ghi "đã đọc" lên server. Chạy lại khi đổi bài hoặc khi vừa đăng nhập; gọi lặp không sao (PUT idempotent).
    effect(() => {
      const slug = this.current()?.slug;
      if (slug && this.auth.status() === 'signed-in') {
        untracked(() => this.progress.markRead(slug));
      }
    });
  }
}
