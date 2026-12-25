import { URATE_CONFIG } from '../../../../testing/urate-config';
import { urateState, UratePick } from './urate-model';

const pick = (p: Partial<UratePick> = {}): UratePick => ({
  kidney: 'normal',
  foods: new Set(),
  treatment: 'none',
  flare: false,
  antiInflammatory: false,
  ...p,
});

describe('urateState', () => {
  it('thận bình thường, ăn thường: ở mức gốc, dưới mục tiêu, tinh thể không tích', () => {
    const s = urateState(URATE_CONFIG, pick());
    expect(s.level).toBe(5);
    expect([s.zone, s.crystals, s.flare]).toEqual(['below', 'dissolving', 'none']);
  });

  it('thận thải kém: bể dâng (nguồn vào chia cho khả năng thải)', () => {
    const s = urateState(URATE_CONFIG, pick({ kidney: 'weak' }));
    // thải 0,25 + 0,5 = 0,75 so với 1 → mức 5 / 0,75
    expect(s.level).toBeCloseTo(6.667);
    expect([s.zone, s.crystals]).toEqual(['between', 'stable']);
    expect(s.outflow.kidney).toBe(0.25);
  });

  it('thức ăn nhiều purin đẩy lên, sữa kéo xuống, đạm thực vật không đổi nhưng có ghi chú', () => {
    const meat = urateState(URATE_CONFIG, pick({ kidney: 'weak', foods: new Set(['thit']) }));
    expect(meat.level).toBeCloseTo(8.333);
    expect(meat.crystals).toBe('growing');
    const dairy = urateState(URATE_CONFIG, pick({ foods: new Set(['sua']) }));
    expect(dairy.level).toBeCloseTo(3.75);
    const bean = urateState(URATE_CONFIG, pick({ foods: new Set(['dau']) }));
    expect(bean.level).toBe(5);
    expect(bean.notes).toEqual(['Không tăng.']);
  });

  it('allopurinol liều thấp nhân mức xuống; chỉnh tới mục tiêu kéo về dưới mục tiêu', () => {
    const weakMeat = { kidney: 'weak' as const, foods: new Set(['thit']) };
    expect(urateState(URATE_CONFIG, pick({ ...weakMeat, treatment: 'start' })).level).toBeCloseTo(
      7.5,
    );
    const target = urateState(URATE_CONFIG, pick({ ...weakMeat, treatment: 'target' }));
    expect(target.level).toBe(5);
    expect(target.crystals).toBe('dissolving');
  });

  it('thuốc chỉ thu nhỏ dòng urate cơ thể tự sinh, không đụng thức ăn và đường ra', () => {
    const s = urateState(URATE_CONFIG, pick({ kidney: 'weak', treatment: 'target' }));
    // chưa thuốc 6,667 → 5: tổng vào giảm còn 0,75; thức ăn giữ 0,5 → nội sinh 0,25
    expect(s.inflow.endogenous).toBeCloseTo(0.25);
    expect(s.inflow.diet).toBe(0.5);
    expect(s.outflow.kidney).toBe(0.25);
  });

  it('cơn gout là trục riêng: chống viêm dập cơn, không đổi urate', () => {
    const burning = urateState(URATE_CONFIG, pick({ flare: true }));
    const calmed = urateState(URATE_CONFIG, pick({ flare: true, antiInflammatory: true }));
    expect([burning.flare, calmed.flare]).toEqual(['burning', 'calmed']);
    expect(calmed.level).toBe(burning.level);
    expect(urateState(URATE_CONFIG, pick({ antiInflammatory: true })).flare).toBe('none');
  });
});
