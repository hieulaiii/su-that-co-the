import { TestBed } from '@angular/core/testing';
import { provideNoMotion } from '../../../shared/motion/motion';
import { URATE_CONFIG } from '../../../../testing/urate-config';
import { UrateBalance } from './urate-balance';

describe('UrateBalance', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideNoMotion()] }));

  function setup() {
    const fixture = TestBed.createComponent(UrateBalance);
    fixture.componentRef.setInput('config', URATE_CONFIG);
    TestBed.tick();
    return fixture.nativeElement as HTMLElement;
  }
  const click = (el: HTMLElement, id: string) => {
    el.querySelector<HTMLInputElement>(`.seg[data-id="${id}"] input`)!.click();
    TestBed.tick();
  };
  const verdict = (el: HTMLElement, id: string) =>
    el.querySelector(`.verdict[data-id="${id}"] h5`)?.textContent?.trim();
  const waterY = (el: HTMLElement) => Number(el.querySelector('.water')!.getAttribute('y'));

  it('mở đầu với thận thải kém: bể giữa hai vạch, tinh thể đứng yên, không có cơn', () => {
    const el = setup();
    expect(el.querySelector('.seg[data-id="weak"] input:checked')).not.toBeNull();
    expect(verdict(el, 'urate')).toBe('Giữa');
    expect(verdict(el, 'crystals')).toBe('Đứng');
    expect(verdict(el, 'flare')).toBe('Không cơn');
    expect(el.querySelectorAll('line.needle').length).toBe(11);
  });

  it('thêm thịt: mực nước dâng, vượt bão hoà, nước đổi màu, tinh thể tích thêm', () => {
    const el = setup();
    const before = waterY(el);
    click(el, 'thit');
    expect(waterY(el)).toBeLessThan(before);
    expect(el.querySelector('.water')?.getAttribute('data-zone')).toBe('above');
    expect(el.querySelectorAll('line.needle').length).toBe(18);
    expect(verdict(el, 'crystals')).toBe('Tăng');
  });

  it('đạm thực vật: mực nước không đổi, hiện ghi chú “đổ oan”', () => {
    const el = setup();
    const before = waterY(el);
    click(el, 'dau');
    expect(waterY(el)).toBe(before);
    expect(el.querySelector('.note')?.textContent).toBe('Không tăng.');
  });

  it('allopurinol chỉnh tới mục tiêu: có van trên ống tự sinh, ống nhỏ lại, tinh thể tan', () => {
    const el = setup();
    click(el, 'thit');
    const pipe = () => Number(el.querySelector('line.pipe.in')!.getAttribute('stroke-width'));
    const wide = pipe();
    click(el, 'target');
    expect(el.querySelector('.valve')).not.toBeNull();
    expect(pipe()).toBeLessThan(wide);
    expect(el.querySelector('.how')?.textContent).toBe('Chỉnh liều.');
    expect(verdict(el, 'urate')).toBe('Dưới');
    expect(el.querySelector('line.needle')?.classList).toContain('fading');
  });

  it('lên cơn rồi dùng thuốc chống viêm: lửa dịu, mực nước không đổi', () => {
    const el = setup();
    click(el, 'flare');
    expect(el.querySelector('circle.fire')?.classList).not.toContain('calm');
    expect(el.querySelector('.verdict[data-id="flare"]')?.classList).toContain('alert');
    const level = waterY(el);
    click(el, 'anti');
    expect(el.querySelector('circle.fire')?.classList).toContain('calm');
    expect(verdict(el, 'flare')).toBe('Dịu');
    expect(waterY(el)).toBe(level);
  });

  it('hai hình có mô tả cho trình đọc màn hình theo trạng thái', () => {
    const el = setup();
    click(el, 'flare');
    const [tank, joint] = el.querySelectorAll('svg');
    expect(tank.getAttribute('aria-label')).toContain('giữa hai vạch');
    expect(joint.getAttribute('aria-label')).toContain('đang viêm');
  });
});
