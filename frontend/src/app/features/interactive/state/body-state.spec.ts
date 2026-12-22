import { BodyState } from '../../../core/content/content.models';
import { changedChips, changedHormones, chipsOf, isSupplier } from './body-state';

const organs = [
  { id: 'muscle', label: 'Cơ' },
  { id: 'liver', label: 'Gan' },
];

const fed: BodyState = {
  id: 'fed',
  group: 'g',
  label: 'Vừa ăn',
  summary: '',
  hormones: { insulin: 'up', glucagon: 'down', adrenaline: null },
  organs: {
    muscle: { burns: [{ fuel: 'glucose', main: true }], stores: ['glycogen'], note: '' },
    liver: { stores: ['glycogen'], note: '' },
  },
};

const fasted: BodyState = {
  ...fed,
  id: 'fasted',
  hormones: { insulin: 'down', glucagon: 'up', adrenaline: null },
  organs: {
    muscle: {
      burns: [
        { fuel: 'fat', main: true },
        { fuel: 'glucose', main: false },
      ],
      note: '',
    },
    liver: { releases: ['glucose'], note: '' },
  },
};

describe('body-state', () => {
  it('chipsOf gom ba làn thành danh sách phẳng', () => {
    expect(chipsOf('muscle', fed.organs['muscle']).map((c) => c.key)).toEqual([
      'muscle|burns|glucose',
      'muscle|stores|glycogen',
    ]);
    expect(chipsOf('x', undefined)).toEqual([]);
  });

  it('trạng thái đầu tiên: chưa có gì để so', () => {
    expect(changedChips(undefined, fed, organs).size).toBe(0);
  });

  it('đánh dấu thẻ mới VÀ thẻ đổi mức (glucose: chính → một phần)', () => {
    const changed = changedChips(fed, fasted, organs);
    expect(changed).toEqual(
      new Set(['muscle|burns|fat', 'muscle|burns|glucose', 'liver|releases|glucose']),
    );
  });

  it('chỉ đánh dấu hormone đổi hướng; null so với null là không đổi', () => {
    expect(changedHormones(fed, fasted)).toEqual(new Set(['insulin', 'glucagon']));
  });

  it('cơ quan không đốt ở trạng thái nào là nơi cung cấp', () => {
    expect(isSupplier('liver', [fed, fasted])).toBe(true);
    expect(isSupplier('muscle', [fed, fasted])).toBe(false);
  });
});
