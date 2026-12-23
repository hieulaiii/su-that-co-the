import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { RhythmChartConfig } from '../../../core/content/content.models';
import { injectTween } from '../../../shared/motion/inject-tween';
import { CurvePoint, hungerCurve } from './hunger-curve';

/** Khung vẽ (đơn vị SVG). Trục ngang: 0 → 24 giờ. Trục dọc: mức tương đối, KHÔNG có số. */
const W = 680;
const H = 300;
const PLOT = { left: 40, right: 650, top: 48, bottom: 240 } as const;

const x = (hour: number) => PLOT.left + (hour / 24) * (PLOT.right - PLOT.left);
const y = (level: number) => PLOT.bottom - level * (PLOT.bottom - PLOT.top);

function toPath(points: readonly CurvePoint[]): string {
  return points
    .map((p, i) => `${i ? 'L' : 'M'} ${x(p.hour).toFixed(1)} ${y(p.level).toFixed(1)}`)
    .join(' ');
}

const hourLabel = (h: number) =>
  `${Math.floor(h)}h${h % 1 ? String(Math.round((h % 1) * 60)).padStart(2, '0') : ''}`;

/**
 * Nhịp tín hiệu đói trong ngày theo lịch ăn. Chọn lịch → đường đổi theo; bật "So sánh" để thấy
 * các lịch khác mờ phía sau. Đường chỉ là hình dạng minh hoạ (xem hunger-curve.ts).
 */
@Component({
  selector: 'app-rhythm-chart',
  templateUrl: './rhythm-chart.html',
  styleUrl: './rhythm-chart.scss',
})
export class RhythmChart {
  readonly config = input.required<RhythmChartConfig>();

  protected readonly W = W;
  protected readonly H = H;
  protected readonly plot = PLOT;
  protected readonly ticks = [0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => ({
    x: x(h),
    label: `${h}h`,
  }));

  protected readonly selectedId = linkedSignal(() => this.config().schedules[0]?.id);
  protected readonly compare = signal(false);

  protected readonly schedule = computed(() =>
    this.config().schedules.find((s) => s.id === this.selectedId()),
  );

  /** Điểm của đường đang chọn. Số điểm luôn như nhau (mỗi 10 phút) nên nội suy được giữa hai lịch. */
  private readonly points = computed(() => hungerCurve(this.schedule()?.meals ?? []));
  /** Chỉ nội suy trục dọc: đường "biến hình" từ lịch cũ sang lịch mới thay vì nhảy cóc. */
  private readonly levels = injectTween(
    computed(() => this.points().map((p) => p.level)),
    { durationMs: 600 },
  );

  protected readonly curve = computed(() => {
    const hours = this.points();
    const line = toPath(this.levels().map((level, i) => ({ hour: hours[i].hour, level })));
    return { line, area: `${line} L ${x(24)} ${PLOT.bottom} L ${x(0)} ${PLOT.bottom} Z` };
  });

  protected readonly others = computed(() =>
    this.config()
      .schedules.filter((s) => s.id !== this.selectedId())
      .map((s) => ({ id: s.id, path: toPath(hungerCurve(s.meals)) })),
  );

  protected readonly meals = computed(() =>
    (this.schedule()?.meals ?? []).map((m) => ({ hour: m, x: x(m), label: hourLabel(m) })),
  );

  protected readonly summary = computed(() => {
    const s = this.schedule();
    if (!s) return '';
    const times = s.meals.map(hourLabel).join(', ');
    return `Biểu đồ minh hoạ ${this.config().signal} trong ngày với lịch ${s.label.toLowerCase()} (ăn lúc ${times}): tín hiệu dâng lên trước mỗi bữa và giảm nhanh sau khi ăn.`;
  });

  protected select(id: string): void {
    this.selectedId.set(id);
  }

  protected onKey(event: KeyboardEvent): void {
    const delta =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0;
    if (!delta) return;
    event.preventDefault();
    const list = this.config().schedules;
    const index = list.findIndex((s) => s.id === this.selectedId());
    const next = list[(index + delta + list.length) % list.length];
    this.select(next.id);
    (event.currentTarget as HTMLElement)
      .closest('[role="radiogroup"]')
      ?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)
      ?.focus();
  }
}
