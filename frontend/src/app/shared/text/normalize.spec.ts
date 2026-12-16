import { matchesQuery, normalizeVietnamese } from './normalize';

describe('normalizeVietnamese', () => {
  it('bỏ dấu, đổi đ → d, viết thường, gộp khoảng trắng', () => {
    expect(normalizeVietnamese('  Vì sao   CẬN thị? ')).toBe('vi sao can thi?');
    expect(normalizeVietnamese('Đứng dậy')).toBe('dung day');
  });
});

describe('matchesQuery', () => {
  const q = 'Vì sao đứng dậy nhanh bị choáng?';

  it('khớp khi gõ không dấu, sai thứ tự từ', () => {
    expect(matchesQuery(q, 'choang dung')).toBe(true);
    expect(matchesQuery(q, 'Choáng')).toBe(true);
  });

  it('không khớp khi thiếu một từ', () => {
    expect(matchesQuery(q, 'choang ngu')).toBe(false);
  });

  it('truy vấn rỗng khớp mọi thứ', () => {
    expect(matchesQuery(q, '   ')).toBe(true);
  });
});
