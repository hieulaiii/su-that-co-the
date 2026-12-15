/**
 * Cấu hình khi build cho docker compose (`ng build --configuration production,docker`).
 * Chuỗi rỗng = gọi cùng origin; nginx trong container frontend proxy sang backend.
 */
export const environment = {
  apiBaseUrl: '',
};
