import {
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { RouteKind } from '../../../core/content/content.models';
import {
  Point,
  RouteMapDefinition,
  edgeBetween,
  labelPosition,
  pointAlong,
  toPath,
  traveledEdges,
} from './route-geometry';

const TRAVEL_MS = 650;

const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Vẽ một bản đồ tuyến bất kỳ + hành trình của chất đang được theo dõi.
 *
 * Ba lớp, từ dưới lên: mạng lưới nền mờ (mọi tuyến) → các đoạn chất đã đi (sáng, màu theo tuyến)
 * → trạm và chấm sáng. Chấm sáng chạy dọc đoạn vừa đi bằng requestAnimationFrame, đồng bộ thời gian
 * với hiệu ứng "vẽ nét" bằng CSS của đoạn đó.
 */
@Component({
  selector: 'app-route-map',
  templateUrl: './route-map.html',
  styleUrl: './route-map.scss',
})
export class RouteMap {
  readonly map = input.required<RouteMapDefinition>();
  /** Thứ tự trạm chất đi qua */
  readonly nodes = input.required<readonly string[]>();
  /** Chặng hiện tại (index trong `nodes`) */
  readonly step = input.required<number>();
  readonly route = input.required<RouteKind>();

  protected readonly stations = computed(() =>
    Object.entries(this.map().stations).map(([id, s]) => ({
      id,
      ...s,
      label: s.label,
      pos: labelPosition(s),
    })),
  );
  protected readonly network = computed(() =>
    Object.entries(this.map().edges).map(([key, e]) => ({
      key,
      kind: e.kind,
      dashed: !!e.dashed,
      path: toPath(e.points),
    })),
  );
  protected readonly traveled = computed(() =>
    traveledEdges(this.map(), this.nodes(), this.step()),
  );
  protected readonly visited = computed(() => new Set(this.nodes().slice(0, this.step() + 1)));
  protected readonly current = computed(() => this.nodes()[this.step()]);

  /** Vị trí chấm sáng; được effect bên dưới cập nhật (có hoạt ảnh khi tiến một chặng). */
  protected readonly token = signal<Point>({ x: 0, y: 0 });

  private frame = 0;
  private lastKey = '';
  private lastStep = -1;

  constructor() {
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));

    effect(() => {
      const map = this.map();
      const nodes = this.nodes();
      const step = this.step();
      untracked(() => this.moveToken(map, nodes, step));
    });
  }

  private moveToken(map: RouteMapDefinition, nodes: readonly string[], step: number): void {
    cancelAnimationFrame(this.frame);
    const key = nodes.join('>');
    const target = map.stations[nodes[step]];
    if (!target) return;

    // Chỉ chạy hoạt ảnh khi tiến đúng một chặng trên cùng hành trình; lùi lại hay đổi chất thì nhảy thẳng tới.
    const forwardOne = key === this.lastKey && step === this.lastStep + 1;
    this.lastKey = key;
    this.lastStep = step;

    if (!forwardOne || prefersReducedMotion() || typeof requestAnimationFrame !== 'function') {
      this.token.set({ x: target.x, y: target.y });
      return;
    }

    const points = edgeBetween(map, nodes[step - 1], nodes[step]).points;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / TRAVEL_MS);
      const eased = 1 - Math.pow(1 - t, 3); // chậm dần khi tới trạm
      this.token.set(pointAlong(points, eased));
      if (t < 1) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }
}
