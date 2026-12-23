import { TestBed } from '@angular/core/testing';
import { RhythmChartConfig } from '../../../core/content/content.models';
import { provideNoMotion } from '../../../shared/motion/motion';
import { RhythmChart } from './rhythm-chart';

const CONFIG: RhythmChartConfig = {
  type: 'rhythm-chart',
  title: 'Tín hiệu đói',
  signal: 'Ghrelin',
  caption: 'Minh hoạ hình dạng.',
  schedules: [
    { id: 'ba-bua', label: 'Ba bữa', meals: [7, 12, 19], note: 'Ba cơn tăng.' },
    { id: 'mot-bua', label: 'Một bữa tối', meals: [19], note: 'Một cơn tăng.' },
  ],
};

describe('RhythmChart', () => {
  function setup() {
    TestBed.configureTestingModule({ providers: [provideNoMotion()] });
    const fixture = TestBed.createComponent(RhythmChart);
    fixture.componentRef.setInput('config', CONFIG);
    TestBed.tick();
    return fixture.nativeElement as HTMLElement;
  }

  it('vẽ một vạch giờ ăn cho mỗi bữa của lịch đang chọn', () => {
    const el = setup();
    expect(el.querySelectorAll('line.meal')).toHaveLength(3);
    expect(el.querySelector('.note')?.textContent).toContain('Ba cơn tăng.');
  });

  it('đổi lịch: số vạch giờ ăn, đường cong và ghi chú đổi theo', () => {
    const el = setup();
    const before = el.querySelector('path.line')?.getAttribute('d');
    el.querySelector<HTMLButtonElement>('[data-id="mot-bua"]')?.click();
    TestBed.tick();

    expect(el.querySelectorAll('line.meal')).toHaveLength(1);
    expect(el.querySelector('path.line')?.getAttribute('d')).not.toBe(before);
    expect(el.querySelector('.note')?.textContent).toContain('Một cơn tăng.');
    expect(el.querySelector('svg')?.getAttribute('aria-label')).toContain('một bữa tối');
  });

  it('bật so sánh: vẽ thêm đường mờ cho các lịch còn lại', () => {
    const el = setup();
    expect(el.querySelectorAll('path.other')).toHaveLength(0);
    el.querySelector<HTMLInputElement>('.toggle input')?.dispatchEvent(new Event('change'));
    TestBed.tick();
    expect(el.querySelectorAll('path.other')).toHaveLength(1);
  });

  it('không có trục số: chữ trong biểu đồ chỉ là nhãn giờ, giờ ăn và tên tín hiệu', () => {
    const el = setup();
    const texts = [...el.querySelectorAll('svg text')].map((t) => t.textContent?.trim() ?? '');
    expect(texts.every((t) => /^\d+h$|^Ghrelin|^Ăn /.test(t))).toBe(true);
  });
});
