import { CALORIE_CONFIG } from '../../../../testing/calorie-config';
import { dayBalance, funnel, round10, signedKcal } from './calorie-model';

const [hat, com] = CALORIE_CONFIG.meals;

describe('funnel', () => {
  it('bốn bước, bước đầu là một điểm, sai số nhân dần', () => {
    const s = funnel(com, CALORIE_CONFIG.tef);
    expect(s.map((x) => x.id)).toEqual(['label', 'content', 'absorbed', 'net']);
    expect([s[0].lo, s[0].hi]).toEqual([100, 100]);
    expect([s[1].lo, s[1].hi]).toEqual([80, 120]);
    expect([s[2].lo, s[2].hi]).toEqual([80, 120]);
  });

  it('chi phí tiêu hoá tính theo tỉ lệ các chất: cao nhất ứng với phần còn lại thấp nhất', () => {
    // Cơm: đạm 50% × 20–30% + tinh bột 50% × 0–10% = 10%–20%
    const net = funnel(com, CALORIE_CONFIG.tef)[3];
    expect(net.lo).toBeCloseTo(80 * 0.8);
    expect(net.hi).toBeCloseTo(120 * 0.9);
  });

  it('hạt nguyên: hấp thu thấp hơn hẳn con số trên nhãn', () => {
    const absorbed = funnel(hat, CALORIE_CONFIG.tef)[2];
    expect([absorbed.lo, absorbed.hi]).toEqual([100, 150]);
  });
});

describe('dayBalance', () => {
  it('ước bằng mắt và đồng hồ: kế hoạch thâm hụt 500 nhưng khoảng thật vắt qua số 0', () => {
    const d = dayBalance(CALORIE_CONFIG.day, 'mat', 'dong-ho');
    expect(d.planned).toBe(-500);
    expect(d.intake).toEqual([1600, 2600]);
    expect(d.burn).toEqual([2000, 3000]);
    expect(d.balance).toEqual([-1400, 600]);
    expect(d.key).toBe('uncertain');
  });

  it('đo không sai số thì chắc chắn thâm hụt', () => {
    expect(dayBalance(CALORIE_CONFIG.day, 'can', 'chuan')).toMatchObject({
      balance: [-500, -500],
      key: 'deficit',
    });
  });

  it('dư chắc chắn khi cả khoảng nằm trên 0', () => {
    const day = { ...CALORIE_CONFIG.day, intake: 3000 };
    expect(dayBalance(day, 'can', 'chuan').key).toBe('surplus');
  });
});

describe('định dạng', () => {
  it('làm tròn 10 kcal và ghi dấu', () => {
    expect(round10(1234)).toBe(1230);
    expect([signedKcal(-1404), signedKcal(596), signedKcal(2)]).toEqual(['−1.400', '+600', '0']);
  });
});
