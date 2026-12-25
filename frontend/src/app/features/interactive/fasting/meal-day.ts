import { Component, computed, input, linkedSignal } from '@angular/core';
import { FastingExplorerConfig } from '../../../core/content/content.models';
import { injectTween } from '../../../shared/motion/inject-tween';
import { DayRules, DayState, dayInsulin, daySegments, dayStats } from './fasting-model';

type Day = FastingExplorerConfig['day'];

const CHART = { w: 680, h: 170, left: 20, right: 660, top: 30, bottom: 136 } as const;
const STEPS = 96;
const STATE_TEXT: Record<DayState, string> = {
  fed: 'đang hấp thu, insulin cao',
  post: 'sau hấp thu, gan nhả đường',
  deep: 'nhịn trên 12 giờ, mỡ là chính',
};
const fmt = (h: number) => (Number.isInteger(h) ? `${h}` : h.toFixed(1).replace('.', ','));
const clock = (h: number) =>
  `${Math.floor(h)}h${h % 1 ? String(Math.round((h % 1) * 60)).padStart(2, '0') : ''}`;

/**
 * So sánh một ngày ăn: 1 bữa, 2 bữa, 3 bữa, 3 bữa kèm ăn vặt.
 * Mỗi lịch là một dải 24 giờ tô theo trạng thái; lịch đang chọn có thêm đường insulin minh hoạ
 * (biến hình khi đổi lịch) và bốn con số tính từ mô hình.
 */
@Component({
  selector: 'app-meal-day',
  templateUrl: './meal-day.html',
  styleUrl: './meal-day.scss',
})
export class MealDay {
  readonly day = input.required<Day>();

  protected readonly CHART = CHART;
  protected readonly legend = (Object.keys(STATE_TEXT) as DayState[]).map((k) => ({
    k,
    text: STATE_TEXT[k],
  }));
  protected readonly selectedId = linkedSignal(() => this.day().schedules[0]?.id);

  private readonly rules = computed<DayRules>(() => ({
    mealHours: this.day().mealHours,
    snackHours: this.day().snackHours,
    deepAfter: this.day().deepAfter,
  }));

  protected readonly rows = computed(() =>
    this.day().schedules.map((s) => ({
      ...s,
      segments: daySegments(s.events, this.rules()).map((g) => ({
        ...g,
        left: (g.from / 24) * 100,
        width: ((g.to - g.from) / 24) * 100,
      })),
      marks: s.events.map((e) => ({ ...e, left: (e.hour / 24) * 100, time: clock(e.hour) })),
    })),
  );

  protected readonly selected = computed(
    () => this.day().schedules.find((s) => s.id === this.selectedId()) ?? this.day().schedules[0],
  );

  protected readonly stats = computed(() => {
    const s = dayStats(this.selected()?.events ?? [], this.rules());
    return [
      { id: 'eat', label: 'Số lần ăn', value: `${s.eatings}` },
      { id: 'fed', label: 'Giờ đang hấp thu', value: `${fmt(s.fedHours)} giờ` },
      { id: 'gap', label: 'Khoảng không ăn dài nhất', value: `${fmt(s.longestGap)} giờ` },
      { id: 'deep', label: 'Giờ nhịn quá 12 tiếng', value: `${fmt(s.deepHours)} giờ` },
    ];
  });

  private readonly insulin = injectTween(
    computed(() => dayInsulin(this.selected()?.events ?? [], STEPS)),
    { durationMs: 600 },
  );

  protected readonly curve = computed(() => {
    const x = (h: number) => CHART.left + (h / 24) * (CHART.right - CHART.left);
    const y = (v: number) => CHART.bottom - v * (CHART.bottom - CHART.top);
    const line = this.insulin()
      .map((v, i) => `${i ? 'L' : 'M'} ${x((24 * i) / STEPS).toFixed(1)} ${y(v).toFixed(1)}`)
      .join(' ');
    return {
      line,
      area: `${line} L ${CHART.right} ${CHART.bottom} L ${CHART.left} ${CHART.bottom} Z`,
      events: (this.selected()?.events ?? []).map((e) => ({ ...e, x: x(e.hour) })),
      ticks: [0, 6, 12, 18, 24].map((h) => ({ h, x: x(h) })),
    };
  });

  protected readonly summary = computed(() => {
    const s = this.selected();
    if (!s) return '';
    const st = this.stats();
    return `${s.label}: ${st.map((x) => `${x.label.toLowerCase()} ${x.value}`).join(', ')}.`;
  });

  protected onKey(event: KeyboardEvent): void {
    const delta =
      event.key === 'ArrowDown' || event.key === 'ArrowRight'
        ? 1
        : event.key === 'ArrowUp' || event.key === 'ArrowLeft'
          ? -1
          : 0;
    if (!delta) return;
    event.preventDefault();
    const list = this.day().schedules;
    const i = list.findIndex((s) => s.id === this.selectedId());
    const next = list[(i + delta + list.length) % list.length];
    this.selectedId.set(next.id);
    (event.currentTarget as HTMLElement)
      .closest('[role="radiogroup"]')
      ?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)
      ?.focus();
  }
}
