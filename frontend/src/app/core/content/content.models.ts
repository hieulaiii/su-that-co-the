/**
 * Kiểu dữ liệu nội dung — khớp 1-1 với JSON do backend trả về (module `content`, xem ContentApiIT).
 * M1 đọc file tĩnh; từ M2 đọc API. Component không đổi, chỉ hook đọc dữ liệu đổi nguồn.
 */

export interface CatalogEntry {
  readonly slug: string;
  readonly name: string;
}

export interface TopicEntry extends CatalogEntry {
  readonly questionCount: number;
}

/** GET /api/catalog */
export interface CatalogResponse {
  readonly systems: readonly TopicEntry[];
  readonly contexts: readonly CatalogEntry[];
}

/** Hình dạng chung của danh sách phân trang (PageResponse.java) */
export interface PageResponse<T> {
  readonly items: readonly T[];
  readonly page: number;
  readonly size: number;
  readonly totalItems: number;
  readonly totalPages: number;
}

export interface QuestionSummary {
  readonly slug: string;
  readonly question: string;
  readonly teaser?: string | null;
  readonly system: string;
  readonly contexts: readonly string[];
  readonly status: 'published' | 'planned';
}

/** Danh mục đầy đủ mà trang chủ cần = /api/catalog + /api/questions, ghép ở phía client. */
export interface Catalog {
  readonly systems: readonly CatalogEntry[];
  readonly contexts: readonly CatalogEntry[];
  readonly questions: readonly QuestionSummary[];
}

// ---------- Mô hình tương tác (SPEC mục 5) ----------

export interface ParameterConfig {
  readonly id: string;
  readonly label: string;
  readonly unit: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly default: number;
  /** Biểu thức; thanh trượt chỉ hiện khi biểu thức khác 0 */
  readonly visibleWhen?: string;
}

export interface ToggleConfig {
  readonly id: string;
  readonly label: string;
  readonly default: boolean;
}

export interface PresetConfig {
  readonly label: string;
  readonly values: Readonly<Record<string, number>>;
}

export interface ActionConfig {
  readonly label: string;
  /** Mỗi giá trị là một biểu thức, đánh giá trên trạng thái hiện tại */
  readonly set: Readonly<Record<string, string>>;
}

export interface ReadoutConfig {
  readonly label: string;
  readonly expr: string;
  readonly unit: string;
  readonly digits: number;
  readonly signed?: boolean;
}

export interface StateConfig {
  readonly when: string;
  readonly label: string;
  readonly tone: 'ok' | 'warn';
}

export interface InteractiveConfig {
  readonly type: 'slider-model';
  readonly diagram: string;
  readonly title: string;
  readonly parameters: readonly ParameterConfig[];
  readonly toggles?: readonly ToggleConfig[];
  readonly presets?: readonly PresetConfig[];
  readonly actions?: readonly ActionConfig[];
  readonly readouts?: readonly ReadoutConfig[];
  readonly states: readonly StateConfig[];
  readonly note?: string;
}

// ---------- Bài học ----------

export interface LessonSection {
  readonly id: string;
  readonly title: string;
  readonly paragraphs?: readonly string[];
  readonly bullets?: readonly string[];
}

export interface Source {
  readonly title: string;
  readonly publisher: string;
  readonly url: string;
}

/** Câu hỏi quiz KHÔNG kèm đáp án: đáp án chỉ trả về sau khi nộp bài (server chấm). */
export interface QuizQuestion {
  readonly id: number;
  readonly text: string;
  readonly options: readonly string[];
}

/** POST /api/questions/{slug}/quiz/check */
export interface QuizSubmission {
  readonly versionId: number;
  readonly answers: readonly { readonly questionId: number; readonly optionIndex: number }[];
}

export interface QuizQuestionResult {
  readonly questionId: number;
  readonly chosenIndex: number | null;
  readonly correctIndex: number;
  readonly correct: boolean;
  readonly explanation: string;
}

export interface QuizResult {
  readonly score: number;
  readonly total: number;
  readonly results: readonly QuizQuestionResult[];
}

/** Lỗi theo chuẩn RFC 9457 mà backend trả (application/problem+json) */
export interface ProblemDetail {
  readonly type?: string;
  readonly title?: string;
  readonly status?: number;
  readonly detail?: string;
}

export interface Lesson {
  /** Phiên bản đang xuất bản; gửi kèm khi nộp quiz để server phát hiện bài vừa được cập nhật */
  readonly versionId: number;
  readonly publishedAt: string;
  readonly slug: string;
  readonly question: string;
  readonly system: string;
  readonly shortAnswer: string;
  readonly interactive: InteractiveConfig | null;
  readonly sections: readonly LessonSection[];
  readonly sources: readonly Source[];
  readonly quiz: readonly QuizQuestion[];
}
