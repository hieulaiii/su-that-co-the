import { TestBed } from '@angular/core/testing';
import lesson from '../../../../public/content/lessons/vi-sao-bi-can-thi.json';
import { InteractiveConfig } from '../../core/content/content.models';
import { SliderModel } from './slider-model';

describe('SliderModel + sơ đồ mắt', () => {
  it('render với cấu hình bài cận thị và phản hồi khi kéo thanh trượt', () => {
    const fixture = TestBed.createComponent(SliderModel);
    fixture.componentRef.setInput('config', lesson.interactive as InteractiveConfig);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('svg')?.getAttribute('aria-label')).toContain('đúng trên võng mạc');
    expect(el.querySelector('.state')?.textContent).toContain('nhìn xa rõ nét');

    const slider = el.querySelector<HTMLInputElement>('input[type="range"]')!;
    slider.value = '26';
    slider.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(el.querySelector('.state')?.textContent).toContain('trước võng mạc');
    expect(el.querySelectorAll('.ray').length).toBe(5);
  });
});
