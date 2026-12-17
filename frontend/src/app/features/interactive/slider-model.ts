import { NgComponentOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { InteractiveConfig } from '../../core/content/content.models';
import { injectSliderModel } from './inject-slider-model';

const formatValue = (value: number, step: number) =>
  new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: step < 1 ? String(step).split('.')[1].length : 0,
    maximumFractionDigits: step < 1 ? String(step).split('.')[1].length : 0,
  }).format(value);

/**
 * Mô hình tương tác tổng quát: thanh trượt + công tắc + preset + nút hành động,
 * sơ đồ cụ thể (mắt, tim...) được chọn theo `config.diagram`.
 * Mọi nội dung (nhãn, ngưỡng, câu trạng thái) đến từ JSON của bài học.
 */
@Component({
  selector: 'app-slider-model',
  imports: [NgComponentOutlet],
  templateUrl: './slider-model.html',
  styleUrl: './slider-model.scss',
})
export class SliderModel {
  readonly config = input.required<InteractiveConfig>();

  protected readonly model = injectSliderModel(this.config);

  protected readonly diagramInputs = computed(() => ({ scope: this.model.scope() }));

  protected format(value: number | undefined, step: number): string {
    return formatValue(value ?? 0, step);
  }

  protected onSlide(id: string, event: Event): void {
    this.model.set({ [id]: Number((event.target as HTMLInputElement).value) });
  }

  protected onToggle(id: string, event: Event): void {
    this.model.set({ [id]: (event.target as HTMLInputElement).checked ? 1 : 0 });
  }

  /** Preset đang được chọn: mọi giá trị của preset trùng với trạng thái hiện tại. */
  protected isActivePreset(values: Readonly<Record<string, number>>): boolean {
    const current = this.model.values();
    return Object.entries(values).every(([id, v]) => current[id] === v);
  }
}
