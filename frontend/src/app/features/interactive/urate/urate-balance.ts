import { Component, computed, input, signal } from '@angular/core';
import { UrateBalanceConfig, UrateTreatment } from '../../../core/content/content.models';
import { urateState } from './urate-model';

/** Hai khung SVG riêng (bể, khớp) để màn hẹp xếp dọc thay vì thu nhỏ chữ */
const TANK_VIEW = { w: 340, h: 330 };
const JOINT_VIEW = { w: 340, h: 330 };
const TANK = { x: 112, y: 78, w: 200, h: 200 };
const JOINT = { cx: 170, cy: 175 };

/** Tinh thể hình kim trong bao khớp: vị trí cố định, hiện nhiều hay ít theo trạng thái */
const NEEDLES = Array.from({ length: 18 }, (_, i) => {
  const r = (n: number) => (((Math.sin(i * 91.7 + n * 17.3) * 43758.5453) % 1) + 1) % 1;
  return {
    i,
    x: JOINT.cx - 46 + r(1) * 92,
    y: JOINT.cy - 30 + r(2) * 60,
    rot: Math.round(r(3) * 180),
  };
});
const CRYSTAL_COUNT = { growing: 18, stable: 11, dissolving: 5 } as const;

/**
 * Bể urate: hai ống vào (cơ thể tự sinh, thức ăn) và hai ống ra (thận, ruột) to nhỏ theo dòng chảy;
 * mực nước so với hai vạch (bão hoà, mục tiêu điều trị); khớp ngón chân cái với tinh thể urate và
 * quầng viêm khi lên cơn. Quy tắc ở urate-model.ts, số và chữ ở cấu hình nội dung.
 */
@Component({
  selector: 'app-urate-balance',
  templateUrl: './urate-balance.html',
  styleUrl: './urate-balance.scss',
})
export class UrateBalance {
  readonly config = input.required<UrateBalanceConfig>();

  protected readonly kidney = signal<'normal' | 'weak'>('weak');
  protected readonly foods = signal<ReadonlySet<string>>(new Set());
  protected readonly treatment = signal<UrateTreatment['id']>('none');
  protected readonly flare = signal(false);
  protected readonly antiInflammatory = signal(false);

  protected readonly G = { TANK_VIEW, JOINT_VIEW, TANK, JOINT, H: TANK_VIEW.h };

  protected readonly state = computed(() =>
    urateState(this.config(), {
      kidney: this.kidney(),
      foods: this.foods(),
      treatment: this.treatment(),
      flare: this.flare(),
      antiInflammatory: this.antiInflammatory(),
    }),
  );

  /** Đổi mức urate ra toạ độ y trong bể */
  private y(level: number): number {
    const max = this.config().scale.max;
    return TANK.y + TANK.h * (1 - Math.min(level, max) / max);
  }

  protected readonly waterY = computed(() => this.y(this.state().level));
  protected readonly lines = computed(() => {
    const s = this.config().scale;
    return {
      saturation: { y: this.y(s.saturation), label: s.saturationLabel },
      target: { y: this.y(s.target), label: s.targetLabel },
    };
  });

  /** Độ dày ống theo dòng chảy so với tổng lúc bình thường */
  protected readonly pipes = computed(() => {
    const { inflow, outflow } = this.state();
    const w = (v: number) => 3 + 26 * v;
    return {
      endogenous: w(inflow.endogenous),
      diet: w(inflow.diet),
      kidney: w(outflow.kidney),
      gut: w(outflow.gut),
    };
  });

  protected readonly needles = computed(() =>
    NEEDLES.slice(0, CRYSTAL_COUNT[this.state().crystals]),
  );

  protected readonly selectedHow = computed(
    () => this.config().treatments.find((t) => t.id === this.treatment())?.how ?? '',
  );

  protected readonly verdicts = computed(() => {
    const v = this.config().verdicts;
    const s = this.state();
    return [
      { id: 'urate', label: 'Urate trong máu', ...v.urate[s.zone] },
      { id: 'crystals', label: 'Tinh thể trong khớp', ...v.crystals[s.crystals] },
      { id: 'flare', label: 'Cơn đau', ...v.flare[s.flare] },
    ];
  });

  protected readonly tankSummary = computed(() => {
    const zone = { above: 'trên ngưỡng bão hoà', between: 'giữa hai vạch', below: 'dưới mục tiêu' };
    return `Bể urate trong máu: mực nước ${zone[this.state().zone]}.`;
  });
  protected readonly jointSummary = computed(() => {
    const s = this.state();
    const crystals = { growing: 'đang tích thêm', stable: 'đứng yên', dissolving: 'tan dần' };
    return (
      `Khớp ngón chân cái: tinh thể urate ${crystals[s.crystals]}` +
      `${s.flare === 'burning' ? ', khớp đang viêm' : ''}.`
    );
  });

  protected toggleFood(id: string): void {
    this.foods.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
}
