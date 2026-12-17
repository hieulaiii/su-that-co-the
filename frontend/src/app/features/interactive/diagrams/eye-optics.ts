/**
 * Mô hình quang học mắt rút gọn (reduced eye), quang hình học gần trục (paraxial).
 *
 * Giả định của mô hình (minh hoạ cơ chế, KHÔNG dùng để đo mắt):
 * - Giác mạc + thủy tinh thể gộp thành MỘT mặt khúc xạ, mắt không điều tiết.
 * - Mắt "chuẩn" của mô hình có trục nhãn cầu 24 mm (đo từ giác mạc) và hội tụ vật ở xa đúng trên võng mạc.
 * - Mặt khúc xạ tương đương nằm sau giác mạc PRINCIPAL_OFFSET_MM; chiết suất trong mắt N_EYE.
 *   Với các giá trị này, mắt có độ hội tụ ≈ 60 D và mỗi 1 mm dài thêm ≈ 2,7 D cận,
 *   khớp bậc độ lớn với số liệu StatPearls (~0,35 mm mỗi điốp).
 *   TODO(nguồn): bổ sung trích dẫn sách quang học mắt cho mô hình mắt rút gọn (Emsley).
 * - Kính đặt trước giác mạc VERTEX_MM.
 *
 * Quy ước: độ (D) = 1/mét; khoảng cách trong hàm tính bằng mm.
 */

export const N_EYE = 4 / 3;
export const EMMETROPIC_AXIAL_MM = 24;
export const PRINCIPAL_OFFSET_MM = 1.78;
export const VERTEX_MM = 12;
/** Độ hội tụ của mắt mô hình: hội tụ vật ở xa đúng trên võng mạc khi trục = 24 mm. */
export const EYE_POWER_D = (N_EYE * 1000) / (EMMETROPIC_AXIAL_MM - PRINCIPAL_OFFSET_MM);

export interface EyeOpticsInput {
  /** Trục nhãn cầu, mm, đo từ giác mạc tới võng mạc */
  readonly axialLength: number;
  /** Có đeo kính hay không */
  readonly glasses: boolean;
  /** Độ kính, D (âm = cầu lõm/phân kỳ, dương = cầu lồi/hội tụ) */
  readonly lensPower: number;
}

export interface EyeOpticsResult {
  /** Vị trí điểm hội tụ tính từ giác mạc (mm). Infinity nếu chùm tia không hội tụ trong mắt. */
  readonly focusFromCornea: number;
  /** Điểm hội tụ trừ vị trí võng mạc (mm): âm = trước võng mạc, dương = sau. */
  readonly focusShift: number;
  /** Độ khúc xạ của mắt trần (D): âm = cận, dương = viễn. */
  readonly refraction: number;
  /** Độ kính đặt ở khoảng cách VERTEX_MM để ảnh hội tụ đúng trên võng mạc (D). */
  readonly idealLens: number;
  /** Tỉ lệ chiều cao tia tại giác mạc so với trước kính (tia loe ra khi kính âm). */
  readonly corneaHeightFactor: number;
}

/** Vergence (D) của chùm tia vật ở xa khi tới giác mạc, sau khi qua kính độ F đặt cách d mm. */
function vergenceAtCornea(lensPower: number, glasses: boolean): number {
  if (!glasses || lensPower === 0) return 0;
  const d = VERTEX_MM / 1000;
  return lensPower / (1 - d * lensPower);
}

export function computeEyeOptics({
  axialLength,
  glasses,
  lensPower,
}: EyeOpticsInput): EyeOpticsResult {
  const effectiveLength = axialLength - PRINCIPAL_OFFSET_MM;

  // Vergence cần có ở giác mạc để ảnh rơi đúng võng mạc → chính là độ khúc xạ của mắt.
  const refraction = (N_EYE * 1000) / effectiveLength - EYE_POWER_D;

  // Kính cách mắt d: kính F tạo vergence F/(1 - dF) tại giác mạc. Giải ngược để vergence = refraction.
  const d = VERTEX_MM / 1000;
  const idealLens = refraction / (1 + d * refraction);

  const incoming = vergenceAtCornea(lensPower, glasses);
  const inside = incoming + EYE_POWER_D;
  const focusFromCornea =
    inside > 0 ? PRINCIPAL_OFFSET_MM + (N_EYE * 1000) / inside : Number.POSITIVE_INFINITY;

  const corneaHeightFactor = glasses ? 1 - d * lensPower : 1;

  return {
    focusFromCornea,
    focusShift: focusFromCornea - axialLength,
    refraction,
    idealLens,
    corneaHeightFactor,
  };
}
