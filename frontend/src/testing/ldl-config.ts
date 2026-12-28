import { LdlLifetimeConfig } from '../app/core/content/content.models';

const v = (title: string) => ({ title, text: `${title}.` });

/** Cấu hình giả cho test: số tròn để tính tay. */
export const LDL_CONFIG: LdlLifetimeConfig = {
  type: 'ldl-lifetime',
  title: 'LDL cả đời',
  ages: { min: 20, max: 80, start: 50 },
  threshold: 200,
  bases: [
    { id: 'thap', label: 'Thấp', ldl: 2 },
    { id: 'tb', label: 'Trung bình', ldl: 4 },
    { id: 'fh', label: 'Gia đình', ldl: 8 },
  ],
  foods: [
    { id: 'mo', label: 'Mỡ', ldl: 1 },
    { id: 'trung', label: 'Trứng', ldl: 0, note: 'Nhỏ.' },
    { id: 'dau', label: 'Dầu', ldl: -1 },
  ],
  risks: [
    { id: 'thuoc-la', label: 'Thuốc lá', factor: 2 },
    { id: 'huyet-ap', label: 'Huyết áp', factor: 1.5 },
  ],
  treatments: [
    { id: 'none', label: 'Không', how: 'Không dùng.', factor: 1 },
    { id: 'tu40', label: 'Từ 40', how: 'Từ 40 tuổi.', fromAge: 40, factor: 0.5 },
  ],
  verdicts: { early: v('Sớm'), growing: v('Đang lớn'), risk: v('Nguy cơ') },
  crossText: 'Chạm ở {age} tuổi.',
  noCrossText: 'Chưa chạm.',
  caption: 'Minh hoạ.',
};
