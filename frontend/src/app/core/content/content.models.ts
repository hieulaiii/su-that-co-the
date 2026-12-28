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

/** Mô hình "kéo thanh trượt, xem kết quả" (bài mắt cận thị) */
export interface SliderModelConfig {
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

// ---------- Mô hình "đi theo từng chặng" (route-stepper, từ M4) ----------

/** Tuyến chính mà một chất đi theo; quyết định màu nét trên bản đồ. */
export type RouteKind = 'blood' | 'lymph';

export interface RouteStep {
  /** Id trạm trên bản đồ (do component sơ đồ định nghĩa, ví dụ 'liver') */
  readonly node: string;
  readonly title: string;
  readonly text: string;
}

export interface RouteTracer {
  readonly id: string;
  readonly label: string;
  readonly example?: string;
  readonly route: RouteKind;
  readonly steps: readonly RouteStep[];
}

export interface SortBin {
  readonly id: string;
  readonly label: string;
}

export interface SortItem {
  readonly id: string;
  readonly label: string;
  /** Ngăn đúng. Chấm ngay trên trình duyệt: đây là bài tự luyện, không tính điểm như quiz. */
  readonly bin: string;
  readonly why: string;
}

export interface SortConfig {
  readonly prompt: string;
  readonly bins: readonly SortBin[];
  readonly items: readonly SortItem[];
}

export interface RouteStepperConfig {
  readonly type: 'route-stepper';
  readonly diagram: string;
  readonly title: string;
  readonly tracers: readonly RouteTracer[];
  readonly sort?: SortConfig;
  readonly note?: string;
}

// ---------- Mô hình "bảng chọn trạng thái" (state-panel, từ M4 bài 2) ----------

export interface LabeledItem {
  readonly id: string;
  readonly label: string;
}

export interface HormoneInfo extends LabeledItem {
  /** Vai trò tóm tắt, ví dụ "cất vào kho" */
  readonly role: string;
}

/** Chỉ hướng thay đổi, không ghi số: up/down, null = không phải yếu tố chính */
export type HormoneTrend = 'up' | 'down' | null;

export interface FuelUse {
  readonly fuel: string;
  /** true = nguồn chính, false = có dùng một phần */
  readonly main: boolean;
}

export interface OrganState {
  readonly burns?: readonly FuelUse[];
  /** Nhả vào máu cho cơ quan khác dùng */
  readonly releases?: readonly string[];
  readonly stores?: readonly string[];
  readonly note: string;
}

export interface BodyState {
  readonly id: string;
  readonly group: string;
  readonly label: string;
  readonly hint?: string;
  readonly summary: string;
  readonly hormones: Readonly<Record<string, HormoneTrend>>;
  readonly organs: Readonly<Record<string, OrganState>>;
}

export interface StatePanelConfig {
  readonly type: 'state-panel';
  readonly title: string;
  readonly groups: readonly LabeledItem[];
  readonly fuels: readonly LabeledItem[];
  readonly organs: readonly LabeledItem[];
  readonly hormones: readonly HormoneInfo[];
  readonly states: readonly BodyState[];
  readonly sort?: SortConfig;
  readonly note?: string;
}

// ---------- Mô hình "nhịp trong ngày" (rhythm-chart) ----------

export interface MealSchedule {
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  /** Giờ ăn trong ngày, 0 đến 24 (có thể lẻ, ví dụ 12.5) */
  readonly meals: readonly number[];
  readonly note: string;
}

export interface RhythmChartConfig {
  readonly type: 'rhythm-chart';
  readonly title: string;
  /** Tên tín hiệu vẽ trên trục dọc, ví dụ "Ghrelin" */
  readonly signal: string;
  readonly schedules: readonly MealSchedule[];
  /** Bắt buộc nói rõ đây là hình dạng minh hoạ, không phải số đo */
  readonly caption: string;
}

// ---------- Mô hình "bản đồ bù trừ insulin" (insulin-map, từ M5) ----------

export interface InsulinProfile {
  readonly id: string;
  readonly group: string;
  readonly label: string;
  readonly hint?: string;
  /** Độ nhạy insulin, vị trí tương đối 0..1 trên bản đồ (không phải số đo) */
  readonly sensitivity: number;
  /** Lượng insulin tiết ra khi được kích thích, tương đối 0..1 */
  readonly secretion: number;
  /** Mỡ tích trong gan, cơ (mỡ "sai chỗ"), tương đối 0..1; chỉ dùng để vẽ tế bào */
  readonly ectopicFat: number;
  /** Các yếu tố chính đẩy chấm tới vị trí này, mỗi yếu tố vài chữ */
  readonly drivers: readonly string[];
  readonly note: string;
}

export interface InsulinJourney {
  readonly id: string;
  readonly label: string;
  /** Thứ tự id hồ sơ mà chấm đi qua */
  readonly steps: readonly string[];
}

export interface InsulinMapConfig {
  readonly type: 'insulin-map';
  readonly title: string;
  /** Id hồ sơ dùng làm đường so sánh mờ trên biểu đồ sau ăn */
  readonly reference: string;
  readonly groups: readonly LabeledItem[];
  readonly profiles: readonly InsulinProfile[];
  readonly journeys?: readonly InsulinJourney[];
  /** Bắt buộc nói rõ đây là mô hình minh hoạ */
  readonly caption: string;
}

// ---------- Thang đường huyết (glucose-gauge, từ M6) ----------

export interface GlucosePreset {
  readonly id: string;
  readonly label: string;
  /** Đường huyết, mmol/L (chế độ "nhiều tháng": mức trung bình) */
  readonly mmol: number;
  readonly duration: 'hours' | 'months';
  readonly insulin: 'enough' | 'lacking';
  readonly note: string;
}

export interface GlucoseGaugeConfig {
  readonly type: 'glucose-gauge';
  readonly title: string;
  /** Hai đầu thanh trượt, mmol/L */
  readonly min: number;
  readonly max: number;
  /** Ngưỡng có nguồn (mmol/L): hạ đường huyết mức 2 và 1, giới hạn đói bình thường, ngưỡng thận */
  readonly thresholds: {
    readonly hypoSevere: number;
    readonly hypo: number;
    readonly normalTop: number;
    readonly renal: number;
  };
  /** Cùng các ngưỡng đó viết theo mg/dL như nguồn công bố (đổi máy móc 5,6 × 18 sẽ ra 101, không phải 100) */
  readonly thresholdsMg: {
    readonly hypoSevere: number;
    readonly hypo: number;
    readonly normalTop: number;
    readonly renal: number;
  };
  readonly presets: readonly GlucosePreset[];
  /** Chữ cho bốn hệ luỵ (thẻ bên dưới hình), sáng lên khi đang xảy ra */
  readonly cards: Readonly<
    Record<GlucoseEffectId, { readonly title: string; readonly text: string }>
  >;
  readonly caption: string;
}

export type GlucoseEffectId = 'water' | 'glycation' | 'starving' | 'brain';

// ---------- Nhịn ăn (fasting-explorer, từ M7) ----------

/** Độ mạnh bằng chứng, từ mạnh tới yếu */
export type EvidenceLevel = 'human-trial' | 'human-observational' | 'animal' | 'cell' | 'none';

export interface FastingStage {
  readonly id: string;
  readonly from: number;
  readonly to: number;
  readonly label: string;
  readonly summary: string;
}

export interface FastingSeries {
  readonly id: 'insulin' | 'glycogen' | 'fat' | 'ketone' | 'gh' | 'gluconeo';
  readonly label: string;
  /** [giờ, mức tương đối 0..1]; mốc có nguồn ghi trong V11 */
  readonly knots: readonly (readonly [number, number])[];
}

/** Một điều đã biết về cơ thể khi nhịn, kèm độ mạnh bằng chứng */
export interface FastingFact {
  readonly id: string;
  readonly topic: string;
  /** Khoảng giờ nhịn mà điều này nói tới, để sáng lên theo con trượt */
  readonly from: number;
  readonly to: number;
  /** Ý chính, một dòng */
  readonly title: string;
  /** Giải thích ngắn và con số có nguồn */
  readonly text: string;
  readonly level: EvidenceLevel;
}

/**
 * Thanh tỉ lệ hai phần (ví dụ đường / mỡ). Phần "high" lấy từ một chuỗi có ý nghĩa tỉ lệ thật
 * (phần năng lượng từ mỡ, phần đường gan tự làm). Trước giờ `from` thì hiện `beforeText` thay cho thanh.
 */
export interface FastingSplit {
  readonly id: string;
  readonly label: string;
  readonly series: FastingSeries['id'];
  readonly low: string;
  readonly high: string;
  readonly from?: number;
  readonly beforeText?: string;
}

export interface DaySchedule {
  readonly id: string;
  readonly label: string;
  readonly events: readonly {
    readonly hour: number;
    readonly kind: 'meal' | 'snack';
    readonly label: string;
  }[];
  readonly note: string;
}

export interface FastingExplorerConfig {
  readonly type: 'fasting-explorer';
  readonly title: string;
  readonly timeline: {
    readonly maxHours: number;
    readonly stages: readonly FastingStage[];
    readonly series: readonly FastingSeries[];
    readonly topics: readonly LabeledItem[];
    readonly splits: readonly FastingSplit[];
    readonly facts: readonly FastingFact[];
  };
  readonly day: {
    readonly mealHours: number;
    readonly snackHours: number;
    readonly deepAfter: number;
    readonly schedules: readonly DaySchedule[];
  };
  readonly caption: string;
}

/** Union phân biệt theo `type`: TypeScript tự thu hẹp kiểu trong @switch / if. */
export type InteractiveConfig =
  | SliderModelConfig
  | RouteStepperConfig
  | StatePanelConfig
  | RhythmChartConfig
  | InsulinMapConfig
  | GlucoseGaugeConfig
  | FastingExplorerConfig
  | StomachWallConfig
  | UrateBalanceConfig
  | LdlLifetimeConfig
  | CalorieFunnelConfig;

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

/** Mức axit tương đối (0..1): lượng tiết ra và độ chua trong lòng dạ dày */
export interface AcidLevel {
  readonly output: number;
  readonly lumen: number;
}

export type StomachCauseId = 'hp' | 'nsaid';
export type StomachTreatmentId = 'none' | 'antacid' | 'ppi' | 'erad';
export type StomachNowKey = 'healthy' | 'pain' | 'buffered' | 'antacid' | 'suppressed';
export type StomachLaterKey =
  'healthy' | 'unhealed' | 'relapse-hp' | 'stop-nsaid' | 'cured' | 'cured-stop-nsaid' | 'no-hp';

export interface StomachCause {
  readonly id: StomachCauseId;
  readonly label: string;
  /** Phần lớp bảo vệ bị mất (0..1) */
  readonly damage: number;
}

export interface StomachTreatment {
  readonly id: StomachTreatmentId;
  readonly label: string;
  /** Thuốc làm gì, một câu */
  readonly how: string;
  /** Hệ số nhân lên mức axit (1 = không đổi) */
  readonly acid: AcidLevel;
}

export interface StomachVerdict {
  readonly title: string;
  readonly text: string;
}

export interface StomachWallConfig {
  readonly type: 'stomach-wall';
  readonly title: string;
  readonly meal: { readonly fasting: AcidLevel; readonly fed: AcidLevel };
  /** Độ chua trong lòng từ mức này trở lên thì chỗ tổn thương thấy xót */
  readonly painAbove: number;
  readonly causes: readonly StomachCause[];
  readonly treatments: readonly StomachTreatment[];
  readonly now: Readonly<Record<StomachNowKey, StomachVerdict>>;
  readonly later: Readonly<Record<StomachLaterKey, StomachVerdict>>;
  readonly caption: string;
}

export interface UrateVerdict {
  readonly title: string;
  readonly text: string;
}

export type UrateZone = 'above' | 'between' | 'below';
export type CrystalState = 'growing' | 'stable' | 'dissolving';
export type FlareState = 'none' | 'burning' | 'calmed';

export interface UrateKidney {
  readonly id: 'normal' | 'weak';
  readonly label: string;
  /** Hệ số nhân lên khả năng thải của thận (1 = bình thường) */
  readonly factor: number;
}

export interface UrateFood {
  readonly id: string;
  readonly label: string;
  /** Cộng vào nguồn vào từ thức ăn (âm = làm giảm urate) */
  readonly production: number;
  /** Ghi chú hiện khi chọn, ví dụ "không làm tăng urate" */
  readonly note?: string;
}

export interface UrateTreatment {
  readonly id: 'none' | 'start' | 'target';
  readonly label: string;
  readonly how: string;
  /** Hệ số nhân lên lượng urate cơ thể sinh ra */
  readonly productionFactor: number;
  /** Chỉnh liều theo xét nghiệm tới mục tiêu: mức urate kéo về `scale.targetReach` */
  readonly toTarget?: boolean;
}

export interface UrateBalanceConfig {
  readonly type: 'urate-balance';
  readonly title: string;
  /** Mốc trên thang (mg/dL): bão hoà, mục tiêu điều trị; base = mức của người thận bình thường, ăn thường */
  readonly scale: {
    readonly max: number;
    readonly saturation: number;
    readonly target: number;
    readonly base: number;
    readonly targetReach: number;
    /** Nhãn hai mốc, ví dụ "6,8 mg/dL (khoảng 405 µmol/L)" */
    readonly saturationLabel: string;
    readonly targetLabel: string;
  };
  /** Tỉ lệ nguồn vào và đường ra lúc bình thường (khoảng 2/3 và 1/3) */
  readonly flows: {
    readonly endogenous: number;
    readonly diet: number;
    readonly kidney: number;
    readonly gut: number;
  };
  readonly kidneys: readonly UrateKidney[];
  readonly foods: readonly UrateFood[];
  readonly treatments: readonly UrateTreatment[];
  readonly verdicts: {
    readonly urate: Readonly<Record<UrateZone, UrateVerdict>>;
    readonly crystals: Readonly<Record<CrystalState, UrateVerdict>>;
    readonly flare: Readonly<Record<FlareState, UrateVerdict>>;
  };
  readonly caption: string;
}

export type PlaqueZone = 'early' | 'growing' | 'risk';

export interface LdlBase {
  readonly id: string;
  readonly label: string;
  /** LDL nền do gen, mmol/L */
  readonly ldl: number;
}

export interface LdlFood {
  readonly id: string;
  readonly label: string;
  /** Cộng vào LDL, mmol/L (âm = giảm) */
  readonly ldl: number;
  readonly note?: string;
}

export interface LdlRisk {
  readonly id: string;
  readonly label: string;
  /** Hệ số nhân tốc độ LDL bị giữ lại trong thành mạch */
  readonly factor: number;
}

export interface LdlTreatment {
  readonly id: string;
  readonly label: string;
  readonly how: string;
  /** Tuổi bắt đầu dùng thuốc; không có = không dùng */
  readonly fromAge?: number;
  /** Hệ số nhân LDL khi đang dùng thuốc */
  readonly factor: number;
}

export interface LdlLifetimeConfig {
  readonly type: 'ldl-lifetime';
  readonly title: string;
  readonly ages: { readonly min: number; readonly max: number; readonly start: number };
  /** Gánh nặng (mmol/L × năm, đã nhân yếu tố nguy cơ) bắt đầu vùng dễ có biến cố — minh hoạ */
  readonly threshold: number;
  readonly bases: readonly LdlBase[];
  readonly foods: readonly LdlFood[];
  readonly risks: readonly LdlRisk[];
  readonly treatments: readonly LdlTreatment[];
  readonly verdicts: Readonly<
    Record<PlaqueZone, { readonly title: string; readonly text: string }>
  >;
  /** Câu về tuổi chạm vùng nguy cơ; {age} được thay bằng số tuổi */
  readonly crossText: string;
  readonly noCrossText: string;
  readonly caption: string;
}

/** Khoảng hệ số [thấp, cao] nhân lên một con số */
export type Range = readonly [number, number];

export interface CalorieMeal {
  readonly id: string;
  readonly label: string;
  /** Con số trên nhãn hoặc bảng tra, kcal */
  readonly labelKcal: number;
  /** Phần năng lượng từ đạm, tinh bột, chất béo (cộng lại bằng 1) */
  readonly protein: number;
  readonly carb: number;
  readonly fat: number;
  /** Năng lượng thật trong phần ăn so với nhãn */
  readonly content: Range;
  /** Phần hấp thu so với cách tính Atwater (đã trừ thất thoát trung bình) */
  readonly absorb: Range;
  readonly note: string;
}

export interface CalorieChoice {
  readonly id: string;
  readonly label: string;
  /** Khoảng sai số của cách đo này */
  readonly factor: Range;
}

export type CalorieStageId = 'label' | 'content' | 'absorbed' | 'net';
export type BalanceKey = 'uncertain' | 'deficit' | 'surplus';

export interface CalorieFunnelConfig {
  readonly type: 'calorie-funnel';
  readonly title: string;
  readonly meals: readonly CalorieMeal[];
  /** Chi phí tiêu hoá (phần năng lượng mất khi tiêu hoá) theo từng chất */
  readonly tef: { readonly protein: Range; readonly carb: Range; readonly fat: Range };
  readonly stages: readonly {
    readonly id: CalorieStageId;
    readonly label: string;
    readonly hint: string;
  }[];
  readonly day: {
    /** Lượng ăn ghi lại và tiêu hao ước tính, kcal/ngày */
    readonly intake: number;
    readonly burn: number;
    readonly methods: readonly CalorieChoice[];
    readonly burnSources: readonly CalorieChoice[];
    readonly verdicts: Readonly<
      Record<BalanceKey, { readonly title: string; readonly text: string }>
    >;
  };
  readonly caption: string;
}
