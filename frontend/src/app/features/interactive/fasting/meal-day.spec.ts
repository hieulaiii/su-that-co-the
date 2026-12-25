import { TestBed } from '@angular/core/testing';
import { provideNoMotion } from '../../../shared/motion/motion';
import { FASTING_CONFIG } from '../../../../testing/fasting-config';
import { MealDay } from './meal-day';

describe('MealDay', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideNoMotion()] }));

  function setup() {
    const fixture = TestBed.createComponent(MealDay);
    fixture.componentRef.setInput('day', FASTING_CONFIG.day);
    TestBed.tick();
    return fixture.nativeElement as HTMLElement;
  }
  const stat = (el: HTMLElement, id: string) =>
    el.querySelector(`.stat[data-id="${id}"] dd`)?.textContent?.trim();

  it('mỗi lịch một dải 24 giờ, mở đầu chọn lịch đầu tiên', () => {
    const el = setup();
    expect(el.querySelectorAll('.row').length).toBe(2);
    expect(el.querySelector('.row[aria-checked="true"]')?.getAttribute('data-id')).toBe('mot');
    expect(stat(el, 'eat')).toBe('1');
    expect(stat(el, 'gap')).toBe('24 giờ');
    expect(stat(el, 'deep')).toBe('12 giờ');
  });

  it('chọn lịch khác thì số liệu, chấm ăn và ghi chú đổi theo', () => {
    const el = setup();
    el.querySelector<HTMLButtonElement>('.row[data-id="ba"]')!.click();
    TestBed.tick();
    expect(stat(el, 'eat')).toBe('4');
    expect(stat(el, 'gap')).toBe('12 giờ');
    expect(stat(el, 'deep')).toBe('0 giờ');
    expect(el.querySelectorAll('circle.eat').length).toBe(4);
    expect(el.querySelectorAll('circle.eat[data-kind="snack"]').length).toBe(1);
    expect(el.textContent).toContain('Ghi chú ba.');
  });

  it('phím mũi tên chuyển lịch trong nhóm radio', () => {
    const el = setup();
    const first = el.querySelector<HTMLButtonElement>('.row[data-id="mot"]')!;
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    TestBed.tick();
    expect(el.querySelector('.row[aria-checked="true"]')?.getAttribute('data-id')).toBe('ba');
  });
});
