/**
 * Mô hình thuần cho bài nhịn ăn (không Angular, test riêng).
 *
 * Hai phần:
 * 1. Dòng thời gian 0-72 giờ: mỗi đại lượng (insulin, glycogen gan, mỡ, ketone...) là một đường gấp khúc
 *    nối các điểm mốc. Điểm mốc nằm trong CẤU HÌNH bài học (V11), có nguồn; ở đây chỉ có phép nội suy.
 * 2. Một ngày ăn: từ danh sách giờ ăn, tính mỗi giờ trong ngày đang ở trạng thái nào (đang hấp thu,
 *    sau hấp thu, đói sâu). Ngày được coi là lặp lại: bữa cuối hôm qua vẫn tính cho sáng nay.
 */

/** [giờ, giá trị 0..1] */
export type Knot = readonly [number, number];

/** Nội suy tuyến tính giữa các điểm mốc; ngoài hai đầu thì giữ giá trị đầu/cuối. */
export function valueAt(knots: readonly Knot[], hour: number): number {
  if (!knots.length) return 0;
  if (hour <= knots[0][0]) return knots[0][1];
  for (let i = 1; i < knots.length; i++) {
    const [h1, v1] = knots[i];
    if (hour <= h1) {
      const [h0, v0] = knots[i - 1];
      return v0 + ((v1 - v0) * (hour - h0)) / (h1 - h0);
    }
  }
  return knots[knots.length - 1][1];
}

/** Lấy mẫu đều để vẽ; số điểm cố định nên hoạt ảnh nội suy được. */
export function sample(knots: readonly Knot[], maxHour: number, steps = 144): number[] {
  return Array.from({ length: steps + 1 }, (_, i) => valueAt(knots, (maxHour * i) / steps));
}

export interface Span {
  readonly id: string;
  readonly from: number;
  readonly to: number;
}

/** Khoảng chứa giờ `hour` (khoảng cuối cùng nhận cả mốc cuối). */
export function spanAt<T extends Span>(spans: readonly T[], hour: number): T | undefined {
  return spans.find((s, i) => hour >= s.from && (hour < s.to || i === spans.length - 1));
}

// ---------- Một ngày ăn ----------

export type EatKind = 'meal' | 'snack';
export interface EatEvent {
  readonly hour: number;
  readonly kind: EatKind;
}
export interface DayRules {
  /** Số giờ "đang hấp thu" sau một bữa chính */
  readonly mealHours: number;
  /** Số giờ "đang hấp thu" sau một bữa phụ (minh hoạ) */
  readonly snackHours: number;
  /** Kể từ lần ăn cuối bao nhiêu giờ thì coi là "đói sâu" */
  readonly deepAfter: number;
}

export type DayState = 'fed' | 'post' | 'deep';

/** Số giờ đã trôi qua kể từ lần ăn gần nhất trước (hoặc đúng) thời điểm t, ngày lặp vòng 24 giờ. */
function sinceLast(events: readonly EatEvent[], t: number): { hours: number; event: EatEvent } {
  let best = { hours: Infinity, event: events[0] };
  for (const e of events) {
    const d = (((t - e.hour) % 24) + 24) % 24;
    if (d < best.hours) best = { hours: d, event: e };
  }
  return best;
}

export function stateAt(events: readonly EatEvent[], rules: DayRules, t: number): DayState {
  if (!events.length) return 'deep';
  // Đang hấp thu nếu còn nằm trong cửa sổ của BẤT KỲ lần ăn nào (bữa phụ có thể chồng lên bữa chính)
  const fed = events.some((e) => {
    const d = (((t - e.hour) % 24) + 24) % 24;
    return d < (e.kind === 'meal' ? rules.mealHours : rules.snackHours);
  });
  if (fed) return 'fed';
  return sinceLast(events, t).hours >= rules.deepAfter ? 'deep' : 'post';
}

export interface DaySegment {
  readonly state: DayState;
  readonly from: number;
  readonly to: number;
}

/** Chia 24 giờ thành các đoạn liên tiếp cùng trạng thái (độ phân giải 15 phút). */
export function daySegments(
  events: readonly EatEvent[],
  rules: DayRules,
  step = 0.25,
): DaySegment[] {
  const out: DaySegment[] = [];
  for (let t = 0; t < 24; t += step) {
    const state = stateAt(events, rules, t);
    const last = out[out.length - 1];
    if (last && last.state === state) out[out.length - 1] = { ...last, to: t + step };
    else out.push({ state, from: t, to: t + step });
  }
  return out;
}

export interface DayStats {
  readonly fedHours: number;
  readonly deepHours: number;
  /** Khoảng dài nhất giữa hai lần ăn liên tiếp (vòng qua đêm) */
  readonly longestGap: number;
  readonly eatings: number;
}

export function dayStats(events: readonly EatEvent[], rules: DayRules): DayStats {
  const segs = daySegments(events, rules);
  const total = (s: DayState) =>
    segs.filter((x) => x.state === s).reduce((a, x) => a + x.to - x.from, 0);
  const hours = [...events].map((e) => e.hour).sort((a, b) => a - b);
  const gaps = hours.map((h, i) => (i === hours.length - 1 ? hours[0] + 24 - h : hours[i + 1] - h));
  return {
    fedHours: total('fed'),
    deepHours: total('deep'),
    longestGap: hours.length ? Math.max(...gaps) : 24,
    eatings: events.length,
  };
}

/**
 * Đường insulin minh hoạ trong ngày (0..1): mỗi lần ăn thêm một "bướu" lên nhanh rồi giảm,
 * bữa phụ nhỏ hơn bữa chính. Chỉ để thấy số lần insulin nhô lên, không phải số đo.
 */
export function dayInsulin(events: readonly EatEvent[], steps = 96): number[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (24 * i) / steps;
    let v = 0.08;
    for (const e of events) {
      const d = (((t - e.hour) % 24) + 24) % 24;
      const amp = e.kind === 'meal' ? 0.85 : 0.45;
      const peak = e.kind === 'meal' ? 0.75 : 0.5;
      const r = d / peak;
      v += amp * r * r * Math.exp(2 * (1 - r));
    }
    return Math.min(1, v);
  });
}
