import { Routes } from '@angular/router';

/**
 * Mọi trang đều lazy-load bằng `loadComponent` + `export default`
 * → mỗi trang là một chunk JS riêng, tải lần đầu nhẹ hơn.
 * Tiêu đề trang bài học được đặt động theo câu hỏi (LessonPage).
 */
export const routes: Routes = [
  {
    path: '',
    title: 'BodyAtlas | Vì sao cơ thể lại như vậy?',
    loadComponent: () => import('./features/home/home-page'),
  },
  {
    path: 'hoi/:slug',
    loadComponent: () => import('./features/lesson/lesson-page'),
  },
  {
    path: 'dang-nhap',
    title: 'Đăng nhập | BodyAtlas',
    loadComponent: () => import('./features/auth/login-page'),
  },
  {
    path: 'dang-ky',
    title: 'Tạo tài khoản | BodyAtlas',
    loadComponent: () => import('./features/auth/register-page'),
  },
  {
    path: 'tien-do',
    title: 'Tiến độ của tôi | BodyAtlas',
    loadComponent: () => import('./features/progress/progress-page'),
  },
  { path: '**', redirectTo: '' },
];
