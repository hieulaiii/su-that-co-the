import { Signal, computed, linkedSignal } from '@angular/core';

/**
 * Hook "đi từng bước": giữ chặng hiện tại, chặn không cho vượt biên.
 * Dùng linkedSignal: khi số chặng đổi (người dùng chọn chất khác) thì tự quay về chặng 0,
 * không cần effect để reset.
 */
export function injectStepper(count: Signal<number>) {
  const index = linkedSignal<number, number>({
    source: count,
    computation: () => 0,
  });

  const clamp = (value: number) => Math.max(0, Math.min(count() - 1, value));

  return {
    index: index.asReadonly(),
    isFirst: computed(() => index() === 0),
    isLast: computed(() => index() >= count() - 1),
    /** 0 → 1, dùng cho thanh tiến độ */
    progress: computed(() => (count() <= 1 ? 1 : index() / (count() - 1))),
    next: () => index.update((i) => clamp(i + 1)),
    prev: () => index.update((i) => clamp(i - 1)),
    goTo: (i: number) => index.set(clamp(i)),
    reset: () => index.set(0),
  };
}
