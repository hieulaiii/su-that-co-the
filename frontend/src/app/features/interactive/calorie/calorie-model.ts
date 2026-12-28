import {
  BalanceKey,
  CalorieFunnelConfig,
  CalorieMeal,
  CalorieStageId,
  Range,
} from '../../../core/content/content.models';

export interface StageRange {
  readonly id: CalorieStageId;
  readonly lo: number;
  readonly hi: number;
}

/**
 * Từ con số trên nhãn tới năng lượng cơ thể thực sự dùng, qua ba lớp sai số nhân tiếp nhau:
 * năng lượng thật trong phần ăn, phần hấp thu, rồi trừ chi phí tiêu hoá (tính theo tỉ lệ đạm,
 * tinh bột, chất béo của món). Mỗi lớp là một khoảng, nên khoảng cuối rộng hơn khoảng đầu.
 */
export function funnel(meal: CalorieMeal, tef: CalorieFunnelConfig['tef']): StageRange[] {
  const label = meal.labelKcal;
  const content = scale([label, label], meal.content);
  const absorbed = scale(content, meal.absorb);
  const tefLo = meal.protein * tef.protein[0] + meal.carb * tef.carb[0] + meal.fat * tef.fat[0];
  const tefHi = meal.protein * tef.protein[1] + meal.carb * tef.carb[1] + meal.fat * tef.fat[1];
  // Chi phí tiêu hoá cao nhất cho năng lượng còn lại thấp nhất, và ngược lại
  const net: Range = [absorbed[0] * (1 - tefHi), absorbed[1] * (1 - tefLo)];
  return [
    { id: 'label', lo: label, hi: label },
    { id: 'content', lo: content[0], hi: content[1] },
    { id: 'absorbed', lo: absorbed[0], hi: absorbed[1] },
    { id: 'net', lo: net[0], hi: net[1] },
  ];
}

function scale(r: Range, f: Range): Range {
  return [r[0] * f[0], r[1] * f[1]];
}

export interface DayBalance {
  /** Ăn ghi lại trừ tiêu hao ước tính: con số trên giấy */
  readonly planned: number;
  readonly intake: Range;
  readonly burn: Range;
  /** Khoảng chênh lệch thật có thể có: ăn thấp nhất trừ tiêu hao cao nhất, và ngược lại */
  readonly balance: Range;
  readonly key: BalanceKey;
}

export function dayBalance(
  day: CalorieFunnelConfig['day'],
  methodId: string,
  burnId: string,
): DayBalance {
  const m = day.methods.find((x) => x.id === methodId)?.factor ?? [1, 1];
  const b = day.burnSources.find((x) => x.id === burnId)?.factor ?? [1, 1];
  const intake: Range = [day.intake * m[0], day.intake * m[1]];
  const burn: Range = [day.burn * b[0], day.burn * b[1]];
  const balance: Range = [intake[0] - burn[1], intake[1] - burn[0]];
  const key: BalanceKey = balance[1] < 0 ? 'deficit' : balance[0] > 0 ? 'surplus' : 'uncertain';
  return { planned: day.intake - day.burn, intake, burn, balance, key };
}

/** Làm tròn tới 10 kcal để không giả vờ chính xác tới từng kcal */
export const round10 = (v: number) => Math.round(v / 10) * 10;

/** Số có dấu kiểu Việt Nam: +120, −450 (dấu trừ thật), 1.250 */
export function signedKcal(v: number): string {
  const r = round10(v);
  const abs = Math.abs(r).toLocaleString('vi-VN');
  return r > 0 ? `+${abs}` : r < 0 ? `−${abs}` : '0';
}
