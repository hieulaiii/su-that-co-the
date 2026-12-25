import { StomachCauseId, StomachTreatmentId } from '../../../core/content/content.models';
import { STOMACH_CONFIG } from '../../../../testing/stomach-config';
import { acidWord, barrierWord, outputWord, stomachState } from './stomach-model';

const pick = (fed: boolean, causes: StomachCauseId[], treatment: StomachTreatmentId = 'none') =>
  stomachState(STOMACH_CONFIG, { fed, causes: new Set(causes), treatment });

describe('stomachState', () => {
  it('dạ dày khoẻ lúc đói: rất chua nhưng không xót, không có gì cần lành', () => {
    const s = pick(false, []);
    expect(s.lumen).toBe(0.9);
    expect(s.barrier).toBe(1);
    expect(s.pain).toBe(false);
    expect([s.now, s.later]).toEqual(['healthy', 'healthy']);
  });

  it('vừa ăn: tiết nhiều axit hơn lúc đói nhưng lòng dạ dày bớt chua (thức ăn đệm)', () => {
    const fasting = pick(false, []);
    const fed = pick(true, []);
    expect(fed.output).toBeGreaterThan(fasting.output);
    expect(fed.lumen).toBeLessThan(fasting.lumen);
  });

  it('có tổn thương và bụng đói thì xót; ăn vào đỡ tạm', () => {
    expect(pick(false, ['hp'])).toMatchObject({ pain: true, now: 'pain', later: 'unhealed' });
    expect(pick(true, ['hp'])).toMatchObject({ pain: false, now: 'buffered' });
  });

  it('nguyên nhân cộng dồn làm mỏng lớp bảo vệ', () => {
    expect(pick(false, ['hp']).barrier).toBeCloseTo(0.6);
    expect(pick(false, ['hp', 'nsaid']).barrier).toBeCloseTo(0.2);
  });

  it('thuốc trung hoà: dịu ngay nhưng không lành; PPI: giảm hẳn axit tiết ra', () => {
    expect(pick(false, ['nsaid'], 'antacid')).toMatchObject({
      pain: false,
      now: 'antacid',
      later: 'unhealed',
    });
    const ppi = pick(false, ['nsaid'], 'ppi');
    expect(ppi.output).toBeCloseTo(0.06);
    expect([ppi.now, ppi.later]).toEqual(['suppressed', 'stop-nsaid']);
  });

  it('PPI một mình khi còn H. pylori: lành nhưng dễ tái phát; diệt H. pylori thì khỏi', () => {
    expect(pick(false, ['hp'], 'ppi').later).toBe('relapse-hp');
    expect(pick(false, ['hp'], 'erad').later).toBe('cured');
    expect(pick(false, ['hp', 'nsaid'], 'erad').later).toBe('cured-stop-nsaid');
  });

  it('dùng kháng sinh khi không nhiễm H. pylori là thừa', () => {
    expect(pick(false, ['nsaid'], 'erad').later).toBe('no-hp');
  });

  it('đổi mức ra chữ', () => {
    expect([acidWord(0.9), acidWord(0.6), acidWord(0.3), acidWord(0.1)]).toEqual([
      'rất chua',
      'chua',
      'hơi chua',
      'dịu',
    ]);
    expect([outputWord(1), outputWord(0.5), outputWord(0.1)]).toEqual(['nhiều', 'vừa', 'ít']);
    expect([barrierWord(1), barrierWord(0.6), barrierWord(0.2)]).toEqual([
      'nguyên vẹn',
      'có chỗ hở',
      'hở nhiều',
    ]);
  });
});
