import { GlucoseThresholds, effectsOf, estimatedA1c, toMgDl, zoneOf } from './glucose-effects';

// Cùng các ngưỡng như V10 (ADA): 3,0 / 3,9 / 5,6 mmol/L; ngưỡng thận khoảng 10 mmol/L
const T: GlucoseThresholds = { hypoSevere: 3.0, hypo: 3.9, normalTop: 5.6, renal: 10, max: 22 };
const at = (
  mmol: number,
  duration: 'hours' | 'months' = 'hours',
  insulin: 'enough' | 'lacking' = 'enough',
) => effectsOf({ mmol, duration, insulin }, T);

describe('glucose-effects', () => {
  it('đổi đơn vị: 10 mmol/L = 180 mg/dL, 3,9 mmol/L ≈ 70 mg/dL', () => {
    expect(toMgDl(10)).toBe(180);
    expect(toMgDl(3.9)).toBe(70);
  });

  it('phương trình ADAG: HbA1c 7% ứng với khoảng 154 mg/dL (8,6 mmol/L)', () => {
    expect(estimatedA1c(154 / 18)).toBeCloseTo(7, 1);
    expect(estimatedA1c(126 / 18)).toBeCloseTo(6, 1);
  });

  it('chia vùng theo ngưỡng', () => {
    expect(zoneOf(2.8, T)).toBe('hypo-severe');
    expect(zoneOf(3.5, T)).toBe('hypo');
    expect(zoneOf(5, T)).toBe('normal');
    expect(zoneOf(8, T)).toBe('elevated');
    expect(zoneOf(12, T)).toBe('spill');
  });

  it('người khỏe lúc đói: không hệ luỵ nào bật', () => {
    const e = at(5);
    expect([e.brainShort, e.waterLoss, e.glycation, e.starving]).toEqual([
      false,
      false,
      false,
      false,
    ]);
    expect(e.brainFuel).toBe(1);
    expect(e.cellFuel).toBe(1);
  });

  it('dưới ngưỡng thận thì không lọt đường vào nước tiểu, trên ngưỡng thì có', () => {
    expect(at(9.9).kidneySpill).toBe(0);
    expect(at(14).waterLoss).toBe(true);
    expect(at(20).kidneySpill).toBeGreaterThan(at(14).kidneySpill);
  });

  it('hạ đường huyết: não thiếu nhiên liệu, càng thấp càng thiếu', () => {
    expect(at(3.5).brainShort).toBe(true);
    expect(at(2.5).brainFuel).toBeLessThan(at(3.5).brainFuel);
  });

  it('vài giờ không làm đổi HbA1c; nhiều tháng ở mức cao thì có', () => {
    expect(at(12, 'hours').a1c).toBeNull();
    expect(at(12, 'hours').glycation).toBe(false);
    const months = at(12, 'months');
    expect(months.a1c).toBeGreaterThan(9);
    expect(months.glycation).toBe(true);
    expect(at(5, 'months').glycation).toBe(false);
  });

  it('thiếu insulin: tế bào đói và sinh ketone dù máu đầy đường', () => {
    const e = at(18, 'hours', 'lacking');
    expect(e.starving).toBe(true);
    expect(e.cellFuel).toBeLessThan(0.5);
    expect(e.ketones).toBe(1);
    // có insulin, cùng mức đường: tế bào vẫn có nhiên liệu, không sinh ketone
    expect(at(18).cellFuel).toBe(1);
    expect(at(18).ketones).toBe(0);
  });
});
