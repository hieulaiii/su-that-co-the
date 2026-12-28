import { LDL_CONFIG } from '../../../../testing/ldl-config';
import {
  burdenCurve,
  crossAge,
  LdlPick,
  ldlAt,
  plaqueZone,
  riskFactor,
  viNumber,
} from './ldl-model';

const pick = (p: Partial<LdlPick> = {}): LdlPick => ({
  base: 'tb',
  foods: new Set(),
  risks: new Set(),
  treatment: 'none',
  ...p,
});

describe('ldl-model', () => {
  it('LDL = nền do gen + ăn uống, không xuống dưới mức sàn', () => {
    expect(ldlAt(LDL_CONFIG, pick(), 30)).toBe(4);
    expect(ldlAt(LDL_CONFIG, pick({ foods: new Set(['mo']) }), 30)).toBe(5);
    expect(ldlAt(LDL_CONFIG, pick({ base: 'thap', foods: new Set(['dau']) }), 30)).toBe(1);
    expect(ldlAt(LDL_CONFIG, pick({ base: 'thap', foods: new Set(['dau', 'dau2']) }), 30)).toBe(1);
  });

  it('thuốc chỉ tác dụng từ tuổi bắt đầu', () => {
    const p = pick({ treatment: 'tu40' });
    expect(ldlAt(LDL_CONFIG, p, 39)).toBe(4);
    expect(ldlAt(LDL_CONFIG, p, 40)).toBe(2);
  });

  it('gánh nặng là tổng LDL qua từng năm, nhân yếu tố nguy cơ', () => {
    const curve = burdenCurve(LDL_CONFIG, pick());
    expect(curve).toHaveLength(81);
    expect(curve[50]).toBe(200);
    expect(riskFactor(LDL_CONFIG, pick({ risks: new Set(['thuoc-la', 'huyet-ap']) }))).toBe(3);
    expect(burdenCurve(LDL_CONFIG, pick({ risks: new Set(['thuoc-la']) }))[25]).toBe(200);
  });

  it('cùng LDL, gen cao chạm ngưỡng sớm hơn nhiều; gen thấp không chạm', () => {
    expect(crossAge(burdenCurve(LDL_CONFIG, pick({ base: 'fh' })), 200)).toBe(25);
    expect(crossAge(burdenCurve(LDL_CONFIG, pick()), 200)).toBe(50);
    expect(crossAge(burdenCurve(LDL_CONFIG, pick({ base: 'thap' })), 200)).toBeNull();
  });

  it('dùng thuốc sớm làm chậm thời điểm chạm ngưỡng', () => {
    // 40 năm × 4 = 160, sau đó mỗi năm 2 → chạm 200 ở 60 tuổi thay vì 50
    expect(crossAge(burdenCurve(LDL_CONFIG, pick({ treatment: 'tu40' })), 200)).toBe(60);
  });

  it('chia vùng mảng xơ vữa theo tỉ lệ với ngưỡng', () => {
    expect([plaqueZone(50, 200), plaqueZone(120, 200), plaqueZone(200, 200)]).toEqual([
      'early',
      'growing',
      'risk',
    ]);
  });

  it('định dạng số kiểu Việt Nam', () => {
    expect(viNumber(3.25)).toBe('3,3');
  });
});
