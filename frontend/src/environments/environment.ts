/**
 * Cấu hình build production (`ng build`) — bản được deploy lên Cloudflare.
 * FE và BE nằm ở 2 domain khác nhau nên phải ghi URL đầy đủ của backend (Render).
 * Đây là URL công khai, không phải secret.
 *
 * Nếu tên service trên Render khác `bodyatlas-api`, sửa URL ở đây cho khớp.
 */
export const environment = {
  apiBaseUrl: 'https://bodyatlas-api.onrender.com',
};
