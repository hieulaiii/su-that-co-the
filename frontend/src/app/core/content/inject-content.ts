import { HttpClient, HttpErrorResponse, httpResource } from '@angular/common/http';
import { Signal, assertInInjectionContext, computed, inject, signal } from '@angular/core';
import { APP_CONFIG } from '../config/app-config';
import {
  Catalog,
  CatalogEntry,
  CatalogResponse,
  Lesson,
  PageResponse,
  ProblemDetail,
  QuestionSummary,
  QuizResult,
  QuizSubmission,
} from './content.models';

/** Đủ chứa toàn bộ danh mục hiện tại; M5 (tìm kiếm phía server) sẽ chuyển sang phân trang thật. */
const QUESTIONS_PAGE_SIZE = 100;

/**
 * Hook đọc danh mục cho trang chủ: ghép 2 API chạy song song.
 *   GET /api/catalog                 → hệ cơ quan, tình huống
 *   GET /api/questions?size=100      → danh sách câu hỏi
 */
export function injectCatalog() {
  assertInInjectionContext(injectCatalog);
  const { apiBaseUrl } = inject(APP_CONFIG);

  const taxonomy = httpResource<CatalogResponse>(() => `${apiBaseUrl}/api/catalog`);
  const questions = httpResource<PageResponse<QuestionSummary>>(() => ({
    url: `${apiBaseUrl}/api/questions`,
    params: { size: QUESTIONS_PAGE_SIZE },
  }));

  // Lưu ý: khi resource đang lỗi, gọi .value() sẽ NÉM exception → luôn hỏi hasValue() trước.
  const value = computed<Catalog | undefined>(() => {
    if (!taxonomy.hasValue() || !questions.hasValue()) return undefined;
    const t = taxonomy.value();
    return { systems: t.systems, contexts: t.contexts, questions: questions.value().items };
  });

  const toMap = (entries: readonly CatalogEntry[] | undefined) =>
    new Map((entries ?? []).map((entry) => [entry.slug, entry.name]));

  return {
    value,
    isLoading: computed(() => taxonomy.isLoading() || questions.isLoading()),
    error: computed(() => taxonomy.error() ?? questions.error()),
    systemNames: computed(() => toMap(taxonomy.hasValue() ? taxonomy.value().systems : undefined)),
    contextNames: computed(() =>
      toMap(taxonomy.hasValue() ? taxonomy.value().contexts : undefined),
    ),
  };
}

/** Hook đọc một bài học theo slug; slug là signal (lấy từ route) nên đổi bài là tự tải lại. */
export function injectLesson(slug: Signal<string | undefined>) {
  assertInInjectionContext(injectLesson);
  const { apiBaseUrl } = inject(APP_CONFIG);
  return httpResource<Lesson>(() => {
    const value = slug();
    return value ? `${apiBaseUrl}/api/questions/${encodeURIComponent(value)}` : undefined;
  });
}

/**
 * Hook nộp quiz cho server chấm. Là thao tác GHI (POST) nên dùng HttpClient trực tiếp thay vì httpResource
 * (resource dành cho đọc dữ liệu theo tham số; POST thì chỉ chạy khi người dùng bấm).
 */
export function injectQuizCheck(slug: Signal<string>) {
  assertInInjectionContext(injectQuizCheck);
  const http = inject(HttpClient);
  const { apiBaseUrl } = inject(APP_CONFIG);

  const result = signal<QuizResult | null>(null);
  const pending = signal(false);
  const error = signal<string | null>(null);

  function check(submission: QuizSubmission): void {
    pending.set(true);
    error.set(null);
    http
      .post<QuizResult>(
        `${apiBaseUrl}/api/questions/${encodeURIComponent(slug())}/quiz/check`,
        submission,
      )
      .subscribe({
        next: (value) => {
          result.set(value);
          pending.set(false);
        },
        error: (err: HttpErrorResponse) => {
          // Ưu tiên câu giải thích từ ProblemDetail của backend (ví dụ "Bài học vừa được cập nhật...")
          const problem = err.error as ProblemDetail | null;
          error.set(problem?.detail ?? 'Không chấm được bài. Kiểm tra kết nối rồi thử lại.');
          pending.set(false);
        },
      });
  }

  return {
    result: result.asReadonly(),
    pending: pending.asReadonly(),
    error: error.asReadonly(),
    check,
    reset: () => {
      result.set(null);
      error.set(null);
    },
  };
}
