import { Signal, assertInInjectionContext, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Catalog, QuestionSummary } from '../../core/content/content.models';
import { matchesQuery } from '../../shared/text/normalize';

export interface SearchFilters {
  readonly q: Signal<string | undefined>;
  readonly he: Signal<string | undefined>;
  readonly tinhhuong: Signal<string | undefined>;
}

/**
 * Tìm kiếm + lọc câu hỏi. Trạng thái nằm trên URL (?q=&he=&tinhhuong=) chứ không ở biến:
 * tải lại trang, bấm Back hay gửi link cho người khác đều giữ đúng kết quả.
 */
export function injectQuestionSearch(catalog: Signal<Catalog | undefined>, filters: SearchFilters) {
  assertInInjectionContext(injectQuestionSearch);
  const router = inject(Router);

  const results = computed<QuestionSummary[]>(() => {
    const questions = catalog()?.questions ?? [];
    const q = filters.q() ?? '';
    const system = filters.he();
    const context = filters.tinhhuong();
    return (
      questions
        .filter((item) => !system || item.system === system)
        .filter((item) => !context || item.contexts.includes(context))
        .filter((item) => matchesQuery(`${item.question} ${item.teaser ?? ''}`, q))
        // bài đã có nội dung lên trước
        .sort((a, b) => Number(b.status === 'published') - Number(a.status === 'published'))
    );
  });

  /** Số câu hỏi theo từng hệ cơ quan (không tính bộ lọc hệ, để biết chuyển sang hệ khác được bao nhiêu). */
  const countsBySystem = computed(() => {
    const counts = new Map<string, number>();
    for (const item of catalog()?.questions ?? [])
      counts.set(item.system, (counts.get(item.system) ?? 0) + 1);
    return counts;
  });

  const hasFilters = computed(() => Boolean(filters.q() || filters.he() || filters.tinhhuong()));

  function update(params: {
    q?: string | null;
    he?: string | null;
    tinhhuong?: string | null;
  }): void {
    void router.navigate([], {
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true, // gõ phím không làm đầy lịch sử Back
    });
  }

  return {
    results,
    countsBySystem,
    hasFilters,
    setQuery: (q: string) => update({ q: q.trim() ? q : null }),
    toggleSystem: (slug: string) => update({ he: filters.he() === slug ? null : slug }),
    toggleContext: (slug: string) =>
      update({ tinhhuong: filters.tinhhuong() === slug ? null : slug }),
    clear: () => update({ q: null, he: null, tinhhuong: null }),
  };
}
