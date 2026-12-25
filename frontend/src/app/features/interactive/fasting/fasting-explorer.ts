import { Component, input, signal } from '@angular/core';
import { FastingExplorerConfig } from '../../../core/content/content.models';
import { FastingFacts } from './fasting-facts';
import { FastingTimeline } from './fasting-timeline';
import { MealDay } from './meal-day';

/**
 * Khung bài nhịn ăn, hai phần:
 * 1. Nhịn liên tục 0-72 giờ (FastingTimeline) và các thẻ điều đã biết kèm độ mạnh bằng chứng (FastingFacts).
 *    Giờ đang chọn là một signal chung: con trượt ghi, thẻ đọc để sáng lên đúng khoảng.
 * 2. Một ngày ăn 1, 2, 3 bữa hay có ăn vặt (MealDay).
 */
@Component({
  selector: 'app-fasting-explorer',
  imports: [FastingTimeline, FastingFacts, MealDay],
  template: `
    @let c = config();
    <section class="part">
      <h3>Nhịn liên tục: chuyện gì xảy ra từ giờ 0 tới giờ {{ c.timeline.maxHours }}</h3>
      <app-fasting-timeline [timeline]="c.timeline" [(hour)]="hour" />
      <app-fasting-facts [facts]="c.timeline.facts" [topics]="c.timeline.topics" [hour]="hour()" />
    </section>
    <section class="part">
      <h3>Một ngày: 1, 2, 3 bữa hay ăn vặt</h3>
      <app-meal-day [day]="c.day" />
    </section>
    <p class="caption">{{ c.caption }}</p>
  `,
  styles: `
    :host {
      display: grid;
      gap: 1.6rem;
    }
    .part {
      display: grid;
      gap: 1rem;
    }
    h3 {
      margin: 0;
      font-size: 1.1rem;
    }
    .caption {
      margin: 0;
      font-size: 0.85rem;
      color: var(--ink-soft);
    }
  `,
})
export class FastingExplorer {
  readonly config = input.required<FastingExplorerConfig>();
  /** Giờ nhịn đang xem, dùng chung cho dòng thời gian và các thẻ */
  protected readonly hour = signal(16);
}
