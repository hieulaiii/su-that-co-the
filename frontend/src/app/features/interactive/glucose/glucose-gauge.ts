import { Component, computed, input, linkedSignal } from '@angular/core';
import { GlucoseEffectId, GlucoseGaugeConfig } from '../../../core/content/content.models';
import {
  Duration,
  GlucoseThresholds,
  InsulinState,
  Zone,
  effectsOf,
  toMgDl,
} from './glucose-effects';

const ZONE_TEXT: Record<Zone, string> = {
  'hypo-severe': 'Hạ đường huyết nặng',
  hypo: 'Hạ đường huyết',
  normal: 'Bình thường lúc đói',
  elevated: 'Cao hơn lúc đói, chưa tới ngưỡng thận',
  spill: 'Vượt ngưỡng thận',
};

/** Vị trí cố định của các chấm, hồng cầu, giọt trong hình (khung 680 × 430). Hiện N cái đầu. */
const SUGAR = Array.from({ length: 24 }, (_, i) => ({
  x: 18 + ((i * 167) % 650),
  y: 190 + ((i * 37) % 44),
  delay: ((i * 0.53) % 3).toFixed(2),
}));
const RBC = [140, 300, 470, 620].map((x) => ({ x, y: 214 }));
const STICKERS = [
  { x: 426, y: 322 },
  { x: 452, y: 318 },
  { x: 476, y: 330 },
  { x: 414, y: 344 },
  { x: 440, y: 352 },
  { x: 466, y: 350 },
];
const URINE = [
  { x: 612, y: 118 },
  { x: 630, y: 104 },
  { x: 620, y: 130 },
  { x: 636, y: 124 },
];
const KETONES = [0, 1, 2, 3].map((i) => ({ x: 236 + i * 9, delay: (i * 0.45).toFixed(2) }));

const pct = (v: number, min: number, max: number) => ((v - min) / (max - min)) * 100;
const vn = (n: number, digits = 1) => n.toFixed(digits).replace('.', ',');

/**
 * Thang đường huyết: kéo một thanh trượt, xem bốn nơi trong cơ thể phản ứng.
 * - Não (trên trái): thanh nhiên liệu tụt khi dưới ngưỡng hạ đường huyết.
 * - Thận (trên phải): vượt ngưỡng thận thì đường và nước nhỏ giọt xuống nước tiểu.
 * - Tế bào cơ, mỡ (dưới trái): thiếu insulin thì cửa đóng, đói giữa kho đầy, ketone bay ra máu.
 * - Hồng cầu (dưới phải): kéo dài nhiều tháng thì "nhãn đường" bám lên, HbA1c tăng (phương trình ADAG).
 * Ba điều khiển: mức đường, thời gian (vài giờ / nhiều tháng), insulin (đủ / thiếu); hoặc chọn tình huống mẫu.
 */
@Component({
  selector: 'app-glucose-gauge',
  templateUrl: './glucose-gauge.html',
  styleUrl: './glucose-gauge.scss',
  host: { '[attr.data-zone]': 'effects().zone' },
})
export class GlucoseGauge {
  readonly config = input.required<GlucoseGaugeConfig>();

  protected readonly SUGAR = SUGAR;
  protected readonly RBC = RBC;
  protected readonly URINE = URINE;
  protected readonly KETONES = KETONES;
  protected readonly zoneText = ZONE_TEXT;

  /** Tình huống đang chọn; null khi người dùng tự kéo thanh trượt */
  protected readonly presetId = linkedSignal<string | null>(
    () => this.config().presets[0]?.id ?? null,
  );
  private readonly firstPreset = computed(() => this.config().presets[0]);
  protected readonly mmol = linkedSignal(() => this.firstPreset()?.mmol ?? 5);
  protected readonly duration = linkedSignal<Duration>(
    () => this.firstPreset()?.duration ?? 'hours',
  );
  protected readonly insulin = linkedSignal<InsulinState>(
    () => this.firstPreset()?.insulin ?? 'enough',
  );

  private readonly thresholds = computed<GlucoseThresholds>(() => ({
    ...this.config().thresholds,
    max: this.config().max,
  }));

  protected readonly effects = computed(() =>
    effectsOf(
      { mmol: this.mmol(), duration: this.duration(), insulin: this.insulin() },
      this.thresholds(),
    ),
  );

  protected readonly preset = computed(
    () => this.config().presets.find((p) => p.id === this.presetId()) ?? null,
  );

  protected readonly readout = computed(() => ({
    mmol: vn(this.mmol()),
    mg: toMgDl(this.mmol()),
    a1c: this.effects().a1c === null ? null : vn(this.effects().a1c!),
  }));

  /** Nền thanh trượt: các vùng tô màu theo ngưỡng, tính từ cấu hình */
  protected readonly track = computed(() => {
    const { min, max, thresholds: t } = this.config();
    const p = (v: number) => `${pct(v, min, max).toFixed(2)}%`;
    return (
      `linear-gradient(to right, var(--z-hypo-severe) 0 ${p(t.hypoSevere)}, ` +
      `var(--z-hypo) ${p(t.hypoSevere)} ${p(t.hypo)}, ` +
      `var(--z-normal) ${p(t.hypo)} ${p(t.normalTop)}, ` +
      `var(--z-elevated) ${p(t.normalTop)} ${p(t.renal)}, ` +
      `var(--z-spill) ${p(t.renal)} 100%)`
    );
  });
  protected readonly ticks = computed(() => {
    const { min, max, thresholds: t, thresholdsMg: mg } = this.config();
    const keys = ['hypoSevere', 'hypo', 'normalTop', 'renal'] as const;
    return keys.map((k) => ({ left: pct(t[k], min, max), mmol: vn(t[k]), mg: mg[k] }));
  });

  // ----- hình -----
  protected readonly picture = computed(() => {
    const e = this.effects();
    return {
      sugar: SUGAR.slice(0, e.sugarDots),
      stickers: STICKERS.slice(0, e.stickers),
      urine: URINE.slice(0, Math.ceil(e.kidneySpill * URINE.length)),
      brainWidth: 120 * e.brainFuel,
      cellWidth: 140 * e.cellFuel,
      /** độ cao mực nước tiểu trong cốc, theo lượng lọt */
      urineLevel: 3 + 43 * e.kidneySpill,
    };
  });

  protected readonly cards = computed(() => {
    const e = this.effects();
    const on: Record<GlucoseEffectId, boolean> = {
      water: e.waterLoss,
      glycation: e.glycation,
      starving: e.starving,
      brain: e.brainShort,
    };
    const order: GlucoseEffectId[] = ['water', 'glycation', 'starving', 'brain'];
    return order.map((id) => ({ id, on: on[id], ...this.config().cards[id] }));
  });

  protected readonly summary = computed(() => {
    const e = this.effects();
    const active = this.cards()
      .filter((c) => c.on)
      .map((c) => c.title.toLowerCase());
    const when = this.duration() === 'months' ? 'trung bình nhiều tháng' : 'trong vài giờ';
    return (
      `Đường huyết ${this.readout().mmol} mmol/L ${when}, ${ZONE_TEXT[e.zone].toLowerCase()}, ` +
      `insulin ${this.insulin() === 'enough' ? 'đủ' : 'thiếu'}. ` +
      (active.length ? `Đang xảy ra: ${active.join(', ')}.` : 'Không có hệ luỵ nào.')
    );
  });

  protected choose(id: string): void {
    const p = this.config().presets.find((x) => x.id === id);
    if (!p) return;
    this.presetId.set(id);
    this.mmol.set(p.mmol);
    this.duration.set(p.duration);
    this.insulin.set(p.insulin);
  }

  protected slide(event: Event): void {
    this.presetId.set(null);
    this.mmol.set(Number((event.target as HTMLInputElement).value));
  }

  protected setDuration(d: Duration): void {
    this.presetId.set(null);
    this.duration.set(d);
  }

  protected setInsulin(i: InsulinState): void {
    this.presetId.set(null);
    this.insulin.set(i);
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
    const list = this.config().presets;
    const index = Math.max(
      0,
      list.findIndex((p) => p.id === this.presetId()),
    );
    const next = list[(index + delta + list.length) % list.length];
    this.choose(next.id);
    (event.currentTarget as HTMLElement)
      .closest('[role="radiogroup"]')
      ?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)
      ?.focus();
  }
}
