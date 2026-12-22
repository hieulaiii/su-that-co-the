/**
 * Đường ghrelin MINH HOẠ theo giờ trong ngày, tính từ lịch ăn. Kết quả là mức tương đối 0 → 1,
 * chỉ dùng để vẽ HÌNH DẠNG; không có đơn vị và không được hiển thị như số đo.
 *
 * Hình dạng theo mô tả trong nghiên cứu (nguồn ở bài học):
 *  - tăng dần trong khoảng 2 giờ trước mỗi bữa quen, đỉnh lúc bắt đầu ăn (Cummings 2001; nghiên cứu "học giờ ăn")
 *  - giảm về mức thấp trong khoảng 1 giờ sau ăn (Cummings 2001)
 *  - nhích dần lên khi nhịn lâu (ghrelin tăng khi nhịn)
 * Các hằng số dưới đây chỉ quyết định độ cong của hình, không phải số liệu sinh lý.
 */

const RISE_HOURS = 2;
const FALL_HOURS = 1;
const RECOVER_HOURS = 3;
const FAST_DRIFT_HOURS = 16;

const BASE = 0.3;
const TROUGH = 0.12;
const SURGE = 0.45;
const FAST_DRIFT = 0.2;

const DAY = 24;

/** Khoảng cách theo chiều kim đồng hồ trên vòng 24 giờ: từ `from` tới `to`. */
export function hoursForward(from: number, to: number): number {
  return (((to - from) % DAY) + DAY) % DAY;
}

/** Mức tín hiệu (0 → 1) tại giờ `t`, với lịch ăn lặp lại mỗi ngày. Không có bữa → chỉ có phần nhịn lâu. */
export function hungerLevel(meals: readonly number[], t: number): number {
  if (meals.length === 0) return BASE + FAST_DRIFT;

  // Bữa gần nhất đã qua và bữa sắp tới (lịch lặp lại hằng ngày nên tính trên vòng 24 giờ)
  const sinceLast = Math.min(...meals.map((m) => hoursForward(m, t)));
  const untilNext = Math.min(...meals.map((m) => hoursForward(t, m) || DAY));

  const surge = untilNext < RISE_HOURS ? SURGE * Math.pow(1 - untilNext / RISE_HOURS, 2) : 0;
  const drift = FAST_DRIFT * Math.min(1, sinceLast / FAST_DRIFT_HOURS);

  if (sinceLast < FALL_HOURS) {
    // vừa ăn: rơi từ đỉnh xuống đáy trong khoảng một giờ
    const peak = BASE + SURGE + drift;
    return clamp(peak + (TROUGH - peak) * (sinceLast / FALL_HOURS));
  }
  const recovered =
    TROUGH + (BASE - TROUGH) * Math.min(1, (sinceLast - FALL_HOURS) / RECOVER_HOURS);
  return clamp(recovered + drift + surge);
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));

export interface CurvePoint {
  readonly hour: number;
  readonly level: number;
}

/** Lấy mẫu cả ngày, mặc định mỗi 10 phút. */
export function hungerCurve(meals: readonly number[], stepHours = 1 / 6): CurvePoint[] {
  const points: CurvePoint[] = [];
  for (let h = 0; h <= DAY + 1e-9; h += stepHours) {
    const hour = Math.min(DAY, h);
    points.push({ hour, level: hungerLevel(meals, hour % DAY) });
  }
  return points;
}
