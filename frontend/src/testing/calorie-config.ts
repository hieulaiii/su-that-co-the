import { CalorieFunnelConfig } from '../app/core/content/content.models';

const v = (title: string) => ({ title, text: `${title}.` });

/** Cấu hình giả cho test: số tròn để tính tay. */
export const CALORIE_CONFIG: CalorieFunnelConfig = {
  type: 'calorie-funnel',
  title: 'Calo',
  meals: [
    {
      id: 'hat',
      label: 'Hạt',
      labelKcal: 200,
      protein: 0,
      carb: 0,
      fat: 1,
      content: [1, 1],
      absorb: [0.5, 0.75],
      note: 'Ghi chú hạt.',
    },
    {
      id: 'com',
      label: 'Cơm',
      labelKcal: 100,
      protein: 0.5,
      carb: 0.5,
      fat: 0,
      content: [0.8, 1.2],
      absorb: [1, 1],
      note: 'Ghi chú cơm.',
    },
  ],
  tef: { protein: [0.2, 0.3], carb: [0, 0.1], fat: [0, 0] },
  stages: [
    { id: 'label', label: 'Nhãn', hint: 'Gợi ý nhãn.' },
    { id: 'content', label: 'Trong đĩa', hint: 'Gợi ý đĩa.' },
    { id: 'absorbed', label: 'Hấp thu', hint: 'Gợi ý hấp thu.' },
    { id: 'net', label: 'Còn lại', hint: 'Gợi ý còn lại.' },
  ],
  day: {
    intake: 2000,
    burn: 2500,
    methods: [
      { id: 'mat', label: 'Mắt', factor: [0.8, 1.3] },
      { id: 'can', label: 'Cân', factor: [1, 1] },
    ],
    burnSources: [
      { id: 'dong-ho', label: 'Đồng hồ', factor: [0.8, 1.2] },
      { id: 'chuan', label: 'Chuẩn', factor: [1, 1] },
    ],
    verdicts: { uncertain: v('Không chắc'), deficit: v('Thâm hụt'), surplus: v('Dư') },
  },
  caption: 'Minh hoạ.',
};
