import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectTween } from './inject-tween';
import { MOTION, provideNoMotion } from './motion';

describe('injectTween', () => {
  it('MOTION = false: nhảy thẳng tới đích, kết quả xác định', () => {
    TestBed.configureTestingModule({ providers: [provideNoMotion()] });
    const target = signal([0, 10]);
    const tween = TestBed.runInInjectionContext(() => injectTween(target));
    expect(tween()).toEqual([0, 10]);

    target.set([5, 20]);
    TestBed.tick();
    expect(tween()).toEqual([5, 20]);
  });

  it('MOTION = true: đi qua các giá trị trung gian rồi dừng đúng ở đích', () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    try {
      TestBed.configureTestingModule({ providers: [{ provide: MOTION, useValue: true }] });
      const target = signal([0]);
      const tween = TestBed.runInInjectionContext(() => injectTween(target, { durationMs: 100 }));
      TestBed.tick(); // lần chạy đầu: hiện thẳng giá trị ban đầu

      target.set([10]);
      TestBed.tick();
      vi.advanceTimersByTime(50);
      const mid = tween()[0];
      expect(mid).toBeGreaterThan(0);
      expect(mid).toBeLessThan(10);

      vi.advanceTimersByTime(200);
      expect(tween()).toEqual([10]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('đổi số phần tử: nhảy thẳng, không nội suy lệch chỉ số', () => {
    TestBed.configureTestingModule({ providers: [{ provide: MOTION, useValue: true }] });
    const target = signal([1, 2, 3]);
    const tween = TestBed.runInInjectionContext(() => injectTween(target));
    TestBed.tick();
    target.set([9]);
    TestBed.tick();
    expect(tween()).toEqual([9]);
  });
});
