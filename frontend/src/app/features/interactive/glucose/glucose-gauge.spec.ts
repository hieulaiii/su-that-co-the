import { TestBed } from '@angular/core/testing';
import { GlucoseGaugeConfig } from '../../../core/content/content.models';
import { GlucoseGauge } from './glucose-gauge';

const card = (title: string) => ({ title, text: title });
const CONFIG: GlucoseGaugeConfig = {
  type: 'glucose-gauge',
  title: 'Thang',
  min: 2,
  max: 22,
  thresholds: { hypoSevere: 3.0, hypo: 3.9, normalTop: 5.6, renal: 10 },
  thresholdsMg: { hypoSevere: 54, hypo: 70, normalTop: 100, renal: 180 },
  presets: [
    { id: 'doi', label: 'Lúc đói', mmol: 4.9, duration: 'hours', insulin: 'enough', note: 'Mốc.' },
    {
      id: 'kem',
      label: 'Kiểm soát kém',
      mmol: 12,
      duration: 'months',
      insulin: 'enough',
      note: 'Kém.',
    },
    {
      id: 'thieu',
      label: 'Thiếu insulin',
      mmol: 18,
      duration: 'hours',
      insulin: 'lacking',
      note: 'Thiếu.',
    },
  ],
  cards: {
    water: card('Mất nước'),
    glycation: card('Đường dính protein'),
    starving: card('Đói giữa kho đầy'),
    brain: card('Não thiếu nhiên liệu'),
  },
  caption: 'Minh hoạ.',
};

describe('GlucoseGauge', () => {
  function setup() {
    const fixture = TestBed.createComponent(GlucoseGauge);
    fixture.componentRef.setInput('config', CONFIG);
    TestBed.tick();
    return fixture.nativeElement as HTMLElement;
  }
  const onCards = (el: HTMLElement) =>
    [...el.querySelectorAll('.card.on')].map((c) => c.getAttribute('data-id'));
  const slideTo = (el: HTMLElement, v: number) => {
    const input = el.querySelector<HTMLInputElement>('input[type="range"]')!;
    input.value = String(v);
    input.dispatchEvent(new Event('input'));
    TestBed.tick();
  };

  it('mở đầu ở tình huống đầu tiên: bình thường, không hệ luỵ nào', () => {
    const el = setup();
    expect(el.querySelector('.readout-value')?.textContent).toContain('4,9');
    expect(el.querySelector('.readout-zone')?.textContent).toContain('Bình thường');
    expect(onCards(el)).toEqual([]);
  });

  it('vạch ngưỡng dùng đúng số mg/dL của nguồn (100, không phải 101)', () => {
    const el = setup();
    const mgs = [...el.querySelectorAll('.tick small')].map((s) => s.textContent?.trim());
    expect(mgs).toEqual(['54', '70', '100', '180']);
  });

  it('kéo qua ngưỡng thận: bật "mất nước" và có đường trong nước tiểu', () => {
    const el = setup();
    slideTo(el, 9.9);
    expect(onCards(el)).not.toContain('water');
    slideTo(el, 15);
    expect(onCards(el)).toContain('water');
    expect(el.querySelectorAll('.kidney circle.sugar').length).toBeGreaterThan(0);
    // tự kéo thì bỏ chọn tình huống mẫu
    expect(el.querySelector('[aria-checked="true"]')).toBeNull();
  });

  it('kiểm soát kém nhiều tháng: HbA1c ước tính và đường dính protein', () => {
    const el = setup();
    el.querySelector<HTMLButtonElement>('[data-id="kem"]')?.click();
    TestBed.tick();
    expect(el.querySelector('.a1c .value')?.textContent).toContain('9,2');
    expect(onCards(el)).toEqual(['water', 'glycation']);
    expect(el.querySelectorAll('.sticker').length).toBeGreaterThan(0);
  });

  it('đổi sang "vài giờ" thì HbA1c chưa đổi, dù cùng mức đường', () => {
    const el = setup();
    el.querySelector<HTMLButtonElement>('[data-id="kem"]')?.click();
    TestBed.tick();
    const hours = [...el.querySelectorAll<HTMLButtonElement>('.segmented button')].find((b) =>
      b.textContent?.includes('Vài giờ'),
    )!;
    hours.click();
    TestBed.tick();
    expect(el.querySelector('.a1c .value')?.textContent).toContain('chưa đổi');
    expect(onCards(el)).not.toContain('glycation');
  });

  it('thiếu insulin: tế bào đói, có ketone; hạ đường huyết: não thiếu nhiên liệu', () => {
    const el = setup();
    el.querySelector<HTMLButtonElement>('[data-id="thieu"]')?.click();
    TestBed.tick();
    expect(onCards(el)).toContain('starving');
    expect(el.querySelectorAll('.ketone').length).toBeGreaterThan(0);

    slideTo(el, 2.8);
    expect(onCards(el)).toContain('brain');
    expect(el.querySelector('.readout-zone')?.textContent).toContain('Hạ đường huyết nặng');
  });
});
