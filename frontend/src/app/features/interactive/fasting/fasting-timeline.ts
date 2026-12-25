import { Component, computed, input, model, signal } from '@angular/core';
import { FastingExplorerConfig, FastingSeries } from '../../../core/content/content.models';
import { sample, spanAt, valueAt } from './fasting-model';

type Timeline = FastingExplorerConfig['timeline'];

const G = { w: 680, h: 300, left: 44, right: 660, top: 46, bottom: 262, band: 18 } as const;
const STEPS = 144;
const levelWord = (v: number) => (v < 0.2 ? 'thấp' : v < 0.5 ? 'vừa' : v < 0.8 ? 'cao' : 'rất cao');

/**
 * Dòng thời gian nhịn ăn 0-72 giờ: kéo con trượt (hoặc bấm mốc) để xem cơ thể đang ở giai đoạn nào,
 * và insulin, glycogen gan, mỡ, ketone, hormone tăng trưởng ra sao tại giờ đó.
 * Giờ hiện tại là `model()` để khung cha chia sẻ cho phần thẻ điều đã biết.
 */
@Component({
  selector: 'app-fasting-timeline',
  templateUrl: './fasting-timeline.html',
  styleUrl: './fasting-timeline.scss',
})
export class FastingTimeline {
  readonly timeline = input.required<Timeline>();
  readonly hour = model(0);

  protected readonly G = G;
  /** Đường nào đang tắt (bấm chú thích để ẩn/hiện) */
  protected readonly hidden = signal<ReadonlySet<string>>(new Set());

  private readonly x = (h: number) => G.left + (h / this.timeline().maxHours) * (G.right - G.left);
  private readonly y = (v: number) => G.bottom - v * (G.bottom - G.top);

  protected readonly stage = computed(() => spanAt(this.timeline().stages, this.hour()));

  protected readonly bands = computed(() =>
    this.timeline().stages.map((s, i) => ({
      ...s,
      i,
      x: this.x(s.from),
      width: this.x(s.to) - this.x(s.from),
      mid: (this.x(s.from) + this.x(s.to)) / 2,
    })),
  );

  protected readonly ticks = computed(() =>
    [0, 4, 12, 24, 48, this.timeline().maxHours].map((h, i, all) => ({
      h,
      x: this.x(h),
      label: `${h} giờ`,
      // Mốc 4 giờ đứng sát mốc 0: trên màn hẹp chỉ giữ vạch, ẩn chữ để khỏi chồng nhau.
      minor: h === 4,
      // Chữ ở hai đầu neo vào trong để không bị cắt ở mép SVG.
      anchor: i === 0 ? 'start' : i === all.length - 1 ? 'end' : 'middle',
    })),
  );

  protected readonly lines = computed(() => {
    const max = this.timeline().maxHours;
    return this.timeline().series.map((s) => {
      const values = sample(s.knots, max, STEPS);
      const d = values
        .map(
          (v, i) =>
            `${i ? 'L' : 'M'} ${this.x((max * i) / STEPS).toFixed(1)} ${this.y(v).toFixed(1)}`,
        )
        .join(' ');
      return { id: s.id, label: s.label, d, off: this.hidden().has(s.id) };
    });
  });

  protected readonly cursor = computed(() => {
    const h = this.hour();
    return {
      x: this.x(h),
      dots: this.timeline()
        .series.filter((s) => !this.hidden().has(s.id))
        .map((s) => ({ id: s.id, y: this.y(valueAt(s.knots, h)) })),
    };
  });

  /** Thanh tỉ lệ (đường / mỡ, kho / gan tự làm), làm tròn 5% để không giả vờ chính xác */
  protected readonly splits = computed(() =>
    this.timeline().splits.map((sp) => {
      const series = this.timeline().series.find((s) => s.id === sp.series);
      const high = series ? Math.round(valueAt(series.knots, this.hour()) * 20) * 5 : 0;
      const before = sp.from !== undefined && this.hour() < sp.from;
      return { ...sp, high, low: 100 - high, lowLabel: sp.low, highLabel: sp.high, before };
    }),
  );

  /** Mức của từng chuỗi bằng chữ (thấp / vừa / cao), dễ đọc hơn con số tương đối */
  protected readonly levels = computed(() =>
    this.timeline().series.map((s: FastingSeries) => ({
      id: s.id,
      label: s.label,
      word: levelWord(valueAt(s.knots, this.hour())),
    })),
  );

  protected readonly marks = computed(() => [0, 4, 12, 16, 24, 48, this.timeline().maxHours]);

  protected readonly summary = computed(() => {
    const s = this.stage();
    return `Sau ${this.hour()} giờ không ăn: ${s?.label ?? ''}. ${s?.summary ?? ''}`;
  });

  protected slide(event: Event): void {
    this.hour.set(Number((event.target as HTMLInputElement).value));
  }

  protected toggle(id: string): void {
    const next = new Set(this.hidden());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    this.hidden.set(next);
  }
}
