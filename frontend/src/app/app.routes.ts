import { Routes } from '@angular/router';

/**
 * Mọi trang đều lazy-load bằng `loadComponent` + `export default`
 * → mỗi trang là một chunk JS riêng, tải lần đầu nhẹ hơn.
 */
export const routes: Routes = [
  {
    path: '',
    title: 'BodyAtlas — Khám phá cơ thể',
    loadComponent: () => import('./features/home/home-page'),
  },
  { path: '**', redirectTo: '' },
];
