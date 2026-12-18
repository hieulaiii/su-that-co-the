import { Component, computed, effect, inject, input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { injectCatalog, injectLesson } from '../../core/content/inject-content';
import { injectRecentLessons } from '../../core/progress/inject-recent-lessons';
import { SliderModel } from '../interactive/slider-model';
import { Quiz } from './quiz';

/** Trang bài học: /hoi/:slug — `slug` đến thẳng từ route nhờ withComponentInputBinding. */
@Component({
  selector: 'app-lesson-page',
  imports: [RouterLink, SliderModel, Quiz],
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
  }
}
