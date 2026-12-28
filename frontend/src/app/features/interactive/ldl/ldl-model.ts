import { LdlLifetimeConfig, PlaqueZone } from '../../../core/content/content.models';

export interface LdlPick {
  readonly base: string;
  readonly foods: ReadonlySet<string>;
  readonly risks: ReadonlySet<string>;
  readonly treatment: string;
}

/** LDL không xuống dưới mức này trong mô hình (tránh số âm khi cộng các món) */
const FLOOR = 0.5;

/** LDL (mmol/L) ở một tuổi: nền do gen + ăn uống, nhân hệ số thuốc nếu đã bắt đầu dùng */
export function ldlAt(cfg: LdlLifetimeConfig, pick: LdlPick, age: number): number {
  const base = cfg.bases.find((b) => b.id === pick.base)?.ldl ?? cfg.bases[0].ldl;
  const diet = cfg.foods.filter((f) => pick.foods.has(f.id)).reduce((sum, f) => sum + f.ldl, 0);
  const t = cfg.treatments.find((x) => x.id === pick.treatment);
  const onDrug = t?.fromAge !== undefined && age >= t.fromAge;
  return Math.max(FLOOR, base + diet) * (onDrug ? t.factor : 1);
}

/** Tích các hệ số của yếu tố làm thành mạch giữ LDL nhiều hơn */
export function riskFactor(cfg: LdlLifetimeConfig, pick: LdlPick): number {
  return cfg.risks.filter((r) => pick.risks.has(r.id)).reduce((prod, r) => prod * r.factor, 1);
}

/**
 * Gánh nặng LDL tích luỹ từ lúc sinh tới từng tuổi (giống "bao-năm" của thuốc lá): mỗi năm cộng
 * LDL năm đó × hệ số yếu tố nguy cơ. Phần tử thứ i là gánh nặng khi tròn i tuổi.
 */
export function burdenCurve(cfg: LdlLifetimeConfig, pick: LdlPick): number[] {
  const k = riskFactor(cfg, pick);
  const out = [0];
  for (let age = 0; age < cfg.ages.max; age++) {
    out.push(out[age] + ldlAt(cfg, pick, age) * k);
  }
  return out;
}

/** Tuổi đầu tiên gánh nặng chạm ngưỡng, hoặc null nếu chưa chạm trong khoảng tuổi */
export function crossAge(curve: readonly number[], threshold: number): number | null {
  const i = curve.findIndex((b) => b >= threshold);
  return i < 0 ? null : i;
}

export function plaqueZone(burden: number, threshold: number): PlaqueZone {
  const ratio = burden / threshold;
  if (ratio >= 1) return 'risk';
  return ratio >= 0.5 ? 'growing' : 'early';
}

/** Số thập phân kiểu Việt Nam: 3,2 */
export const viNumber = (v: number, digits = 1) => v.toFixed(digits).replace('.', ',');
