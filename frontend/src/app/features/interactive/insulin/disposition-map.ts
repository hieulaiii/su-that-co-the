import { Component, computed, input } from '@angular/core';
import { InsulinProfile } from '../../../core/content/content.models';
import { injectTween } from '../../../shared/motion/inject-tween';
import { easeInOutCubic } from '../../../shared/motion/motion';
import { HEALTHY_PRODUCT, ZONE_TEXT, compensation, healthyCurve, zoneOf } from './insulin-model';

// ---------- Bản đồ bù trừ: trục ngang = độ nhạy, trục dọc = insulin tiết ra ----------
const MAP = { w: 420, h: 340, left: 52, right: 404, top: 22, bottom: 296 } as const;
const mx = (s: number) => MAP.left + s * (MAP.right - MAP.left);
const my = (b: number) => MAP.bottom - b * (MAP.bottom - MAP.top);

/**
 * Bản đồ tổng quát (phần nâng cao): mọi người trên cùng một hình. Trục ngang = độ nhạy,
 * trục dọc = insulin tiết ra; đường cong là mọi cách nhân ra đủ cửa.
 */
@Component({
  selector: 'app-disposition-map',
  templateUrl: './disposition-map.html',
  styleUrl: './disposition-map.scss',
})
export class DispositionMap {
  readonly profiles = input.required<readonly InsulinProfile[]>();
  readonly profile = input.required<InsulinProfile>();
  /** Id các hồ sơ đã đi qua trong hành trình, để vẽ vệt */
  readonly trail = input<readonly string[]>([]);

  protected readonly MAP = MAP;

  protected readonly meters = computed(() => {
    const p = this.profile();
    return [
      { id: 'sens', label: 'Độ nhạy insulin', value: p.sensitivity },
      { id: 'sec', label: 'Insulin phải tiết', value: p.secretion },
      { id: 'comp', label: 'Khả năng bù', value: Math.min(1, compensation(p)) },
    ];
  });

  // ----- bản đồ -----
  protected readonly mapText = {
    xAxis: { x: MAP.right, y: MAP.bottom + 30 },
    yAxis: { x: -MAP.top, y: 16 },
    // góc trên bên phải luôn trống: không hồ sơ nào vừa nhạy cao vừa tiết nhiều
    ok: { x: mx(0.98), y: my(0.97) },
    fail: { x: mx(0.03), y: my(0.04) },
  };
  protected readonly curvePath = healthyCurve()
    .map((p, i) => `${i ? 'L' : 'M'} ${mx(p.sensitivity).toFixed(1)} ${my(p.secretion).toFixed(1)}`)
    .join(' ');
  protected readonly failArea =
    `M ${MAP.left} ${MAP.top} L ${mx(HEALTHY_PRODUCT / 1.0)} ${MAP.top} ` +
    healthyCurve()
      .map((p) => `L ${mx(p.sensitivity).toFixed(1)} ${my(p.secretion).toFixed(1)}`)
      .join(' ') +
    ` L ${MAP.right} ${MAP.bottom} L ${MAP.left} ${MAP.bottom} Z`;

  protected readonly ghosts = computed(() =>
    this.profiles().map((p) => ({ id: p.id, x: mx(p.sensitivity), y: my(p.secretion) })),
  );

  private readonly dotTarget = computed(() => {
    const p = this.profile();
    return [mx(p.sensitivity), my(p.secretion)];
  });
  private readonly dotTween = injectTween(this.dotTarget, {
    durationMs: 750,
    easing: easeInOutCubic,
  });
  protected readonly dot = computed(() => {
    const [x, y] = this.dotTween();
    const flip = x > MAP.right - 130;
    return { x, y, labelX: flip ? x - 14 : x + 14, anchor: flip ? 'end' : 'start' };
  });

  protected readonly trailPath = computed(() => {
    const ids = this.trail();
    if (ids.length < 2) return null;
    return ids
      .map((id, i) => {
        const p = this.profiles().find((x) => x.id === id)!;
        return `${i ? 'L' : 'M'} ${mx(p.sensitivity).toFixed(1)} ${my(p.secretion).toFixed(1)}`;
      })
      .join(' ');
  });

  protected readonly mapSummary = computed(() => {
    const p = this.profile();
    return `Bản đồ bù trừ insulin. ${p.label}: ${ZONE_TEXT[zoneOf(p)].toLowerCase()}. ${p.note}`;
  });
}
