/**
 * Cấu hình `ng serve`. Chuỗi rỗng + proxy.conf.json → request /api và /actuator
 * được dev server chuyển sang http://localhost:8080, nên không cần CORS khi dev.
 */
export const environment = {
  apiBaseUrl: '',
};
