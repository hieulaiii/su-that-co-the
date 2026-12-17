import { httpResource } from '@angular/common/http';
import { Signal, assertInInjectionContext, computed } from '@angular/core';
import { Catalog, CatalogEntry, Lesson } from './content.models';

/** Gốc URL nội dung tĩnh (thư mục public/content được build kèm frontend). */
const CONTENT_BASE = '/content';

/**
 * Hook đọc danh mục câu hỏi. Trả về resource (value/isLoading/error) cùng các bảng tra cứu tên.
 * M2: đổi URL sang API backend, phần còn lại giữ nguyên.
 */
export function injectCatalog() {
  assertInInjectionContext(injectCatalog);
  const resource = httpResource<Catalog>(() => `${CONTENT_BASE}/catalog.json`);

  const toMap = (entries: readonly CatalogEntry[] | undefined) =>
    new Map((entries ?? []).map((entry) => [entry.slug, entry.name]));

  return {
    resource,
    systemNames: computed(() => toMap(resource.value()?.systems)),
    contextNames: computed(() => toMap(resource.value()?.contexts)),
  };
}

/** Hook đọc một bài học theo slug; slug là signal (lấy từ tham số route) nên đổi bài là tự tải lại. */
export function injectLesson(slug: Signal<string | undefined>) {
  assertInInjectionContext(injectLesson);
  return httpResource<Lesson>(() => {
    const value = slug();
    return value ? `${CONTENT_BASE}/lessons/${encodeURIComponent(value)}.json` : undefined;
  });
}
