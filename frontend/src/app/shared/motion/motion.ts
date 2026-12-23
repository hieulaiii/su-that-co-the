import { InjectionToken } from '@angular/core';

/**
 * Có chạy chuyển động bằng JavaScript hay không. Mặc định: có, trừ khi người dùng chọn
 * "giảm chuyển động" trong hệ điều hành, hoặc không có trình duyệt (render phía server).
 *
 * Là một InjectionToken (giống cách inject `Clock` ở backend) để test cung cấp `false` và nhận
 * kết quả xác định ngay, không phải chờ requestAnimationFrame.
 * CSS vẫn tự tôn trọng `prefers-reduced-motion` bằng media query riêng.
 */
export const MOTION = new InjectionToken<boolean>('MOTION', {
  providedIn: 'root',
  factory: motionAllowed,
});

export function motionAllowed(): boolean {
  if (typeof requestAnimationFrame !== 'function' || typeof matchMedia !== 'function') return false;
  return !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Cung cấp trong TestBed để mọi hoạt ảnh JS nhảy thẳng tới đích. */
export const provideNoMotion = () => ({ provide: MOTION, useValue: false });

/** Nhanh lúc đầu, chậm dần khi tới đích: cảm giác "tự nhiên" cho phần lớn chuyển cảnh. */
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/** Mượt cả hai đầu: hợp cho một vật di chuyển từ điểm này sang điểm khác. */
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
