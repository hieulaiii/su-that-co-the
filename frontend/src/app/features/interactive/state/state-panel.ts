import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { BodyState, StatePanelConfig } from '../../../core/content/content.models';
import { SortActivity } from '../route/sort-activity';
import {
  Lane,
  TREND_TEXT,
  changedChips,
  changedHormones,
  chipsOf,
  isSupplier,
  trendKey,
} from './body-state';

const LANES: readonly { id: Lane; label: string }[] = [
  { id: 'burns', label: 'Đốt' },
  { id: 'releases', label: 'Nhả vào máu' },
  { id: 'stores', label: 'Cất vào kho' },
];

/**
 * Bảng chọn trạng thái: chọn một hoàn cảnh (vừa ăn, nhịn, chạy...) → xem từng cơ quan đốt gì,
 * nhả gì, cất gì và hormone nào tăng giảm. Thẻ nào vừa đổi so với trạng thái trước được đánh dấu,
 * để người học thấy "cái gì thay đổi" chứ không phải đọc lại cả bảng.
 */
@Component({
  selector: 'app-state-panel',
  imports: [SortActivity],
  templateUrl: './state-panel.html',
  styleUrl: './state-panel.scss',
})
export class StatePanel {
  readonly config = input.required<StatePanelConfig>();

  protected readonly lanes = LANES;
  protected readonly trendKey = trendKey;
  protected readonly trendText = TREND_TEXT;

  protected readonly selectedId = linkedSignal(() => this.config().states[0]?.id);
  /** Trạng thái liền trước, để so sánh. Đổi bài → không còn gì để so. */
  private readonly previousId = linkedSignal<StatePanelConfig, string | undefined>({
    source: this.config,
    computation: () => undefined,
  });
  /** Bật/tắt đánh dấu thay đổi (người đã hiểu có thể muốn bảng gọn) */
  protected readonly highlight = signal(true);

  protected readonly state = computed<BodyState | undefined>(() =>
    this.config().states.find((s) => s.id === this.selectedId()),
  );
  protected readonly previous = computed(() =>
    this.config().states.find((s) => s.id === this.previousId()),
  );

  protected readonly groups = computed(() =>
    this.config().groups.map((g) => ({
      ...g,
      states: this.config().states.filter((s) => s.group === g.id),
    })),
  );

  private readonly fuelNames = computed(
    () => new Map(this.config().fuels.map((f) => [f.id, f.label])),
  );

  /** Nơi dùng nhiên liệu trước, kho và nhà cung cấp sau. */
  protected readonly sections = computed(() => {
    const { organs, states } = this.config();
    return [
      { label: 'Nơi dùng nhiên liệu', organs: organs.filter((o) => !isSupplier(o.id, states)) },
      { label: 'Kho và nơi cung cấp', organs: organs.filter((o) => isSupplier(o.id, states)) },
    ].filter((s) => s.organs.length);
  });

  protected readonly changed = computed(() => {
    const state = this.state();
    return state && this.highlight()
      ? changedChips(this.previous(), state, this.config().organs)
      : new Set<string>();
  });
  protected readonly changedHormones = computed(() => {
    const state = this.state();
    return state && this.highlight() ? changedHormones(this.previous(), state) : new Set<string>();
  });

  protected select(id: string): void {
    if (id === this.selectedId()) return;
    this.previousId.set(this.selectedId());
    this.selectedId.set(id);
  }

  protected chipsIn(organId: string, lane: Lane) {
    return chipsOf(organId, this.state()?.organs[organId]).filter((c) => c.lane === lane);
  }

  protected fuelName(id: string): string {
    return this.fuelNames().get(id) ?? id;
  }

  /** Mũi tên trên nhóm radio: đi qua mọi trạng thái theo thứ tự hiển thị. */
  protected onKey(event: KeyboardEvent): void {
    const delta =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0;
    if (!delta) return;
    event.preventDefault();
    const ordered = this.groups().flatMap((g) => g.states);
    const index = ordered.findIndex((s) => s.id === this.selectedId());
    const next = ordered[(index + delta + ordered.length) % ordered.length];
    this.select(next.id);
    (event.currentTarget as HTMLElement)
      .closest('[role="radiogroup"]')
      ?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)
      ?.focus();
  }
}
