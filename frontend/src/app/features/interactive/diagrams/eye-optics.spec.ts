import { EYE_POWER_D, computeEyeOptics } from './eye-optics';

describe('computeEyeOptics', () => {
  it('mắt chuẩn 24 mm hội tụ đúng trên võng mạc, độ hội tụ ≈ 60 D', () => {
    const r = computeEyeOptics({ axialLength: 24, glasses: false, lensPower: 0 });
    expect(EYE_POWER_D).toBeCloseTo(60, 0);
    expect(r.focusShift).toBeCloseTo(0, 6);
    expect(r.refraction).toBeCloseTo(0, 6);
  });

  it('nhãn cầu dài hơn → hội tụ trước võng mạc, độ khúc xạ âm (cận)', () => {
    const r = computeEyeOptics({ axialLength: 25.5, glasses: false, lensPower: 0 });
    expect(r.focusShift).toBeCloseTo(-1.5, 6);
    expect(r.refraction).toBeLessThan(0);
    // ≈ 2,7 D mỗi mm theo mô hình
    expect(r.refraction).toBeCloseTo(-3.9, 0);
  });

  it('nhãn cầu ngắn hơn → hội tụ sau võng mạc, độ khúc xạ dương (viễn)', () => {
    const r = computeEyeOptics({ axialLength: 22.5, glasses: false, lensPower: 0 });
    expect(r.focusShift).toBeGreaterThan(0);
    expect(r.refraction).toBeGreaterThan(0);
    expect(r.idealLens).toBeGreaterThan(0);
  });

  it('đeo đúng độ kính vừa khít → ảnh quay về võng mạc', () => {
    for (const axialLength of [21.5, 23, 25.5, 27.5]) {
      const { idealLens } = computeEyeOptics({ axialLength, glasses: false, lensPower: 0 });
      const corrected = computeEyeOptics({ axialLength, glasses: true, lensPower: idealLens });
      expect(corrected.focusShift).toBeCloseTo(0, 6);
    }
  });

  it('kính âm chưa đủ thì vẫn trước võng mạc, quá độ thì ra sau', () => {
    const base = computeEyeOptics({ axialLength: 26, glasses: false, lensPower: 0 });
    const under = computeEyeOptics({
      axialLength: 26,
      glasses: true,
      lensPower: base.idealLens / 2,
    });
    const over = computeEyeOptics({
      axialLength: 26,
      glasses: true,
      lensPower: base.idealLens * 1.5,
    });
    expect(under.focusShift).toBeLessThan(0);
    expect(over.focusShift).toBeGreaterThan(0);
  });

  it('kính âm làm tia loe ra (cao hơn khi tới giác mạc), kính dương làm tia chụm lại', () => {
    expect(
      computeEyeOptics({ axialLength: 24, glasses: true, lensPower: -5 }).corneaHeightFactor,
    ).toBeGreaterThan(1);
    expect(
      computeEyeOptics({ axialLength: 24, glasses: true, lensPower: 4 }).corneaHeightFactor,
    ).toBeLessThan(1);
    expect(
      computeEyeOptics({ axialLength: 24, glasses: false, lensPower: -5 }).corneaHeightFactor,
    ).toBe(1);
  });
});
