import { TestBed } from '@angular/core/testing';
import { provideNoMotion } from '../../../shared/motion/motion';
import { LDL_CONFIG } from '../../../../testing/ldl-config';
import { LdlLifetime } from './ldl-lifetime';

describe('LdlLifetime', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideNoMotion()] }));

  function setup() {
    const fixture = TestBed.createComponent(LdlLifetime);
    fixture.componentRef.setInput('config', LDL_CONFIG);
    TestBed.tick();
    return fixture.nativeElement as HTMLElement;
  }
  const click = (el: HTMLElement, id: string) => {
    el.querySelector<HTMLInputElement>(`.seg[data-id="${id}"] input`)!.click();
    TestBed.tick();
  };
  const setAge = (el: HTMLElement, age: number) => {
    const input = el.querySelector<HTMLInputElement>('input[type="range"]')!;
    input.value = String(age);
    input.dispatchEvent(new Event('input'));
    TestBed.tick();
  };
  const card = (el: HTMLElement, id: string) => el.querySelector(`.verdict[data-id="${id}"]`)!;
  const lumenR = (el: HTMLElement) => Number(el.querySelector('.blood')!.getAttribute('r'));

  it('mở đầu: gen trung bình, tuổi 50, vừa chạm ngưỡng', () => {
    const el = setup();
    expect(el.querySelector('.seg[data-id="tb"] input:checked')).not.toBeNull();
    expect(card(el, 'ldl').querySelector('h5')?.textContent?.trim()).toBe('Khoảng 4,0 mmol/L');
    expect(card(el, 'ldl').querySelector('p')?.textContent).toBe('Chạm ở 50 tuổi.');
    expect(card(el, 'plaque').classList).toContain('alert');
  });

  it('kéo tuổi: mảng xơ vữa dày lên, lòng mạch hẹp lại', () => {
    const el = setup();
    setAge(el, 20);
    const wide = lumenR(el);
    expect(card(el, 'plaque').querySelector('h5')?.textContent).toBe('Sớm');
    setAge(el, 40);
    expect(lumenR(el)).toBeLessThan(wide);
    expect(card(el, 'plaque').querySelector('h5')?.textContent).toBe('Đang lớn');
  });

  it('gen thấp: không chạm ngưỡng; gen gia đình: chạm sớm', () => {
    const el = setup();
    click(el, 'thap');
    expect(card(el, 'ldl').querySelector('p')?.textContent).toBe('Chưa chạm.');
    click(el, 'fh');
    expect(card(el, 'ldl').querySelector('p')?.textContent).toBe('Chạm ở 25 tuổi.');
  });

  it('trứng: LDL không đổi nhưng hiện ghi chú; mỡ làm LDL tăng', () => {
    const el = setup();
    click(el, 'trung');
    expect(el.querySelector('.note')?.textContent).toBe('Nhỏ.');
    expect(card(el, 'ldl').querySelector('h5')?.textContent?.trim()).toBe('Khoảng 4,0 mmol/L');
    click(el, 'mo');
    expect(card(el, 'ldl').querySelector('h5')?.textContent?.trim()).toBe('Khoảng 5,0 mmol/L');
  });

  it('yếu tố nguy cơ: hiện tế bào viêm, chạm ngưỡng sớm hơn', () => {
    const el = setup();
    expect(el.querySelectorAll('circle.macro').length).toBe(0);
    click(el, 'thuoc-la');
    expect(el.querySelectorAll('circle.macro').length).toBe(4);
    expect(card(el, 'ldl').querySelector('p')?.textContent).toBe('Chạm ở 25 tuổi.');
  });

  it('thuốc từ 40 tuổi: LDL giảm sau 40, đường gãy, chạm ngưỡng muộn hơn', () => {
    const el = setup();
    click(el, 'tu40');
    expect(el.querySelector('.how')?.textContent).toBe('Từ 40 tuổi.');
    expect(card(el, 'ldl').querySelector('h5')?.textContent?.trim()).toBe('Khoảng 2,0 mmol/L');
    expect(card(el, 'ldl').querySelector('p')?.textContent).toBe('Chạm ở 60 tuổi.');
    setAge(el, 30);
    expect(card(el, 'ldl').querySelector('h5')?.textContent?.trim()).toBe('Khoảng 4,0 mmol/L');
  });

  it('hai hình có mô tả cho trình đọc màn hình', () => {
    const el = setup();
    const [artery, chart] = el.querySelectorAll('svg');
    expect(artery.getAttribute('aria-label')).toContain('tuổi 50');
    expect(chart.getAttribute('aria-label')).toContain('Chạm ở 50 tuổi.');
  });
});
