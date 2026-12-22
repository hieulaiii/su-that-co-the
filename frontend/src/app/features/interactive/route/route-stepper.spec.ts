import { TestBed } from '@angular/core/testing';
import { RouteStepperConfig } from '../../../core/content/content.models';
import { RouteStepper } from './route-stepper';

const CONFIG: RouteStepperConfig = {
  type: 'route-stepper',
  diagram: 'digestion-routes',
  title: 'Đi theo',
  tracers: [
    {
      id: 'tinh-bot',
      label: 'Tinh bột',
      route: 'blood',
      steps: [
        { node: 'mouth', title: 'Miệng', text: 'a' },
        { node: 'intestine', title: 'Ruột non', text: 'b' },
        { node: 'portal', title: 'Tĩnh mạch cửa', text: 'c' },
      ],
    },
    {
      id: 'chat-beo',
      label: 'Chất béo',
      route: 'lymph',
      steps: [
        { node: 'mouth', title: 'Miệng (béo)', text: 'x' },
        { node: 'intestine', title: 'Ruột non (béo)', text: 'y' },
        { node: 'lymph', title: 'Bạch huyết', text: 'z' },
      ],
    },
  ],
  sort: {
    prompt: 'Đường nào?',
    bins: [
      { id: 'blood', label: 'Máu' },
      { id: 'lymph', label: 'Bạch huyết' },
    ],
    items: [{ id: 'g', label: 'Glucose', bin: 'blood', why: '' }],
  },
};

describe('RouteStepper', () => {
  function setup() {
    const fixture = TestBed.createComponent(RouteStepper);
    fixture.componentRef.setInput('config', CONFIG);
    TestBed.tick();
    const el = fixture.nativeElement as HTMLElement;
    const title = () => el.querySelector('.step h3')?.textContent?.trim();
    const button = (text: string) =>
      [...el.querySelectorAll<HTMLButtonElement>('button')].find(
        (b) => b.textContent?.trim() === text,
      );
    return { el, title, button };
  }

  it('bắt đầu ở chặng 1 của chất đầu tiên; "Chặng tiếp" đi tới', () => {
    const { el, title, button } = setup();
    expect(title()).toBe('Miệng');
    expect(button('Chặng trước')?.disabled).toBe(true);

    button('Chặng tiếp')?.click();
    TestBed.tick();

    expect(title()).toBe('Ruột non');
    expect(el.querySelector('.counter')?.textContent).toContain('2 / 3');
  });

  it('chặng cuối: hiện "Đã tới đích" thay cho nút tiếp', () => {
    const { el, button } = setup();
    button('Chặng tiếp')?.click();
    TestBed.tick();
    button('Chặng tiếp')?.click();
    TestBed.tick();

    expect(button('Chặng tiếp')).toBeUndefined();
    expect(el.querySelector('.arrived')?.textContent).toContain('Đã tới đích');
  });

  it('đổi chất: quay về chặng 1 và đổi màu tuyến của bản đồ', () => {
    const { el, title, button } = setup();
    button('Chặng tiếp')?.click();
    TestBed.tick();

    el.querySelector<HTMLButtonElement>('[data-id="chat-beo"]')?.click();
    TestBed.tick();

    expect(title()).toBe('Miệng (béo)');
    expect(el.querySelector('svg')?.getAttribute('data-route')).toBe('lymph');
    expect(el.querySelector('[data-id="chat-beo"]')?.getAttribute('aria-checked')).toBe('true');
  });

  it('phím mũi tên phải chuyển chặng; phím trên nhóm chọn chất thì không', () => {
    const { el, title } = setup();
    el.querySelector('.panel')?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    TestBed.tick();
    expect(title()).toBe('Ruột non');

    el.querySelector('[data-id="tinh-bot"]')?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    TestBed.tick();
    expect(el.querySelector('[data-id="chat-beo"]')?.getAttribute('aria-checked')).toBe('true');
    expect(title()).toBe('Miệng (béo)');
  });

  it('bấm vào chấm tiến độ nhảy thẳng tới chặng đó', () => {
    const { el, title } = setup();
    el.querySelectorAll<HTMLButtonElement>('.dot')[2].click();
    TestBed.tick();
    expect(title()).toBe('Tĩnh mạch cửa');
  });

  it('có bài phân loại khi cấu hình có "sort"', () => {
    const { el } = setup();
    expect(el.querySelector('app-sort-activity')).not.toBeNull();
  });
});
