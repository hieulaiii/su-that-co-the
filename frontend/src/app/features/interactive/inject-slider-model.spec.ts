import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SliderModelConfig } from '../../core/content/content.models';
import { injectSliderModel } from './inject-slider-model';

const config: SliderModelConfig = {
  type: 'slider-model',
  diagram: 'eye-optics',
  title: 'Mắt',
  parameters: [
    { id: 'axialLength', label: 'Trục', unit: 'mm', min: 21, max: 28, step: 0.1, default: 24 },
    {
      id: 'lensPower',
      label: 'Độ kính',
      unit: 'D',
      min: -10,
      max: 6,
      step: 0.25,
      default: -3,
      visibleWhen: 'glasses',
    },
  ],
  toggles: [{ id: 'glasses', label: 'Đeo kính', default: false }],
  actions: [{ label: 'Vừa khít', set: { glasses: '1', lensPower: 'round(idealLens * 4) / 4' } }],
  readouts: [{ label: 'Lệch', expr: 'focusShift', unit: 'mm', digits: 1, signed: true }],
  states: [
    { when: 'abs(focusShift) <= 0.08', tone: 'ok', label: 'rõ' },
    { when: 'focusShift < 0', tone: 'warn', label: 'trước' },
    { when: 'focusShift > 0', tone: 'warn', label: 'sau' },
  ],
};

describe('injectSliderModel', () => {
  const create = () => TestBed.runInInjectionContext(() => injectSliderModel(signal(config)));

  it('khởi tạo theo giá trị mặc định, mắt chuẩn thì rõ nét', () => {
    const model = create();
    expect(model.values()).toEqual({ axialLength: 24, lensPower: -3, glasses: 0 });
    expect(model.activeState()?.label).toBe('rõ');
  });

  it('kéo trục dài ra → trạng thái "trước võng mạc", số đọc có dấu và dấu phẩy thập phân', () => {
    const model = create();
    model.set({ axialLength: 25.5 });
    expect(model.activeState()?.label).toBe('trước');
    expect(model.readouts()[0].text).toBe('-1,5 mm');
  });

  it('kẹp giá trị trong khoảng min–max và làm tròn theo bước', () => {
    const model = create();
    model.set({ axialLength: 99 });
    expect(model.values()['axialLength']).toBe(28);
    model.set({ axialLength: 24.04 });
    expect(model.values()['axialLength']).toBe(24);
  });

  it('thanh "Độ kính" chỉ hiện khi bật kính', () => {
    const model = create();
    expect(model.visibleParameters().map((p) => p.id)).toEqual(['axialLength']);
    model.set({ glasses: 1 });
    expect(model.visibleParameters().map((p) => p.id)).toEqual(['axialLength', 'lensPower']);
  });

  it('nút "Vừa khít" bật kính và chọn độ đưa ảnh về võng mạc', () => {
    const model = create();
    model.set({ axialLength: 26 });
    model.runAction(config.actions![0].set);
    expect(model.values()['glasses']).toBe(1);
    expect(model.values()['lensPower']).toBeLessThan(0);
    expect(model.activeState()?.label).toBe('rõ');
  });
});
