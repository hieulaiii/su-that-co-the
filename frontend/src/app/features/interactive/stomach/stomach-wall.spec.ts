import { TestBed } from '@angular/core/testing';
import { provideNoMotion } from '../../../shared/motion/motion';
import { STOMACH_CONFIG } from '../../../../testing/stomach-config';
import { StomachWall } from './stomach-wall';

describe('StomachWall', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideNoMotion()] }));

  function setup() {
    const fixture = TestBed.createComponent(StomachWall);
    fixture.componentRef.setInput('config', STOMACH_CONFIG);
    TestBed.tick();
    return fixture.nativeElement as HTMLElement;
  }
  const click = (el: HTMLElement, selector: string) => {
    el.querySelector<HTMLInputElement>(`${selector} input`)!.click();
    TestBed.tick();
  };
  const verdict = (el: HTMLElement, i: number) =>
    el.querySelectorAll('.verdict h5')[i]?.textContent?.trim();
  const meter = (el: HTMLElement, id: string) =>
    el.querySelector(`.meter[data-id="${id}"] strong`)?.textContent?.trim();

  it('mở đầu là dạ dày khoẻ lúc đói: rất chua, không ổ loét, không xót', () => {
    const el = setup();
    expect(meter(el, 'lumen')).toBe('rất chua');
    expect(meter(el, 'barrier')).toBe('nguyên vẹn');
    expect(el.querySelector('.ulcer')).toBeNull();
    expect(verdict(el, 0)).toBe('Khoẻ');
    expect(el.querySelectorAll('circle.drop').length).toBe(27);
  });

  it('thêm H. pylori: lớp nhày mỏng đi, hiện vi khuẩn và ổ loét đang xót', () => {
    const el = setup();
    const before = Number(el.querySelector('.mucus')!.getAttribute('height'));
    click(el, '.seg[data-id="hp"]');
    expect(Number(el.querySelector('.mucus')!.getAttribute('height'))).toBeLessThan(before);
    expect(el.querySelectorAll('rect.hp').length).toBe(4);
    expect(el.querySelector('.ulcer')?.classList).toContain('sore');
    expect(el.querySelector('.verdict')?.classList).toContain('alert');
    expect([verdict(el, 0), verdict(el, 1)]).toEqual(['Xót', 'Chưa lành']);
  });

  it('vừa ăn: hiện thức ăn, tiết nhiều axit hơn nhưng bớt giọt axit trong lòng', () => {
    const el = setup();
    click(el, '.seg:nth-of-type(2)');
    expect(el.querySelectorAll('rect.food').length).toBe(5);
    expect(meter(el, 'output')).toBe('nhiều');
    expect(el.querySelectorAll('circle.drop').length).toBe(9);
  });

  it('PPI: khoá bơm, mũi tên axit nhỏ lại, kết luận theo nguyên nhân', () => {
    const el = setup();
    click(el, '.seg[data-id="hp"]');
    const wide = Number(el.querySelector('.acid-flow')!.getAttribute('stroke-width'));
    click(el, '.seg[data-id="ppi"]');
    expect(el.querySelector('.lock')).not.toBeNull();
    expect(Number(el.querySelector('.acid-flow')!.getAttribute('stroke-width'))).toBeLessThan(wide);
    expect(el.querySelector('.how')?.textContent).toBe('Khoá bơm.');
    expect([verdict(el, 0), verdict(el, 1)]).toEqual(['Hết xót', 'Dễ tái phát']);
    click(el, '.seg[data-id="erad"]');
    expect(el.querySelector('rect.hp')?.classList).toContain('dying');
    expect(verdict(el, 1)).toBe('Khỏi');
  });

  it('thuốc trung hoà: hiện hạt trung hoà, bơm không bị khoá', () => {
    const el = setup();
    click(el, '.seg[data-id="nsaid"]');
    click(el, '.seg[data-id="antacid"]');
    expect(el.querySelectorAll('circle.antacid').length).toBe(12);
    expect(el.querySelector('.lock')).toBeNull();
    expect(verdict(el, 0)).toBe('Dịu nhanh');
  });

  it('bỏ chọn nguyên nhân thì trở lại dạ dày khoẻ', () => {
    const el = setup();
    click(el, '.seg[data-id="nsaid"]');
    click(el, '.seg[data-id="nsaid"]');
    expect(el.querySelector('.ulcer')).toBeNull();
    expect(verdict(el, 1)).toBe('Không cần lành');
  });
});
