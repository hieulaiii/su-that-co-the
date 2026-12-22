/**
 * Chỉ cho quay về đường dẫn NỘI BỘ sau khi đăng nhập.
 * Chặn "open redirect": /dang-nhap?tiep=https://trang-lua-dao.com hoặc //trang-lua-dao.com.
 */
export function safeReturnUrl(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return '/';
  }
  return value;
}
