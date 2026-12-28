import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { LdlLifetimeConfig } from '../../../core/content/content.models';
import { burdenCurve, crossAge, ldlAt, plaqueZone, riskFactor, viNumber } from './ldl-model';

/** Mặt cắt động mạch */
const ART = { w: 340, h: 300, cx: 170, cy: 142, wall: 106, intima: 82 };
/** Đồ thị gánh nặng theo tuổi */
const CH = { w: 340, h: 300, left: 44, right: 326, top: 30, bottom: 256 };

/** Vị trí hạt LDL cố định (tính theo góc, bán kính tương đối) để hình không nhảy */
const PARTICLES = Array.from({ length: 28 }, (_, i) => {
  const r = (n: number) => (((Math.sin(i * 33.1 + n * 7.7) * 43758.5453) % 1) + 1) % 1;
  return { i, angle: r(1) * Math.PI * 2, dist: 0.15 + r(2) * 0.7 };
});

/**
 * Cholesterol cả đời: chọn LDL nền do gen, món ăn, yếu tố làm mạch giữ LDL và thời điểm dùng thuốc;
 * kéo tuổi để xem mảng xơ vữa dày lên trong mặt cắt động mạch và đường gánh nặng tích luỹ chạm ngưỡng.
 * Quy tắc ở ldl-model.ts, số và chữ ở cấu hình nội dung.
 */
@Component({
  selector: 'app-ldl-lifetime',
  templateUrl: './ldl-lifetime.html',
  styleUrl: './ldl-lifetime.scss',
})
export class LdlLifetime {
  readonly config = input.required<LdlLifetimeConfig>();

  protected readonly base = linkedSignal(
    () => this.config().bases[1]?.id ?? this.config().bases[0].id,
  );
  protected readonly foods = signal<ReadonlySet<string>>(new Set());
  protected readonly risks = signal<ReadonlySet<string>>(new Set());
  protected readonly treatment = linkedSignal(() => this.config().treatments[0].id);
  protected readonly age = linkedSignal(() => this.config().ages.start);

  protected readonly A = ART;
  protected readonly C = CH;

  private readonly pick = computed(() => ({
    base: this.base(),
    foods: this.foods(),
    risks: this.risks(),
    treatment: this.treatment(),
  }));

  protected readonly curve = computed(() => burdenCurve(this.config(), this.pick()));
  protected readonly ldlNow = computed(() => ldlAt(this.config(), this.pick(), this.age()));
  protected readonly burdenNow = computed(() => this.curve()[this.age()]);
  protected readonly ratio = computed(() => this.burdenNow() / this.config().threshold);
  protected readonly zone = computed(() => plaqueZone(this.burdenNow(), this.config().threshold));
  protected readonly cross = computed(() => crossAge(this.curve(), this.config().threshold));
  protected readonly inflamed = computed(() => riskFactor(this.config(), this.pick()) > 1);

  /** Mảng xơ vữa: lòng mạch thu nhỏ và lệch sang phải, để lại mảng vàng hình lưỡi liềm bên trái */
  protected readonly lumen = computed(() => {
    const plaque = (58 * Math.min(this.ratio(), 1.3)) / 1.3;
    return { r: ART.intima - plaque / 2, cx: ART.cx + plaque / 2, plaque };
  });

  protected readonly particles = computed(() => {
    const l = this.lumen();
    const n = Math.min(PARTICLES.length, Math.round(this.ldlNow() * 4));
    return PARTICLES.slice(0, n).map((p) => ({
      i: p.i,
      x: l.cx + Math.cos(p.angle) * p.dist * (l.r - 6),
      y: ART.cy + Math.sin(p.angle) * p.dist * (l.r - 6),
    }));
  });

  /** Tế bào viêm (đại thực bào) rải trong mảng xơ vữa khi có yếu tố nguy cơ */
  protected readonly macrophages = computed(() => {
    const plaque = this.lumen().plaque;
    if (!this.inflamed() || plaque < 10) return [];
    const x = ART.cx - ART.intima + plaque / 2;
    return [-0.5, -0.2, 0.15, 0.45].map((t, i) => ({
      i,
      x: x + (i % 2 ? 4 : -4),
      y: ART.cy + t * (ART.intima - 10),
    }));
  });

  /** Thang dọc của đồ thị: đủ chứa ngưỡng và đường cao nhất */
  private readonly yMax = computed(() =>
    Math.max(this.config().threshold * 1.5, this.curve()[this.curve().length - 1] * 1.05),
  );
  private x(age: number): number {
    return CH.left + ((CH.right - CH.left) * age) / this.config().ages.max;
  }
  private y(b: number): number {
    return CH.bottom - ((CH.bottom - CH.top) * Math.min(b, this.yMax())) / this.yMax();
  }

  protected readonly path = computed(() =>
    this.curve()
      .map((b, age) => `${age ? 'L' : 'M'}${this.x(age).toFixed(1)} ${this.y(b).toFixed(1)}`)
      .join(' '),
  );
  protected readonly thresholdY = computed(() => this.y(this.config().threshold));
  protected readonly marker = computed(() => ({
    x: this.x(this.age()),
    y: this.y(this.burdenNow()),
  }));
  protected readonly ticks = computed(() =>
    [0, 20, 40, 60, 80]
      .filter((a) => a <= this.config().ages.max)
      .map((a) => ({ a, x: this.x(a) })),
  );

  protected readonly ldlText = computed(() => viNumber(this.ldlNow()));
  protected readonly crossText = computed(() => {
    const c = this.cross();
    return c === null
      ? this.config().noCrossText
      : this.config().crossText.replace('{age}', String(c));
  });
  protected readonly verdict = computed(() => this.config().verdicts[this.zone()]);
  protected readonly notes = computed(() =>
    this.config()
      .foods.filter((f) => this.foods().has(f.id) && f.note)
      .map((f) => f.note as string),
  );
  protected readonly selectedHow = computed(
    () => this.config().treatments.find((t) => t.id === this.treatment())?.how ?? '',
  );

  protected readonly arterySummary = computed(
    () =>
      `Mặt cắt động mạch ở tuổi ${this.age()}: LDL khoảng ${this.ldlText()} mmol/L, ` +
      `mảng xơ vữa chiếm ${Math.round(Math.min(this.ratio(), 1.3) * 50)}% thành trong` +
      `${this.inflamed() ? ', có viêm' : ''}.`,
  );
  protected readonly chartSummary = computed(
    () => `Đồ thị gánh nặng LDL tích luỹ theo tuổi. ${this.crossText()}`,
  );

  protected toggle(set: 'foods' | 'risks', id: string): void {
    this[set].update((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  protected onAge(event: Event): void {
    this.age.set(Number((event.target as HTMLInputElement).value));
  }
}
