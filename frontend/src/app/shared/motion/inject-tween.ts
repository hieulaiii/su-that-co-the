import {
  DestroyRef,
  Signal,
  assertInInjectionContext,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { MOTION, easeOutCubic } from './motion';

export interface TweenOptions {
  readonly durationMs?: number;
  readonly easing?: (t: number) => number;
}

/**
 * Hook "tween": nhận một dãy số đích (ví dụ toạ độ y của một đường cong) và trả về một signal
 * CHẠY DẦN từ giá trị cũ tới giá trị mới mỗi khi đích đổi.
 *
 * Dùng cho mọi biểu đồ cần "biến hình" (morph) thay vì nhảy cóc. Component chỉ khai báo đích;
 * hook lo requestAnimationFrame, huỷ khung hình khi đích đổi giữa chừng, và dọn dẹp khi bị huỷ.
 *
 * Nhảy thẳng tới đích khi: lần đầu hiển thị, số phần tử thay đổi, hoặc MOTION = false
 * (người dùng chọn giảm chuyển động, render phía server, test).
 */
export function injectTween(
  target: Signal<readonly number[]>,
  options: TweenOptions = {},
): Signal<readonly number[]> {
  assertInInjectionContext(injectTween);
  const { durationMs = 520, easing = easeOutCubic } = options;

  const motion = inject(MOTION);
  // null = chưa chạy lần nào: hiển thị thẳng đích. Không đọc `target` ngay lúc tạo vì nó có thể phụ
  // thuộc input của component, mà input chưa có giá trị khi field được khởi tạo (lỗi NG0950).
  const value = signal<readonly number[] | null>(null);
  let frame = 0;
  inject(DestroyRef).onDestroy(() => {
    if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame);
  });

  effect(() => {
    const to = target();
    untracked(() => {
      const from = value();
      if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame);
      if (!motion || !from || from.length !== to.length) {
        value.set(to);
        return;
      }
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / durationMs);
        const k = easing(t);
        value.set(to.map((v, i) => from[i] + (v - from[i]) * k));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
  });

  return computed(() => value() ?? target());
}
