import { TestBed } from '@angular/core/testing';
import { provideNoMotion } from '../../../shared/motion/motion';
import { CALORIE_CONFIG } from '../../../../testing/calorie-config';
import { CalorieFunnel } from './calorie-funnel';

async function setup() {
  TestBed.configureTestingModule({ providers: [provideNoMotion()] });
  const f = TestBed.createComponent(CalorieFunnel);
  f.componentRef.setInput('config', CALORIE_CONFIG);
  await f.whenStable();
  return { f, el: f.nativeElement as HTMLElement };
}

const pick = async (el: HTMLElement, f: { whenStable(): Promise<unknown> }, id: string) => {
  el.querySelector<HTMLInputElement>(`[data-id="${id}"] input`)!.click();
  await f.whenStable();
};

describe('CalorieFunnel', () => {
  it('vẽ bốn bước của phần ăn đầu tiên, bước nhãn là một con số', async () => {
    const { el } = await setup();
    const ranges = [...el.querySelectorAll('.funnel .range')].map((t) => t.textContent?.trim());
    expect(ranges).toEqual(['200 kcal', '200 kcal', '100–150 kcal', '100–150 kcal']);
    expect(el.querySelector('.how')?.textContent).toContain('Ghi chú hạt.');
  });

  it('đổi món thì khoảng đổi theo', async () => {
    const { f, el } = await setup();
    await pick(el, f, 'com');
    const last = [...el.querySelectorAll('.funnel .range')].at(-1)?.textContent?.trim();
    expect(last).toBe('60–110 kcal');
  });

  it('một ngày: ước bằng mắt và đồng hồ thì không chắc, cân và đo chuẩn thì chắc thâm hụt', async () => {
    const { f, el } = await setup();
    expect(el.querySelector('.verdict h5')?.textContent).toBe('Không chắc');
    expect(el.querySelector('figcaption')?.textContent).toContain('−1.400 đến +600');
    await pick(el, f, 'can');
    await pick(el, f, 'chuan');
    expect(el.querySelector('.verdict h5')?.textContent).toBe('Thâm hụt');
  });
});
