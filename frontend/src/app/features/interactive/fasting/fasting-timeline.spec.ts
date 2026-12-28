import { TestBed } from '@angular/core/testing';
import { provideNoMotion } from '../../../shared/motion/motion';
import { FASTING_CONFIG } from '../../../../testing/fasting-config';
import { FastingTimeline } from './fasting-timeline';

describe('FastingTimeline', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideNoMotion()] }));

  function setup(hour = 0) {
    const fixture = TestBed.createComponent(FastingTimeline);
    fixture.componentRef.setInput('timeline', FASTING_CONFIG.timeline);
    fixture.componentRef.setInput('hour', hour);
    TestBed.tick();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }
  const stageTitle = (el: HTMLElement) => el.querySelector('.stage-text h4')?.textContent?.trim();
  const legend = (el: HTMLElement, id: string) =>
    [...el.querySelectorAll(`.split[data-id="${id}"] .split-legend span`)]
      .map((x) => x.textContent?.trim())
      .join(' | ');
  const level = (el: HTMLElement, id: string) =>
    el.querySelector(`.levels li[data-id="${id}"] strong`)?.textContent;

  it('vẽ một đường cho mỗi chuỗi và hiện giai đoạn theo giờ', () => {
    const { el } = setup(30);
    expect(el.querySelectorAll('path.line').length).toBe(2);
    expect(stageTitle(el)).toBe('Giai đoạn C');
  });

  it('kéo con trượt thì giờ (model) đổi, giai đoạn, thanh tỉ lệ và mức chữ đổi theo', () => {
    const { fixture, el } = setup(0);
    expect(legend(el, 'fuel')).toBe('Đường 100% | Mỡ 0%');
    expect(level(el, 'insulin')).toBe('rất cao');
    const input = el.querySelector<HTMLInputElement>('input[type="range"]')!;
    input.value = '36';
    input.dispatchEvent(new Event('input'));
    TestBed.tick();
    expect(fixture.componentInstance.hour()).toBe(36);
    expect(stageTitle(el)).toBe('Giai đoạn C');
    expect(legend(el, 'fuel')).toBe('Đường 50% | Mỡ 50%');
    expect(level(el, 'insulin')).toBe('cao');
  });

  it('nút mốc nhảy tới đúng giờ và được đánh dấu đang chọn', () => {
    const { fixture, el } = setup(0);
    const btn = [...el.querySelectorAll<HTMLButtonElement>('.marks button')].find(
      (b) => b.textContent?.trim() === '12 giờ',
    )!;
    btn.click();
    TestBed.tick();
    expect(fixture.componentInstance.hour()).toBe(12);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(stageTitle(el)).toBe('Giai đoạn B');
  });

  it('thanh có giờ bắt đầu: trước giờ đó hiện câu thay thế, sau đó hiện tỉ lệ', () => {
    const { fixture, el } = setup(2);
    expect(el.querySelector('.split[data-id="source"] .split-before')?.textContent).toBe(
      'Từ bữa ăn.',
    );
    fixture.componentRef.setInput('hour', 36);
    TestBed.tick();
    expect(el.querySelector('.split[data-id="source"] .split-bar')).not.toBeNull();
  });

  it('bấm chú giải thì ẩn đường đó và bỏ chấm của nó', () => {
    const { el } = setup(10);
    const btn = el.querySelector<HTMLButtonElement>('.legend button[data-id="fat"]')!;
    btn.click();
    TestBed.tick();
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(el.querySelector('path.line[data-id="fat"]')?.classList).toContain('off');
    expect(el.querySelector('circle.dot[data-id="fat"]')).toBeNull();
  });
});
