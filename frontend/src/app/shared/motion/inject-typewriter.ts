import { computed, DestroyRef, inject, Signal, signal } from '@angular/core';
import { MOTION } from './motion';

export interface TypewriterState {
  readonly index: number;
  readonly chars: number;
  readonly deleting: boolean;
}

/** Nhịp gõ (ms): gõ chậm hơn xoá, dừng lâu khi đã gõ xong để người đọc kịp đọc */
export const TYPE_MS = 55;
export const DELETE_MS = 24;
export const HOLD_MS = 1900;
export const GAP_MS = 320;

/**
 * Một bước của máy gõ chữ, hàm thuần để test không cần đồng hồ: gõ thêm một ký tự cho tới hết câu,
 * dừng, xoá dần về rỗng, rồi chuyển sang câu tiếp theo. Trả về trạng thái mới và thời gian chờ.
 */
export function typewriterStep(
  phrases: readonly string[],
  s: TypewriterState,
): { next: TypewriterState; delay: number } {
  const length = phrases[s.index]?.length ?? 0;
  if (!s.deleting) {
    if (s.chars < length) return { next: { ...s, chars: s.chars + 1 }, delay: TYPE_MS };
    return { next: { ...s, deleting: true }, delay: HOLD_MS };
  }
  if (s.chars > 0) return { next: { ...s, chars: s.chars - 1 }, delay: DELETE_MS };
  return {
    next: { index: (s.index + 1) % phrases.length, chars: 0, deleting: false },
    delay: GAP_MS,
  };
}

/**
 * Chữ gõ dần lần lượt các câu trong `phrases`, dùng làm placeholder sống. Dừng khi `paused` là
 * true (người dùng đang gõ). Không có chuyển động (test, hoặc người dùng chọn giảm chuyển động):
 * trả về câu đầu tiên, đứng yên.
 */
export function injectTypewriter(
  phrases: Signal<readonly string[]>,
  paused: Signal<boolean>,
): Signal<string> {
  if (!inject(MOTION)) return computed(() => phrases()[0] ?? '');

  const text = signal('');
  let state: TypewriterState = { index: 0, chars: 0, deleting: false };
  let timer: ReturnType<typeof setTimeout>;

  const tick = () => {
    const list = phrases();
    if (!list.length || paused()) {
      timer = setTimeout(tick, 400);
      return;
    }
    if (state.index >= list.length) state = { index: 0, chars: 0, deleting: false };
    const { next, delay } = typewriterStep(list, state);
    state = next;
    text.set(list[state.index].slice(0, state.chars));
    timer = setTimeout(tick, delay);
  };
  timer = setTimeout(tick, 700);
  inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  return text.asReadonly();
}
