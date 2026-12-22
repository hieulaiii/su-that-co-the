import { TestBed } from '@angular/core/testing';
import { StatePanelConfig } from '../../../core/content/content.models';
import { StatePanel } from './state-panel';

const CONFIG: StatePanelConfig = {
  type: 'state-panel',
  title: 'Đổi trạng thái',
  groups: [
    { id: 'an', label: 'Theo bữa ăn' },
    { id: 'tap', label: 'Theo vận động' },
  ],
  fuels: [
    { id: 'glucose', label: 'Glucose' },
    { id: 'fat', label: 'Axit béo' },
  ],
  organs: [
    { id: 'muscle', label: 'Cơ xương' },
    { id: 'adipose', label: 'Mô mỡ' },
  ],
  hormones: [{ id: 'insulin', label: 'Insulin', role: 'cất vào kho' }],
  states: [
    {
      id: 'vua-an',
      group: 'an',
      label: 'Vừa ăn xong',
      summary: 'Insulin tăng.',
      hormones: { insulin: 'up' },
      organs: {
        muscle: { burns: [{ fuel: 'glucose', main: true }], note: 'Dùng glucose.' },
        adipose: { stores: ['fat'], note: 'Cất mỡ.' },
      },
    },
    {
      id: 'chay-nhe',
      group: 'tap',
      label: 'Chạy nhẹ',
      summary: 'Mỡ là chính.',
      hormones: { insulin: 'down' },
      organs: {
        muscle: {
          burns: [
            { fuel: 'fat', main: true },
            { fuel: 'glucose', main: false },
          ],
          note: 'Mỡ là chính.',
        },
        adipose: { releases: ['fat'], note: 'Nhả mỡ.' },
      },
    },
  ],
};

describe('StatePanel', () => {
  function setup() {
    const fixture = TestBed.createComponent(StatePanel);
    fixture.componentRef.setInput('config', CONFIG);
    TestBed.tick();
    const el = fixture.nativeElement as HTMLElement;
    const pick = (id: string) => {
      el.querySelector<HTMLButtonElement>(`[data-id="${id}"]`)?.click();
      TestBed.tick();
    };
    return { el, pick };
  }

  it('mặc định trạng thái đầu tiên; chưa đánh dấu thay đổi nào', () => {
    const { el } = setup();
    expect(el.querySelector('.headline h3')?.textContent).toContain('Vừa ăn xong');
    expect(el.querySelectorAll('.chip.changed')).toHaveLength(0);
    expect(el.querySelector('.hormone')?.getAttribute('data-trend')).toBe('up');
  });

  it('tách cơ quan dùng nhiên liệu và cơ quan cung cấp', () => {
    const { el } = setup();
    const labels = [...el.querySelectorAll('.section-label')].map((e) => e.textContent?.trim());
    expect(labels).toEqual(['Nơi dùng nhiên liệu', 'Kho và nơi cung cấp']);
  });

  it('đổi trạng thái: đánh dấu đúng thẻ mới / đổi mức và hormone đổi hướng', () => {
    const { el, pick } = setup();
    pick('chay-nhe');

    const changed = [...el.querySelectorAll('.chip.changed')].map((c) =>
      c.getAttribute('data-fuel'),
    );
    // cơ: axit béo (mới), glucose (chính → một phần); mô mỡ: nhả axit béo (mới)
    expect(changed.sort()).toEqual(['fat', 'fat', 'glucose']);
    expect(el.querySelector('.chip.minor')?.textContent).toContain('Glucose');
    expect(el.querySelector('.hormone')?.classList).toContain('changed');
    expect(el.querySelector('.legend')?.textContent).toContain('so với “Vừa ăn xong”');
  });

  it('tắt đánh dấu thì không còn thẻ nào được đánh dấu', () => {
    const { el, pick } = setup();
    pick('chay-nhe');
    el.querySelector<HTMLInputElement>('.toggle input')?.dispatchEvent(new Event('change'));
    TestBed.tick();
    expect(el.querySelectorAll('.chip.changed')).toHaveLength(0);
  });

  it('phím mũi tên trên nhóm chọn đi qua mọi trạng thái, kể cả sang nhóm khác', () => {
    const { el } = setup();
    el.querySelector('[data-id="vua-an"]')?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    TestBed.tick();
    expect(el.querySelector('[data-id="chay-nhe"]')?.getAttribute('aria-checked')).toBe('true');
  });
});
