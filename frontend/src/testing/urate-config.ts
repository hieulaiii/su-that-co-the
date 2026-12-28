import { UrateBalanceConfig } from '../app/core/content/content.models';

const v = (title: string) => ({ title, text: `${title}.` });

/** Cấu hình giả cho test: số tròn để dễ tính tay, chữ ngắn. */
export const URATE_CONFIG: UrateBalanceConfig = {
  type: 'urate-balance',
  title: 'Bể urate',
  scale: {
    max: 10,
    saturation: 6.8,
    target: 6,
    base: 5,
    targetReach: 5,
    saturationLabel: 'Bão hoà',
    targetLabel: 'Mục tiêu',
  },
  flows: { endogenous: 0.5, diet: 0.5, kidney: 0.5, gut: 0.5 },
  kidneys: [
    { id: 'normal', label: 'Bình thường', factor: 1 },
    { id: 'weak', label: 'Thải kém', factor: 0.5 },
  ],
  foods: [
    { id: 'thit', label: 'Thịt', production: 0.25 },
    { id: 'sua', label: 'Sữa', production: -0.25 },
    { id: 'dau', label: 'Đậu', production: 0, note: 'Không tăng.' },
  ],
  treatments: [
    { id: 'none', label: 'Không', how: 'Không dùng.', productionFactor: 1 },
    { id: 'start', label: 'Liều thấp', how: 'Liều thấp.', productionFactor: 0.9 },
    {
      id: 'target',
      label: 'Tới mục tiêu',
      how: 'Chỉnh liều.',
      productionFactor: 1,
      toTarget: true,
    },
  ],
  verdicts: {
    urate: { above: v('Trên'), between: v('Giữa'), below: v('Dưới') },
    crystals: { growing: v('Tăng'), stable: v('Đứng'), dissolving: v('Tan') },
    flare: { none: v('Không cơn'), burning: v('Đang cơn'), calmed: v('Dịu') },
  },
  caption: 'Minh hoạ.',
};
