/**
 * Kiểu dữ liệu nội dung. Ở M1 đọc từ file JSON tĩnh (public/content), từ M2 sẽ đến từ API backend
 * với cùng hình dạng — component không cần đổi, chỉ hook đọc dữ liệu đổi nguồn.
 */

export interface CatalogEntry {
  readonly slug: string;
  readonly name: string;
}

export interface QuestionSummary {
  readonly slug: string;
  readonly question: string;
  readonly teaser?: string;
  readonly system: string;
  readonly contexts: readonly string[];
  readonly status: 'published' | 'planned';
}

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

export interface QuizQuestion {
  readonly text: string;
  readonly options: readonly string[];
  readonly correctIndex: number;
  readonly explanation: string;
}

export interface Lesson {
  readonly slug: string;
  readonly question: string;
  readonly system: string;
  readonly shortAnswer: string;
  readonly interactive: InteractiveConfig;
  readonly sections: readonly LessonSection[];
  readonly sources: readonly Source[];
  readonly quiz: readonly QuizQuestion[];
}
