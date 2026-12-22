import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectStepper } from './inject-stepper';

describe('injectStepper', () => {
  const setup = (n: number) => {
    const count = signal(n);
    const stepper = TestBed.runInInjectionContext(() => injectStepper(count));
    return { count, stepper };
  };

  it('không vượt quá chặng đầu / cuối', () => {
    const { stepper } = setup(3);
    stepper.prev();
    expect(stepper.index()).toBe(0);
    stepper.next();
    stepper.next();
    stepper.next();
    expect(stepper.index()).toBe(2);
    expect(stepper.isLast()).toBe(true);
    expect(stepper.progress()).toBe(1);
  });

  it('goTo kẹp giá trị trong khoảng hợp lệ', () => {
    const { stepper } = setup(4);
    stepper.goTo(10);
    expect(stepper.index()).toBe(3);
    stepper.goTo(-2);
    expect(stepper.index()).toBe(0);
  });

  it('đổi số chặng (chọn chất khác) → tự quay về chặng 0', () => {
    const { count, stepper } = setup(7);
    stepper.goTo(5);
    count.set(5);
    expect(stepper.index()).toBe(0);
  });
});
