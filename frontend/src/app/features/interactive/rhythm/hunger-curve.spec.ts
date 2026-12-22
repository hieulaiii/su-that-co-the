import { hoursForward, hungerCurve, hungerLevel } from './hunger-curve';

describe('hunger-curve', () => {
  it('khoảng cách trên vòng 24 giờ đi qua nửa đêm', () => {
    expect(hoursForward(22, 2)).toBe(4);
    expect(hoursForward(7, 12)).toBe(5);
    expect(hoursForward(12, 12)).toBe(0);
  });

  it('đỉnh ngay trước bữa, đáy trong khoảng một giờ sau ăn', () => {
    const meals = [7, 12, 19];
    const justBefore = hungerLevel(meals, 11.95);
    const twoHoursBefore = hungerLevel(meals, 10);
    const oneHourAfter = hungerLevel(meals, 13);
    expect(justBefore).toBeGreaterThan(twoHoursBefore);
    expect(oneHourAfter).toBeLessThan(twoHoursBefore);
  });

  it('một bữa tối: chỉ một đỉnh trong ngày, ngay trước 19 giờ', () => {
    const levels = hungerCurve([19]).map((p) => p.level);
    // bỏ các đoạn đi ngang rồi đếm số lần "đang lên chuyển sang đi xuống"
    const trend = levels
      .slice(1)
      .map((v, i) => Math.sign(v - levels[i]))
      .filter((d) => d !== 0);
    const peaks = trend.filter((d, i) => i > 0 && trend[i - 1] > 0 && d < 0).length;
    expect(peaks).toBe(1);

    const curve = hungerCurve([19]);
    const max = curve.reduce((a, b) => (b.level > a.level ? b : a));
    expect(max.hour).toBeGreaterThan(18);
    expect(max.hour).toBeLessThanOrEqual(19);
  });

  it('nhịn lâu hơn thì nền cao hơn: giữa chiều, lịch một bữa cao hơn lịch ba bữa', () => {
    expect(hungerLevel([19], 15)).toBeGreaterThan(hungerLevel([7, 12, 19], 15));
  });

  it('mọi giá trị nằm trong 0 → 1, kể cả lịch rỗng', () => {
    for (const meals of [[], [7, 12, 19], [12, 19], [19], [23.5, 0.5]]) {
      for (const p of hungerCurve(meals)) {
        expect(p.level).toBeGreaterThanOrEqual(0);
        expect(p.level).toBeLessThanOrEqual(1);
      }
    }
  });
});
