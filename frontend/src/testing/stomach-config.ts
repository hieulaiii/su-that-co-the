import { StomachWallConfig } from '../app/core/content/content.models';

const v = (title: string) => ({ title, text: `${title}.` });

/** Cấu hình giả cho test: số tròn, chữ ngắn, không phải nội dung y khoa. */
export const STOMACH_CONFIG: StomachWallConfig = {
  type: 'stomach-wall',
  title: 'Dạ dày',
  meal: { fasting: { output: 0.3, lumen: 0.9 }, fed: { output: 1, lumen: 0.3 } },
  painAbove: 0.5,
  causes: [
    { id: 'hp', label: 'Vi khuẩn', damage: 0.4 },
    { id: 'nsaid', label: 'Thuốc giảm đau', damage: 0.4 },
  ],
  treatments: [
    { id: 'none', label: 'Không', how: 'Không dùng gì.', acid: { output: 1, lumen: 1 } },
    { id: 'antacid', label: 'Trung hoà', how: 'Trung hoà.', acid: { output: 1, lumen: 0.3 } },
    { id: 'ppi', label: 'PPI', how: 'Khoá bơm.', acid: { output: 0.2, lumen: 0.3 } },
    {
      id: 'erad',
      label: 'PPI + kháng sinh',
      how: 'Khoá bơm, diệt khuẩn.',
      acid: { output: 0.2, lumen: 0.3 },
    },
  ],
  now: {
    healthy: v('Khoẻ'),
    pain: v('Xót'),
    buffered: v('Đỡ tạm'),
    antacid: v('Dịu nhanh'),
    suppressed: v('Hết xót'),
  },
  later: {
    healthy: v('Không cần lành'),
    unhealed: v('Chưa lành'),
    'relapse-hp': v('Dễ tái phát'),
    'stop-nsaid': v('Ngừng NSAID'),
    cured: v('Khỏi'),
    'cured-stop-nsaid': v('Khỏi, ngừng NSAID'),
    'no-hp': v('Kháng sinh thừa'),
  },
  caption: 'Minh hoạ.',
};
