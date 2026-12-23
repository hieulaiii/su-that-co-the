import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectJourney } from './inject-journey';

describe('injectJourney', () => {
  const journeys = signal([{ id: 'j', label: 'J', steps: ['a', 'b', 'c'] }]);

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('chạy lần lượt từng chặng rồi tự dừng ở chặng cuối', () => {
    const j = TestBed.runInInjectionContext(() => injectJourney(journeys, 1000));
    expect(j.current()).toBeNull();

    j.play('j');
    TestBed.tick();
    expect(j.current()).toBe('a');

    vi.advanceTimersByTime(1000);
    TestBed.tick();
    expect(j.current()).toBe('b');
    expect(j.visited()).toEqual(['a', 'b']);

    vi.advanceTimersByTime(1000);
    TestBed.tick();
    vi.advanceTimersByTime(1000);
    TestBed.tick();
    expect(j.current()).toBe('c');
    expect(j.playing()).toBe(false);
  });

  it('tạm dừng thì không sang chặng tiếp; thoát thì mất hành trình', () => {
    const j = TestBed.runInInjectionContext(() => injectJourney(journeys, 1000));
    j.play('j');
    TestBed.tick();
    j.pause();
    TestBed.tick();
    vi.advanceTimersByTime(5000);
    expect(j.current()).toBe('a');

    j.exit();
    expect(j.current()).toBeNull();
    expect(j.visited()).toEqual([]);
  });
});
