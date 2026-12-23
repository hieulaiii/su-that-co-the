import { Component, computed, effect, input, linkedSignal } from '@angular/core';
import { InsulinMapConfig, InsulinProfile } from '../../../core/content/content.models';
import { injectTween } from '../../../shared/motion/inject-tween';
import { DispositionMap } from './disposition-map';
import { InsulinCell } from './insulin-cell';
import { injectJourney } from './inject-journey';
import { MEAL_MINUTES, ZONE_TEXT, Zone, firstPhase, mealCurves, zoneOf } from './insulin-model';

// ---------- Biểu đồ sau bữa ăn: hai ô cạnh nhau ----------
// ---------- Biểu đồ sau bữa ăn: hai ô, cạnh nhau trên màn rộng, chồng lên nhau trên điện thoại ----------
const MEAL = { w: 340, h: 230, top: 40, bottom: 190, panelWidth: 290, x0: 26 } as const;
const PANELS = [
  { id: 'glucose', label: 'Đường huyết', max: 1.1, x0: MEAL.x0 },
  { id: 'insulin', label: 'Insulin', max: 1.05, x0: MEAL.x0 },
] as const;
const LAST_MINUTE = MEAL_MINUTES[MEAL_MINUTES.length - 1];
const tx = (x0: number, minute: number) => x0 + (minute / LAST_MINUTE) * MEAL.panelWidth;
const ty = (v: number, max: number) =>
  MEAL.bottom - (Math.min(v, max) / max) * (MEAL.bottom - MEAL.top);

function linePath(values: readonly number[], x0: number, max: number): string {
  return values
    .map(
      (v, i) => `${i ? 'L' : 'M'} ${tx(x0, MEAL_MINUTES[i]).toFixed(1)} ${ty(v, max).toFixed(1)}`,
    )
    .join(' ');
}

/**
 * Khung bài insulin: chọn người (hoặc chạy hành trình), rồi MỘT mô hình (insulin-model.ts) điều khiển:
 * 1. Tế bào cơ (InsulinCell): insulin → tín hiệu → GLUT4 lên màng, và phép nhân bằng ô.
 * 2. Đường cong sau ăn: biến hình mượt giữa hai hồ sơ, luôn so với người khỏe (nét đứt).
 * 3. Bản đồ tổng quát (DispositionMap), để trong phần mở rộng.
 */
@Component({
  selector: 'app-insulin-map',
  templateUrl: './insulin-map.html',
  styleUrl: './insulin-map.scss',
  imports: [InsulinCell, DispositionMap],
  host: { '[attr.data-zone]': 'zone()' },
})
export class InsulinMap {
  readonly config = input.required<InsulinMapConfig>();

  protected readonly MEAL = MEAL;
  protected readonly zoneText = ZONE_TEXT;

  protected readonly selectedId = linkedSignal(
    () => this.config().reference ?? this.config().profiles[0]?.id,
  );
  protected readonly journey = injectJourney(computed(() => this.config().journeys ?? []));

  protected readonly profile = computed<InsulinProfile | undefined>(() =>
    this.byId(this.selectedId()),
  );
  protected readonly groups = computed(() =>
    this.config().groups.map((g) => ({
      ...g,
      profiles: this.config().profiles.filter((p) => p.group === g.id),
    })),
  );

  protected readonly zone = computed<Zone>(() => (this.profile() ? zoneOf(this.profile()!) : 'ok'));
  // ----- đường cong sau ăn -----
  protected readonly panels = PANELS.map((p) => ({
    ...p,
    ticks: [0, 60, 120, 180].map((m) => ({
      x: tx(p.x0, m),
      label: m === 0 ? 'Ăn' : `${m / 60} giờ`,
    })),
    axis: { x1: p.x0, x2: p.x0 + MEAL.panelWidth, y: MEAL.bottom },
  }));

  protected readonly referenceLabel = computed(
    () => this.byId(this.config().reference)?.label ?? '',
  );
  private readonly referenceCurves = computed(() => {
    const ref = this.byId(this.config().reference);
    return ref ? mealCurves(ref) : null;
  });
  protected readonly referencePaths = computed(() => {
    const ref = this.referenceCurves();
    if (!ref) return null;
    return {
      glucose: linePath(ref.glucose, PANELS[0].x0, PANELS[0].max),
      insulin: linePath(ref.insulin, PANELS[1].x0, PANELS[1].max),
    };
  });

  private readonly mealTarget = computed(() => {
    const p = this.profile();
    const c = p ? mealCurves(p) : mealCurves({ sensitivity: 0.8, secretion: 0.32 });
    return [...c.glucose, ...c.insulin];
  });
  private readonly mealTween = injectTween(this.mealTarget, { durationMs: 650 });

  protected readonly mealPaths = computed(() => {
    const values = this.mealTween();
    const n = MEAL_MINUTES.length;
    const build = (slice: readonly number[], panel: (typeof PANELS)[number]) => {
      const line = linePath(slice, panel.x0, panel.max);
      const end = tx(panel.x0, LAST_MINUTE);
      return { line, area: `${line} L ${end} ${MEAL.bottom} L ${panel.x0} ${MEAL.bottom} Z` };
    };
    return {
      glucose: build(values.slice(0, n), PANELS[0]),
      insulin: build(values.slice(n), PANELS[1]),
    };
  });

  /** Chú thích pha sớm: chỉ vào đỉnh nhọn nếu còn, hoặc chỗ đỉnh lẽ ra phải có nếu đã mất. */
  protected readonly phaseNote = computed(() => {
    const p = this.profile();
    const ref = this.referenceCurves();
    if (!p || !ref || p.secretion < 0.08) return null;
    const kept = firstPhase(p) > 0.5;
    const i = MEAL_MINUTES.indexOf(7.5);
    const value = kept ? mealCurves(p).insulin[i] : ref.insulin[i];
    return {
      kept,
      x: tx(PANELS[1].x0, 7),
      y: ty(value, PANELS[1].max) - 10,
      text: kept ? 'pha sớm' : 'mất pha sớm',
    };
  });

  // ----- mô tả cho trình đọc màn hình -----
  protected readonly mealSummary = computed(() => {
    const p = this.profile();
    if (!p) return '';
    const fp =
      firstPhase(p) > 0.5
        ? 'còn đỉnh insulin nhọn ngay sau ăn'
        : 'không còn đỉnh insulin nhọn ngay sau ăn';
    return `Đường huyết và insulin minh hoạ sau bữa ăn của ${p.label.toLowerCase()}, so với người khỏe: ${fp}.`;
  });

  constructor() {
    // Hành trình đang chạy thì chấm đi theo hành trình
    effect(() => {
      const id = this.journey.current();
      if (id) this.selectedId.set(id);
    });
  }

  protected select(id: string): void {
    this.journey.exit();
    this.selectedId.set(id);
  }

  protected toggleJourney(id: string): void {
    const j = this.journey;
    if (j.active()?.id === id && j.playing()) j.pause();
    else j.play(id);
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
    const list = this.config().profiles;
    const index = list.findIndex((p) => p.id === this.selectedId());
    const next = list[(index + delta + list.length) % list.length];
    this.select(next.id);
    (event.currentTarget as HTMLElement)
      .closest('[role="radiogroup"]')
      ?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)
      ?.focus();
  }

  private byId(id: string | undefined): InsulinProfile | undefined {
    return this.config().profiles.find((p) => p.id === id);
  }
}
