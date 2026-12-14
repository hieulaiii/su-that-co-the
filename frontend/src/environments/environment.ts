/**
 * Cấu hình build production (`ng build`).
 * M0: chuỗi rỗng = gọi cùng origin, nginx trong docker-compose proxy sang backend.
 * M0.5: thay bằng URL backend trên Render (URL công khai, không phải secret).
 */
export const environment = {
  apiBaseUrl: '',
};
