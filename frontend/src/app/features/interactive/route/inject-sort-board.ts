import { Signal, computed, linkedSignal, signal } from '@angular/core';
import { SortConfig, SortItem } from '../../../core/content/content.models';

/**
 * Logic bài phân loại, tách khỏi giao diện: chọn → đặt vào ngăn → chấm → làm lại.
 * Hai cách thao tác (chạm chọn rồi chạm ngăn, hoặc kéo thả) cùng đi qua `place()`,
 * nên chỉ một chỗ chứa quy tắc.
 */
export function injectSortBoard(config: Signal<SortConfig>) {
  /** itemId → binId; đổi bài thì xoá sạch */
  const placements = linkedSignal<SortConfig, Readonly<Record<string, string>>>({
    source: config,
    computation: () => ({}),
  });
  const selected = signal<string | null>(null);
  const checked = linkedSignal<SortConfig, boolean>({ source: config, computation: () => false });

  const pool = computed(() => config().items.filter((item) => !placements()[item.id]));
  const allPlaced = computed(() => pool().length === 0);
  const itemsIn = (binId: string): SortItem[] =>
    config().items.filter((item) => placements()[item.id] === binId);
  const isCorrect = (item: SortItem) => placements()[item.id] === item.bin;
  const score = computed(() => config().items.filter(isCorrect).length);

  return {
    selected: selected.asReadonly(),
    checked: checked.asReadonly(),
    pool,
    allPlaced,
    score,
    itemsIn,
    isCorrect,
    /** Chạm lần nữa vào thẻ đang chọn = bỏ chọn */
    select(itemId: string) {
      if (checked()) return;
      selected.update((current) => (current === itemId ? null : itemId));
    },
    /** Đặt thẻ (mặc định: thẻ đang chọn) vào ngăn. */
    place(binId: string, itemId: string | null = selected()) {
      if (checked() || !itemId) return;
      if (!config().bins.some((b) => b.id === binId)) return;
      placements.update((current) => ({ ...current, [itemId]: binId }));
      selected.set(null);
    },
    /** Trả thẻ về chỗ cũ (trước khi chấm) */
    unplace(itemId: string) {
      if (checked()) return;
      placements.update((current) => {
        const next = { ...current };
        delete next[itemId];
        return next;
      });
    },
    check() {
      if (allPlaced()) checked.set(true);
    },
    reset() {
      placements.set({});
      selected.set(null);
      checked.set(false);
    },
  };
}
