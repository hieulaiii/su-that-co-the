import { TestBed } from '@angular/core/testing';
import { InsulinMapConfig } from '../../../core/content/content.models';
import { provideNoMotion } from '../../../shared/motion/motion';
import { InsulinMap } from './insulin-map';

const CONFIG: InsulinMapConfig = {
  type: 'insulin-map',
  title: 'Bản đồ',
  reference: 'khoe',
  caption: 'Mô hình minh hoạ.',
  groups: [
    { id: 'a', label: 'Khỏe' },
    { id: 'b', label: 'Bệnh' },
  ],
  profiles: [
    {
      id: 'khoe',
      group: 'a',
      label: 'Khỏe',
      sensitivity: 0.8,
      secretion: 0.32,
      ectopicFat: 0.1,
      drivers: [],
      note: 'Mốc.',
    },
    {
      id: 'beo',
      group: 'a',
      label: 'Béo bù đủ',
      sensitivity: 0.27,
      secretion: 0.9,
      ectopicFat: 0.75,
      drivers: ['Mỡ gan'],
      note: 'Gồng.',
    },
    {
      id: 't1',
      group: 'b',
      label: 'Típ 1',
      sensitivity: 0.8,
      secretion: 0.03,
      ectopicFat: 0,
      drivers: ['Tự miễn'],
      note: 'Không chìa.',
    },
  ],
  journeys: [{ id: 'j', label: 'Hành trình', steps: ['khoe', 'beo', 't1'] }],
};

describe('InsulinMap', () => {
  function setup() {
    TestBed.configureTestingModule({ providers: [provideNoMotion()] });
    const fixture = TestBed.createComponent(InsulinMap);
    fixture.componentRef.setInput('config', CONFIG);
    TestBed.tick();
    return fixture.nativeElement as HTMLElement;
  }
  const pick = (el: HTMLElement, id: string) => {
    el.querySelector<HTMLButtonElement>(`[data-id="${id}"]`)?.click();
    TestBed.tick();
  };

  it('mở đầu ở hồ sơ mốc: bù đủ, không vẽ chú thích so sánh với chính nó', () => {
    const el = setup();
    expect(el.querySelector('[aria-checked="true"]')?.textContent).toContain('Khỏe');
    expect(el.querySelector('.verdict')?.textContent).toContain('Đủ cửa mở');
    expect(el.querySelectorAll('.swatch.dashed')).toHaveLength(0);
  });

  it('cả ba hình đổi theo cùng một hồ sơ', () => {
    const el = setup();
    const dotBefore = el.querySelector('circle.dot')?.getAttribute('cy');
    const mealBefore = el.querySelector('path.line')?.getAttribute('d');
    const keysBefore = el.querySelectorAll('g.key').length;

    pick(el, 'beo');

    expect(el.querySelector('circle.dot')?.getAttribute('cy')).not.toBe(dotBefore);
    expect(el.querySelector('path.line')?.getAttribute('d')).not.toBe(mealBefore);
    expect(el.querySelectorAll('g.key').length).toBeGreaterThan(keysBefore);
    expect(el.querySelector('.verdict')?.textContent).toContain('tiết rất nhiều');
    expect(el.querySelector('.drivers')?.textContent).toContain('Mỡ gan');
  });

  it('típ 1: không còn chìa insulin, không có chú thích pha sớm, không bù kịp', () => {
    const el = setup();
    pick(el, 't1');
    expect(el.querySelectorAll('g.key')).toHaveLength(0);
    expect(el.querySelector('.phase-note')).toBeNull();
    expect(el.querySelector('.verdict')?.textContent).toContain('Thiếu cửa mở');
  });

  it('hành trình: chấm tự đi qua từng chặng và để lại vệt; tự chọn thì thoát hành trình', () => {
    vi.useFakeTimers();
    try {
      const el = setup();
      el.querySelector<HTMLButtonElement>('.journey')?.click();
      TestBed.tick();
      vi.advanceTimersByTime(1700);
      TestBed.tick();
      expect(el.querySelector('[aria-checked="true"]')?.textContent).toContain('Béo bù đủ');
      expect(el.querySelector('path.trail')).not.toBeNull();

      pick(el, 'khoe');
      expect(el.querySelector('path.trail')).toBeNull();
      expect(el.querySelector('.journey')?.getAttribute('aria-pressed')).toBe('false');
    } finally {
      vi.useRealTimers();
    }
  });

  it('bật "Đang vận động": thêm cửa GLUT4 đi bằng đường co cơ, kể cả ở típ 1', () => {
    const el = setup();
    pick(el, 't1');
    const up = () => el.querySelectorAll('rect.glut4:not([data-via="store"])').length;
    expect(up()).toBe(0);
    el.querySelector<HTMLButtonElement>('.exercise-toggle')?.click();
    TestBed.tick();
    expect(el.querySelectorAll('rect.glut4[data-via="exercise"]').length).toBeGreaterThan(0);
    expect(el.querySelector('.exercise-toggle')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('phép nhân: béo bù đủ gửi nhiều insulin hơn người khỏe nhưng cùng đủ cửa', () => {
    const el = setup();
    const keysOn = () => el.querySelectorAll('.pip-key.on').length;
    const doors = () => el.querySelectorAll('.result .pip-door:not([data-via="empty"])').length;
    const healthyKeys = keysOn();
    expect(doors()).toBe(6);
    pick(el, 'beo');
    expect(keysOn()).toBeGreaterThan(healthyKeys);
    expect(doors()).toBeGreaterThanOrEqual(5);
  });

  it('phím mũi tên chuyển hồ sơ (radiogroup)', () => {
    const el = setup();
    el.querySelector<HTMLButtonElement>('[data-id="khoe"]')?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    TestBed.tick();
    expect(el.querySelector('[aria-checked="true"]')?.textContent).toContain('Béo bù đủ');
  });
});
