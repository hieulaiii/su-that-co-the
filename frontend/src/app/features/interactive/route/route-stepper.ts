import { Component, computed, input, linkedSignal } from '@angular/core';
import { RouteStepperConfig } from '../../../core/content/content.models';
import { ROUTE_MAPS } from './digestion-map';
import { injectStepper } from './inject-stepper';
import { RouteMap } from './route-map';
import { SortActivity } from './sort-activity';

const ROUTE_NAMES = {
  blood: 'Tuyến máu: về gan trước',
  lymph: 'Tuyến bạch huyết: đi vòng, chưa qua gan',
} as const;

/**
 * "Đi theo một thành phần của bữa ăn": chọn chất → đi từng chặng trên bản đồ → tự kiểm tra bằng bài phân loại.
 * Mọi câu chữ đến từ JSON của bài học; component chỉ lo cách trình bày.
 */
@Component({
  selector: 'app-route-stepper',
  imports: [RouteMap, SortActivity],
  templateUrl: './route-stepper.html',
  styleUrl: './route-stepper.scss',
  host: {
    '(keydown.arrowright)': 'onArrow($event, 1)',
    '(keydown.arrowleft)': 'onArrow($event, -1)',
  },
})
export class RouteStepper {
  readonly config = input.required<RouteStepperConfig>();

  protected readonly map = computed(() => ROUTE_MAPS[this.config().diagram]);

  /** Chất đang theo dõi; mặc định chất đầu tiên, tự reset nếu bài học đổi cấu hình. */
  protected readonly selectedId = linkedSignal(() => this.config().tracers[0]?.id);
  protected readonly tracer = computed(
    () => this.config().tracers.find((t) => t.id === this.selectedId()) ?? this.config().tracers[0],
  );
  protected readonly nodes = computed(() => this.tracer()?.steps.map((s) => s.node) ?? []);

  protected readonly stepper = injectStepper(computed(() => this.nodes().length));
  protected readonly step = computed(() => this.tracer()?.steps[this.stepper.index()]);
  protected readonly routeName = computed(() => ROUTE_NAMES[this.tracer()?.route ?? 'blood']);

  protected select(id: string): void {
    if (id === this.selectedId()) return;
    this.selectedId.set(id);
    this.stepper.reset(); // cùng số chặng thì linkedSignal không tự reset
  }

  protected onArrow(event: Event, direction: 1 | -1): void {
    // Không cướp phím mũi tên của ô nhập liệu hay nhóm radio
    const target = event.target as HTMLElement;
    if (target.closest('input, textarea, [role="radiogroup"], .sort')) return;
    if (direction === 1) this.stepper.next();
    else this.stepper.prev();
  }

  /** Nhóm radio tự làm: mũi tên trái/phải đổi lựa chọn, đúng hành vi bàn phím của radio. */
  protected onTracerKey(event: KeyboardEvent, index: number): void {
    const tracers = this.config().tracers;
    const delta =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0;
    if (!delta) return;
    event.preventDefault();
    const next = tracers[(index + delta + tracers.length) % tracers.length];
    this.select(next.id);
    (event.currentTarget as HTMLElement).parentElement
      ?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)
      ?.focus();
  }
}
