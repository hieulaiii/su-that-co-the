import { TestBed } from '@angular/core/testing';
import { provideNoMotion } from '../../../shared/motion/motion';
import { FASTING_CONFIG } from '../../../../testing/fasting-config';
import { FastingExplorer } from './fasting-explorer';

describe('FastingExplorer', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideNoMotion()] }));

  it('giờ của con trượt và thẻ là một: kéo con trượt thì thẻ đúng khoảng sáng lên', () => {
    const fixture = TestBed.createComponent(FastingExplorer);
    fixture.componentRef.setInput('config', FASTING_CONFIG);
    TestBed.tick();
    const el = fixture.nativeElement as HTMLElement;
    const active = () => [...el.querySelectorAll('.card.active h5')].map((p) => p.textContent);

    // Mở đầu ở giờ 16: thẻ 12-72 sáng, thẻ 24-48 chưa (thẻ điều chung không tính).
    expect(active()).toEqual(['Ý 1']);
    const input = el.querySelector<HTMLInputElement>('input[type="range"]')!;
    input.value = '30';
    input.dispatchEvent(new Event('input'));
    TestBed.tick();
    expect(active()).toContain('Ý 3');
    expect(el.querySelector('app-meal-day')).not.toBeNull();
    expect(el.querySelector('.caption')?.textContent).toBe('Minh hoạ.');
  });
});
