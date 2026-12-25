import {
  DayRules,
  dayInsulin,
  daySegments,
  dayStats,
  sample,
  spanAt,
  stateAt,
  valueAt,
} from './fasting-model';

const RULES: DayRules = { mealHours: 4, snackHours: 2, deepAfter: 12 };
const meal = (hour: number) => ({ hour, kind: 'meal' as const });
const snack = (hour: number) => ({ hour, kind: 'snack' as const });

describe('fasting-model: dòng thời gian', () => {
  const knots = [
    [0, 0.1],
    [14, 0.5],
    [22, 0.67],
    [42, 0.93],
  ] as const;

  it('nội suy đúng tại điểm mốc và giữa hai mốc', () => {
    expect(valueAt(knots, 14)).toBeCloseTo(0.5);
    expect(valueAt(knots, 18)).toBeCloseTo((0.5 + 0.67) / 2);
    expect(valueAt(knots, 72)).toBeCloseTo(0.93); // ngoài mốc cuối: giữ nguyên
  });

  it('lấy mẫu với số điểm cố định', () => {
    expect(sample(knots, 72)).toHaveLength(145);
  });

  it('tìm khoảng chứa một giờ, mốc cuối thuộc khoảng cuối', () => {
    const spans = [
      { id: 'a', from: 0, to: 4 },
      { id: 'b', from: 4, to: 72 },
    ];
    expect(spanAt(spans, 3.9)?.id).toBe('a');
    expect(spanAt(spans, 4)?.id).toBe('b');
    expect(spanAt(spans, 72)?.id).toBe('b');
  });
});

describe('fasting-model: một ngày ăn', () => {
  it('một bữa tối 19h: hấp thu 19-23h, đói sâu từ 7h sáng tới bữa', () => {
    const day = [meal(19)];
    expect(stateAt(day, RULES, 20)).toBe('fed');
    expect(stateAt(day, RULES, 2)).toBe('post');
    expect(stateAt(day, RULES, 10)).toBe('deep');
    const s = dayStats(day, RULES);
    expect(s.fedHours).toBe(4);
    expect(s.deepHours).toBe(12);
    expect(s.longestGap).toBe(24);
  });

  it('ba bữa 7-12-19h: không có giờ đói sâu, khoảng nhịn dài nhất là qua đêm 12 giờ', () => {
    const s = dayStats([meal(7), meal(12), meal(19)], RULES);
    expect(s.deepHours).toBe(0);
    expect(s.longestGap).toBe(12);
    expect(s.fedHours).toBe(12);
  });

  it('ba bữa + ăn vặt: nhiều giờ hấp thu hơn, khoảng nhịn qua đêm ngắn lại', () => {
    const plain = dayStats([meal(7), meal(12), meal(19)], RULES);
    const snacks = dayStats(
      [meal(7), snack(10), meal(12), snack(15.5), meal(19), snack(22)],
      RULES,
    );
    expect(snacks.fedHours).toBeGreaterThan(plain.fedHours);
    expect(snacks.longestGap).toBe(9);
    expect(snacks.eatings).toBe(6);
  });

  it('các đoạn trạng thái phủ kín 24 giờ, không chồng nhau', () => {
    const segs = daySegments([meal(12), meal(19)], RULES);
    expect(segs[0].from).toBe(0);
    expect(segs[segs.length - 1].to).toBe(24);
    for (let i = 1; i < segs.length; i++) expect(segs[i].from).toBe(segs[i - 1].to);
  });

  it('insulin trong ngày nhô lên đúng số lần ăn', () => {
    const peaks = (xs: number[]) =>
      xs.filter((v, i) => i > 0 && i < xs.length - 1 && v > xs[i - 1] && v >= xs[i + 1] && v > 0.3)
        .length;
    expect(peaks(dayInsulin([meal(19)]))).toBe(1);
    expect(peaks(dayInsulin([meal(7), meal(12), meal(19)]))).toBe(3);
  });
});
