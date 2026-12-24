/**
 * Hệ luỵ của mức đường huyết, dạng thuần để test riêng.
 *
 * Ngưỡng (hạ đường huyết, giới hạn bình thường, ngưỡng thận) KHÔNG viết cứng ở đây: chúng đến từ cấu hình
 * bài học (có nguồn trong V10) qua `GlucoseThresholds`. File này chỉ giữ:
 * - công thức HbA1c ↔ đường huyết trung bình của nghiên cứu ADAG (Nathan 2008): eAG(mg/dL) = 28,7 × A1C − 46,7;
 * - hệ số đổi đơn vị 1 mmol/L glucose = 18 mg/dL (khối lượng mol glucose ≈ 180 g/mol);
 * - các hệ số vẽ hình (số chấm, độ đầy thanh), ghi rõ là để minh hoạ.
 */

export type Duration = 'hours' | 'months';
export type InsulinState = 'enough' | 'lacking';

export interface GlucoseThresholds {
  /** Hạ đường huyết mức 2 (nặng) */
  readonly hypoSevere: number;
  /** Hạ đường huyết mức 1 */
  readonly hypo: number;
  /** Giới hạn trên lúc đói bình thường */
  readonly normalTop: number;
  /** Ngưỡng thận: trên mức này đường bắt đầu lọt vào nước tiểu */
  readonly renal: number;
  /** Đầu thang của thanh trượt */
  readonly max: number;
}

export interface GlucoseState {
  /** Đường huyết, mmol/L. Ở chế độ "nhiều tháng" là mức trung bình. */
  readonly mmol: number;
  readonly duration: Duration;
  readonly insulin: InsulinState;
}

export type Zone = 'hypo-severe' | 'hypo' | 'normal' | 'elevated' | 'spill';

export const MG_PER_MMOL = 18;
export const toMgDl = (mmol: number) => Math.round(mmol * MG_PER_MMOL);

/** HbA1c (%) ước tính từ đường huyết trung bình, theo phương trình ADAG. */
export function estimatedA1c(averageMmol: number): number {
  return (averageMmol * MG_PER_MMOL + 46.7) / 28.7;
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

export function zoneOf(mmol: number, t: GlucoseThresholds): Zone {
  if (mmol < t.hypoSevere) return 'hypo-severe';
  if (mmol < t.hypo) return 'hypo';
  if (mmol < t.normalTop) return 'normal';
  if (mmol < t.renal) return 'elevated';
  return 'spill';
}

export interface Effects {
  readonly zone: Zone;
  /** Nhiên liệu tới não, 0..1 */
  readonly brainFuel: number;
  /** Lượng đường lọt qua thận, 0..1 (0 dưới ngưỡng thận) */
  readonly kidneySpill: number;
  /** Nhiên liệu bên trong tế bào cơ, mỡ, 0..1 */
  readonly cellFuel: number;
  /** Ketone sinh ra do phải đốt mỡ thay đường, 0..1 */
  readonly ketones: number;
  /** HbA1c ước tính; null khi chỉ vài giờ (HbA1c phản ánh 2-3 tháng nên chưa đổi) */
  readonly a1c: number | null;
  /** Số "nhãn đường" dính trên hồng cầu để vẽ (0..6) */
  readonly stickers: number;
  /** Số chấm đường trong mạch để vẽ */
  readonly sugarDots: number;
  /** Bốn hệ luỵ, bật/tắt */
  readonly brainShort: boolean;
  readonly waterLoss: boolean;
  readonly glycation: boolean;
  readonly starving: boolean;
}

export function effectsOf(s: GlucoseState, t: GlucoseThresholds): Effects {
  const zone = zoneOf(s.mmol, t);
  // Não: đủ khi từ ngưỡng hạ đường huyết trở lên, tụt dần bên dưới (hệ số vẽ hình)
  const brainFuel = s.mmol >= t.hypo ? 1 : clamp(0.15 + (0.85 * (s.mmol - 2)) / (t.hypo - 2));
  const kidneySpill = clamp((s.mmol - t.renal) / (t.max - t.renal));
  const lacking = s.insulin === 'lacking';
  // Có insulin: tế bào lấy được đường nếu máu không quá thấp. Thiếu insulin: đói dù máu đầy đường.
  const cellFuel = lacking ? 0.15 : s.mmol >= t.hypo ? 1 : brainFuel;
  const ketones = lacking ? 1 : 0;
  const a1c = s.duration === 'months' ? estimatedA1c(s.mmol) : null;
  // 5% ≈ người khỏe, 11% ≈ rất cao: chia thành 0..6 nhãn để vẽ
  const stickers = a1c === null ? 0 : Math.round(clamp((a1c - 5) / 6) * 6);

  return {
    zone,
    brainFuel,
    kidneySpill,
    cellFuel,
    ketones,
    a1c,
    stickers,
    sugarDots: Math.round(clamp(s.mmol / t.max) * 22) + 1,
    brainShort: s.mmol < t.hypo,
    waterLoss: kidneySpill > 0,
    glycation: stickers > 0,
    starving: lacking,
  };
}
