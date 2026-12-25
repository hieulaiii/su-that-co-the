import { FastingExplorerConfig } from '../app/core/content/content.models';

/** Cấu hình giả cho test: số liệu tròn, không phải số y khoa. */
export const FASTING_CONFIG: FastingExplorerConfig = {
  type: 'fasting-explorer',
  title: 'Nhịn',
  timeline: {
    maxHours: 72,
    stages: [
      { id: 'a', from: 0, to: 4, label: 'Giai đoạn A', summary: 'Mô tả A.' },
      { id: 'b', from: 4, to: 24, label: 'Giai đoạn B', summary: 'Mô tả B.' },
      { id: 'c', from: 24, to: 72, label: 'Giai đoạn C', summary: 'Mô tả C.' },
    ],
    series: [
      {
        id: 'insulin',
        label: 'Insulin',
        knots: [
          [0, 1],
          [72, 0],
        ],
      },
      {
        id: 'fat',
        label: 'Mỡ',
        knots: [
          [0, 0],
          [72, 1],
        ],
      },
    ],
    topics: [
      { id: 't1', label: 'Chủ đề 1' },
      { id: 't2', label: 'Chủ đề 2' },
      { id: 'rong', label: 'Không có thẻ' },
    ],
    splits: [
      { id: 'fuel', label: 'Đốt', series: 'fat', low: 'Đường', high: 'Mỡ' },
      {
        id: 'source',
        label: 'Nguồn',
        series: 'insulin',
        low: 'Kho',
        high: 'Gan',
        from: 4,
        beforeText: 'Từ bữa ăn.',
      },
    ],
    facts: [
      {
        id: 'c1',
        topic: 't1',
        from: 12,
        to: 72,
        level: 'animal',
        title: 'Ý 1',
        text: 'Giải thích 1',
      },
      { id: 'c2', topic: 't1', from: 0, to: 72, level: 'none', title: 'Ý 2', text: 'Giải thích 2' },
      {
        id: 'c3',
        topic: 't2',
        from: 24,
        to: 48,
        level: 'human-trial',
        title: 'Ý 3',
        text: 'Giải thích 3',
      },
    ],
  },
  day: {
    mealHours: 4,
    snackHours: 2,
    deepAfter: 12,
    schedules: [
      {
        id: 'mot',
        label: 'Một',
        events: [{ hour: 19, kind: 'meal', label: '19h' }],
        note: 'Ghi chú một.',
      },
      {
        id: 'ba',
        label: 'Ba',
        events: [
          { hour: 7, kind: 'meal', label: '7h' },
          { hour: 12, kind: 'meal', label: '12h' },
          { hour: 15.5, kind: 'snack', label: '15h30' },
          { hour: 19, kind: 'meal', label: '19h' },
        ],
        note: 'Ghi chú ba.',
      },
    ],
  },
  caption: 'Minh hoạ.',
};
