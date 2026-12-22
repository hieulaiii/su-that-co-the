/**
 * Cấu hình build production (`ng build`) — bản được deploy lên Cloudflare.
 * Từ M3: chuỗi rỗng = gọi CÙNG domain. Cloudflare Worker (worker/index.ts) chuyển tiếp
 * /api và /actuator sang backend Render, để cookie đăng nhập là cookie first-party (ADR 0007).
 */
export const environment = {
  apiBaseUrl: '',
};
