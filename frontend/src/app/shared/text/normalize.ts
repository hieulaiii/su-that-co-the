/**
 * Chuẩn hoá chuỗi tiếng Việt để tìm kiếm không phân biệt dấu và hoa thường:
 * "Vì sao CẬN thị" → "vi sao can thi". Gõ "can thi" vẫn tìm ra "cận thị".
 *
 * NFD tách chữ và dấu thành ký tự riêng ("ậ" → "a" + dấu mũ + dấu nặng), sau đó bỏ các dấu.
 * Riêng "đ" là một chữ cái riêng, không tách được bằng NFD nên phải đổi tay.
 */
export function normalizeVietnamese(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Mọi từ trong truy vấn đều phải xuất hiện (theo thứ tự bất kỳ) trong văn bản. */
export function matchesQuery(text: string, query: string): boolean {
  const haystack = normalizeVietnamese(text);
  return normalizeVietnamese(query)
    .split(' ')
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}
