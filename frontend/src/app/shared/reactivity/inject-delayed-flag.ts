import { Signal, assertInInjectionContext, effect, signal } from '@angular/core';

/**
 * "Hook" nhỏ: trả về `true` khi `source` giữ giá trị `true` liên tục lâu hơn `delayMs`.
 *
 * Dùng để phân biệt "đang tải bình thường" với "đang tải lâu bất thường"
 * (ví dụ backend gói miễn phí đang thức dậy sau khi ngủ).
 *
 * Tương đương React: `useEffect` + `setTimeout` + cleanup.
 * Ở Angular, `effect(onCleanup)` tự huỷ khi component/injector bị huỷ → không rò timer.
 */
export function injectDelayedFlag(source: Signal<boolean>, delayMs: number): Signal<boolean> {
  assertInInjectionContext(injectDelayedFlag);

  const flag = signal(false);

  effect((onCleanup) => {
    if (!source()) {
      flag.set(false);
      return;
    }
    const timer = setTimeout(() => flag.set(true), delayMs);
    onCleanup(() => clearTimeout(timer));
  });

  return flag.asReadonly();
}
