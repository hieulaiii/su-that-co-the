import {
  HEALTHY_PRODUCT,
  MEAL_MINUTES,
  GLUT4_NEEDED,
  glut4Picture,
  compensation,
  firstPhase,
  healthyCurve,
  mealCurves,
  zoneOf,
} from './insulin-model';

const healthy = { sensitivity: 0.8, secretion: 0.32 };
const puberty = { sensitivity: 0.45, secretion: 0.56 };
const obeseCompensated = { sensitivity: 0.27, secretion: 0.9 };
const prediabetes = { sensitivity: 0.3, secretion: 0.55 };
const type1 = { sensitivity: 0.8, secretion: 0.03 };

const peak = (xs: readonly number[]) => Math.max(...xs);
const at = (xs: readonly number[], minute: number) => xs[MEAL_MINUTES.indexOf(minute)];

describe('insulin-model', () => {
  it('đường cong khỏe giữ tích độ nhạy × tiết không đổi', () => {
    for (const p of healthyCurve()) {
      expect(p.sensitivity * p.secretion).toBeCloseTo(HEALTHY_PRODUCT, 10);
    }
  });

  it('dậy thì: độ nhạy giảm một nửa, tiết gấp đôi → vẫn bù đủ, vùng khỏe', () => {
    expect(compensation(puberty)).toBeCloseTo(1, 1);
    expect(zoneOf(puberty)).toBe('ok');
  });

  it('béo mà đường huyết ổn: bù đủ nhưng tụy phải gồng', () => {
    expect(compensation(obeseCompensated)).toBeGreaterThan(0.9);
    expect(zoneOf(obeseCompensated)).toBe('strain');
  });

  it('tiền tiểu đường và típ 1 rơi xuống dưới đường cong', () => {
    expect(zoneOf(prediabetes)).toBe('fail');
    expect(zoneOf(type1)).toBe('fail');
  });

  it('pha tiết sớm còn nguyên ở người khỏe, mất ở tiền tiểu đường', () => {
    expect(firstPhase(healthy)).toBeCloseTo(1, 1);
    expect(firstPhase(prediabetes)).toBeLessThan(0.5);
  });

  it('đường cong sau ăn có số điểm cố định (để hoạt ảnh nội suy)', () => {
    const a = mealCurves(healthy);
    const b = mealCurves(type1);
    expect(a.glucose.length).toBe(MEAL_MINUTES.length);
    expect(b.insulin.length).toBe(MEAL_MINUTES.length);
  });

  it('người khỏe: đường huyết về gần mức lúc đói sau 2 giờ; tiền tiểu đường thì chưa', () => {
    const h = mealCurves(healthy).glucose;
    const p = mealCurves(prediabetes).glucose;
    expect(at(h, 120) - h[0]).toBeLessThan(0.05);
    expect(at(p, 120) - p[0]).toBeGreaterThan(0.1);
  });

  it('béo bù đủ: insulin cao hơn hẳn người khỏe nhưng đường huyết gần như nhau', () => {
    const h = mealCurves(healthy);
    const o = mealCurves(obeseCompensated);
    expect(peak(o.insulin)).toBeGreaterThan(2 * peak(h.insulin));
    expect(Math.abs(peak(o.glucose) - peak(h.glucose))).toBeLessThan(0.05);
  });

  it('típ 1: insulin gần như phẳng, đường huyết cao nhất', () => {
    const t = mealCurves(type1);
    expect(peak(t.insulin) - t.insulin[0]).toBeLessThan(0.05);
    expect(peak(t.glucose)).toBeGreaterThan(peak(mealCurves(prediabetes).glucose));
  });

  it('GLUT4: khỏe và béo bù đủ cùng đủ cửa, nhưng béo cần gấp ba lượng insulin', () => {
    const h = glut4Picture({ ...healthy, ectopicFat: 0.1 });
    const o = glut4Picture({ ...obeseCompensated, ectopicFat: 0.75 });
    expect(h.onMembrane).toBe(GLUT4_NEEDED);
    expect(o.onMembrane).toBeGreaterThanOrEqual(GLUT4_NEEDED - 1);
    expect(o.keys).toBeGreaterThanOrEqual(3 * h.keys - 1);
    expect(o.blocks).toBeGreaterThan(h.blocks);
  });

  it('típ 1: không có insulin thì không GLUT4 nào lên bằng đường insulin', () => {
    const t = glut4Picture({ ...type1, ectopicFat: 0 });
    expect(t).toMatchObject({ keys: 0, viaInsulin: 0, onMembrane: 0 });
    expect(t.sugarInBlood).toBe(GLUT4_NEEDED + 1);
  });

  it('vận động kéo GLUT4 lên bằng đường riêng, kể cả khi không có insulin', () => {
    const rest = glut4Picture({ ...prediabetes, ectopicFat: 0.75 });
    const moving = glut4Picture({ ...prediabetes, ectopicFat: 0.75 }, true);
    expect(moving.viaInsulin).toBe(rest.viaInsulin);
    expect(moving.onMembrane).toBeGreaterThan(rest.onMembrane);
    expect(glut4Picture({ ...type1, ectopicFat: 0 }, true).viaExercise).toBeGreaterThan(0);
    // không vượt quá số cửa cần
    expect(glut4Picture({ ...healthy, ectopicFat: 0 }, true).onMembrane).toBe(GLUT4_NEEDED);
  });
});
