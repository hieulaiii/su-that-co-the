/**
 * Mô hình bù trừ insulin, dạng thuần (không Angular) để test riêng.
 *
 * Ý tưởng (Kahn, "disposition index"): ở người khỏe, tích "độ nhạy insulin × lượng insulin tiết ra"
 * gần như không đổi, vẽ ra một đường hyperbol. Độ nhạy giảm thì tụy tiết nhiều hơn để bù; khi tích
 * rơi xuống dưới mức người khỏe, đường huyết bắt đầu tăng.
 *
 * MỌI con số ở đây là hằng số hình học để vẽ hình dạng, KHÔNG phải số đo sinh lý. Ba hình trong bài
 * (bản đồ, tế bào, đường cong sau ăn) đều tính từ cùng hai toạ độ của một hồ sơ, nên không thể vẽ lệch nhau.
 */

/** Tích độ nhạy × tiết của người khỏe trong toạ độ tương đối 0..1 (đường cong đi qua (1; 0.25) và (0.25; 1)). */
export const HEALTHY_PRODUCT = 0.25;

export interface Coordinates {
  /** Độ nhạy insulin tương đối, 0..1 */
  readonly sensitivity: number;
  /** Lượng insulin tế bào beta tiết ra khi được kích thích, tương đối 0..1 */
  readonly secretion: number;
}

export type Zone = 'ok' | 'strain' | 'fail';

export const ZONE_TEXT: Record<Zone, string> = {
  ok: 'Đủ cửa mở: đường huyết về bình thường',
  strain: 'Vẫn đủ cửa, nhưng tụy phải tiết rất nhiều insulin',
  fail: 'Thiếu cửa mở: đường ở lại trong máu, đường huyết tăng',
};

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smoothstep = (lo: number, hi: number, v: number) => {
  const t = clamp((v - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
};

/** Khả năng bù so với người khỏe: 1 = đúng trên đường cong, < 1 = dưới đường cong. */
export function compensation({ sensitivity, secretion }: Coordinates): number {
  return (sensitivity * secretion) / HEALTHY_PRODUCT;
}

/**
 * ok: bù đủ và tụy không phải gồng; strain: vẫn bù đủ nhưng phải tiết rất nhiều, hoặc đã hụt nhẹ;
 * fail: không còn bù kịp, đường huyết tăng.
 */
export function zoneOf(c: Coordinates): Zone {
  const rel = compensation(c);
  if (rel < 0.75) return 'fail';
  if (rel < 0.9 || c.secretion > 0.7) return 'strain';
  return 'ok';
}

/** Điểm trên đường cong bù trừ khỏe, để vẽ: y = HEALTHY_PRODUCT / x. */
export function healthyCurve(from = HEALTHY_PRODUCT, to = 1, steps = 48): Coordinates[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const sensitivity = from + ((to - from) * i) / steps;
    return { sensitivity, secretion: HEALTHY_PRODUCT / sensitivity };
  });
}

// ---------- Đường cong sau bữa ăn ----------

/** 0 → 180 phút, mỗi 2,5 phút: số điểm cố định để hoạt ảnh nội suy được giữa hai hồ sơ. */
export const MEAL_MINUTES = Array.from({ length: 73 }, (_, i) => i * 2.5);

/** Cái "bướu" chuẩn hoá: bằng 1 tại `peak`, dạng gamma với độ dốc k. */
function bump(t: number, peak: number, k: number): number {
  if (t <= 0) return 0;
  const r = t / peak;
  return Math.pow(r, k) * Math.exp(k * (1 - r));
}

/** Mức pha tiết sớm còn lại, 0..1: mất dần khi khả năng bù tụt khỏi vùng khỏe. */
export function firstPhase(c: Coordinates): number {
  return smoothstep(0.55, 0.95, compensation(c));
}

export interface MealCurves {
  readonly glucose: readonly number[];
  readonly insulin: readonly number[];
}

/**
 * Đường huyết và insulin minh hoạ sau một bữa ăn, cùng thang tương đối (0 = thấp, 1 = rất cao).
 * - Insulin: đỉnh nhọn ngắn (pha sớm) + bướu chậm (pha muộn), biên độ theo lượng tiết; mất pha sớm thì
 *   pha muộn dồn về sau.
 * - Đường huyết: càng hụt bù thì lên càng cao, về càng chậm; hụt nặng thì cả mức lúc đói cũng tăng.
 */
export function mealCurves(c: Coordinates): MealCurves {
  const rel = compensation(c);
  const deficit = clamp(1 - rel);
  const fp = firstPhase(c);

  const glucoseBase = 0.16 + 0.3 * clamp(1 - rel / 0.6);
  const glucoseRise = 0.22 + 0.5 * deficit;
  const glucosePeak = 35 + 60 * deficit;

  const amplitude = c.secretion;
  const insulinBase = 0.03 + 0.12 * c.secretion;
  const latePeak = 50 + 40 * (1 - fp);

  return {
    glucose: MEAL_MINUTES.map((t) => glucoseBase + glucoseRise * bump(t, glucosePeak, 2)),
    insulin: MEAL_MINUTES.map(
      (t) =>
        insulinBase +
        amplitude * 0.85 * fp * Math.exp(-(((t - 7) / 5) ** 2)) +
        amplitude * 0.8 * bump(t, latePeak, 2),
    ),
  };
}

// ---------- Tế bào cơ: insulin → tín hiệu → GLUT4 lên màng ----------

/** Số "cửa" GLUT4 cần đưa lên màng để xử lý một bữa ăn trong hình (con số để vẽ, không phải số đo). */
export const GLUT4_NEEDED = 6;
/** Số GLUT4 mà riêng việc co cơ kéo lên được, không cần insulin. */
export const EXERCISE_GLUT4 = 3;

export interface Glut4Picture {
  /** Số "chìa" insulin tụy gửi tới (0..6) */
  readonly keys: number;
  /** Độ mạnh tín hiệu từ thụ thể xuống kho GLUT4, 0..1 (chính là độ nhạy) */
  readonly signal: number;
  /** Số chỗ tín hiệu bị mỡ chặn (0..3) */
  readonly blocks: number;
  /** GLUT4 được insulin kéo lên màng */
  readonly viaInsulin: number;
  /** GLUT4 được co cơ kéo lên màng (đường riêng, không cần insulin) */
  readonly viaExercise: number;
  /** Tổng GLUT4 trên màng = số đường đi vào tế bào */
  readonly onMembrane: number;
  /** Số chấm đường còn lại trong máu (1..7) */
  readonly sugarInBlood: number;
}

/**
 * Phép nhân trung tâm của bài: GLUT4 lên màng = lượng insulin × độ nhạy (tín hiệu tới được kho).
 * Người khỏe: ít insulin, tín hiệu thông → đủ 6. Người béo: nhiều insulin, tín hiệu nghẽn → vẫn đủ 6
 * nhờ tụy gồng. Tiểu đường: không đủ. Co cơ là đường thứ hai, cộng thêm mà không cần insulin.
 */
export function glut4Picture(
  c: Coordinates & { readonly ectopicFat: number },
  exercising = false,
): Glut4Picture {
  const keys = Math.round(clamp(c.secretion) * 6);
  const viaInsulin = keys ? Math.round(GLUT4_NEEDED * clamp(compensation(c))) : 0;
  const viaExercise = exercising ? Math.min(EXERCISE_GLUT4, GLUT4_NEEDED - viaInsulin) : 0;
  const onMembrane = viaInsulin + viaExercise;
  return {
    keys,
    signal: clamp(c.sensitivity),
    blocks: Math.round(clamp(c.ectopicFat) * 3),
    viaInsulin,
    viaExercise,
    onMembrane,
    sugarInBlood: 1 + GLUT4_NEEDED - onMembrane,
  };
}
