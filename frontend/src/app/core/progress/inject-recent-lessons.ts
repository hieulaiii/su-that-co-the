import { assertInInjectionContext, signal, untracked } from '@angular/core';

const STORAGE_KEY = 'bodyatlas.recent';
const MAX_ITEMS = 3;

export interface RecentLesson {
  readonly slug: string;
  readonly question: string;
}

function read(): RecentLesson[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as RecentLesson[]).slice(0, MAX_ITEMS) : [];
  } catch {
    return []; // trình duyệt chặn storage hoặc dữ liệu hỏng → coi như chưa có
  }
}

/**
 * "Tiếp tục học" lưu tạm trên trình duyệt (localStorage). M3 có đăng nhập sẽ chuyển lên server.
 */
export function injectRecentLessons() {
  assertInInjectionContext(injectRecentLessons);
  const items = signal<RecentLesson[]>(read());

  function remember(lesson: RecentLesson): void {
    // untracked: remember() thường được gọi trong effect. Nếu effect "đọc" items rồi lại ghi items
    // thì nó tự kích hoạt lại mãi (vòng lặp vô hạn).
    const next = [lesson, ...untracked(items).filter((item) => item.slug !== lesson.slug)].slice(
      0,
      MAX_ITEMS,
    );
    items.set(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // không lưu được cũng không sao, chỉ mất tính năng "tiếp tục học"
    }
  }

  return { items: items.asReadonly(), remember };
}
