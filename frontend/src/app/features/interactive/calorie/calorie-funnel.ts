import { Component, computed, input, linkedSignal } from '@angular/core';
import { CalorieFunnelConfig } from '../../../core/content/content.models';
import { dayBalance, funnel, round10, signedKcal } from './calorie-model';

/** Phễu một phần ăn: bốn hàng, mỗi hàng một khoảng trên cùng thước kcal */
const F = { w: 400, row: 44, top: 22, left: 92, right: 300, value: 392 };
/** Thước chênh lệch một ngày */
const D = { w: 400, h: 104, left: 16, right: 384, axis: 60, span: 1500 };

/**
 * Vì sao con số calo không khớp: phần trên đi theo một phần ăn từ nhãn tới năng lượng cơ thể dùng,
 * mỗi bước sai số mở rộng khoảng; phần dưới cộng sai số đo lượng ăn và tiêu hao của cả một ngày.
 * Quy tắc ở calorie-model.ts, số và chữ ở cấu hình nội dung.
 */
@Component({
  selector: 'app-calorie-funnel',
  templateUrl: './calorie-funnel.html',
  styleUrl: './calorie-funnel.scss',
})
export class CalorieFunnel {
  readonly config = input.required<CalorieFunnelConfig>();

  protected readonly F = F;
  protected readonly D = D;
  protected readonly signed = signedKcal;
  protected readonly r10 = round10;

  protected readonly mealId = linkedSignal(() => this.config().meals[0].id);
  protected readonly method = linkedSignal(() => this.config().day.methods[0].id);
  protected readonly burnId = linkedSignal(() => this.config().day.burnSources[0].id);

  protected readonly meal = computed(
    () => this.config().meals.find((m) => m.id === this.mealId()) ?? this.config().meals[0],
  );

  /** Thước chung cho mọi món để thấy món nào lệch nhiều: tới 1,3 lần nhãn lớn nhất */
  private readonly scaleMax = computed(
    () => Math.max(...this.config().meals.map((m) => m.labelKcal)) * 1.3,
  );
  protected readonly x = (kcal: number) =>
    F.left + (Math.min(kcal, this.scaleMax()) / this.scaleMax()) * (F.right - F.left);

  protected readonly rows = computed(() => {
    const stages = this.config().stages;
    return funnel(this.meal(), this.config().tef).map((s, i) => ({
      ...s,
      i,
      label: stages.find((x) => x.id === s.id)?.label ?? s.id,
      hint: stages.find((x) => x.id === s.id)?.hint ?? '',
      y: F.top + i * F.row,
      x1: this.x(s.lo),
      x2: this.x(s.hi),
    }));
  });
  protected readonly fh = computed(() => F.top + this.rows().length * F.row);

  /** Vạch thước mỗi 100 kcal */
  protected readonly ticks = computed(() => {
    const out: { v: number; x: number }[] = [];
    for (let v = 0; v <= this.scaleMax(); v += 100) out.push({ v, x: this.x(v) });
    return out;
  });

  protected readonly day = computed(() =>
    dayBalance(this.config().day, this.method(), this.burnId()),
  );
  protected readonly dx = (kcal: number) => {
    const c = Math.max(-D.span, Math.min(D.span, kcal));
    return D.left + ((c + D.span) / (2 * D.span)) * (D.right - D.left);
  };
  protected readonly verdict = computed(() => this.config().day.verdicts[this.day().key]);
}
