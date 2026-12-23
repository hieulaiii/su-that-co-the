import { Signal, assertInInjectionContext, computed, effect, signal } from '@angular/core';
import { InsulinJourney } from '../../../core/content/content.models';

/**
 * Hook "tự chạy theo hành trình": phát lần lượt các chặng của một hành trình, mỗi chặng `intervalMs`.
 *
 * Trạng thái chỉ gồm 3 signal (hành trình nào, chặng mấy, đang chạy không). Bộ hẹn giờ sống trong
 * `effect(onCleanup)`: mỗi lần chặng hoặc trạng thái chạy đổi, hẹn giờ cũ bị huỷ và tạo hẹn giờ mới,
 * nên không bao giờ có hai bộ hẹn giờ chạy song song, và component bị huỷ thì hẹn giờ cũng mất.
 */
export function injectJourney(journeys: Signal<readonly InsulinJourney[]>, intervalMs = 1700) {
  assertInInjectionContext(injectJourney);

  const activeId = signal<string | null>(null);
  const index = signal(0);
  const playing = signal(false);

  const active = computed(() => journeys().find((j) => j.id === activeId()) ?? null);
  /** Id hồ sơ ở chặng hiện tại, null nếu không có hành trình nào */
  const current = computed(() => active()?.steps[index()] ?? null);
  /** Các chặng đã đi qua, để vẽ vệt */
  const visited = computed(() => active()?.steps.slice(0, index() + 1) ?? []);

  effect((onCleanup) => {
    const journey = active();
    if (!journey || !playing()) return;
    const i = index();
    const timer = setTimeout(() => {
      if (i < journey.steps.length - 1) index.set(i + 1);
      else playing.set(false);
    }, intervalMs);
    onCleanup(() => clearTimeout(timer));
  });

  return {
    active,
    current,
    visited,
    index: index.asReadonly(),
    playing: playing.asReadonly(),
    play(id: string) {
      activeId.set(id);
      index.set(0);
      playing.set(true);
    },
    pause: () => playing.set(false),
    /** Thoát hẳn hành trình (khi người dùng tự chọn một hồ sơ) */
    exit() {
      playing.set(false);
      activeId.set(null);
    },
  };
}
