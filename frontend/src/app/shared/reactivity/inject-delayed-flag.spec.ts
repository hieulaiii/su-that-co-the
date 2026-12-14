import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectDelayedFlag } from './inject-delayed-flag';

describe('injectDelayedFlag', () => {
  const settle = () => TestBed.inject(ApplicationRef).tick();

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('chỉ bật sau khi nguồn giữ true đủ lâu', () => {
    const source = signal(true);
    const flag = TestBed.runInInjectionContext(() => injectDelayedFlag(source, 1000));
    settle();

    vi.advanceTimersByTime(999);
    expect(flag()).toBe(false);

    vi.advanceTimersByTime(1);
    expect(flag()).toBe(true);
  });

  it('tắt ngay và huỷ timer khi nguồn về false', () => {
    const source = signal(true);
    const flag = TestBed.runInInjectionContext(() => injectDelayedFlag(source, 1000));
    settle();

    source.set(false);
    settle();
    vi.advanceTimersByTime(5000);

    expect(flag()).toBe(false);
  });
});
