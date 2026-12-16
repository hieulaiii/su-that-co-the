import { InputSignal, Type } from '@angular/core';
import { Scope } from '../../../shared/expression/expression';
import { EyeOpticsDiagram } from './eye-optics-diagram';
import { computeEyeOptics } from './eye-optics';

/** Component sơ đồ nào cũng nhận đúng một input: scope (tham số + giá trị suy ra). */
export interface DiagramComponent {
  readonly scope: InputSignal<Scope>;
}

/**
 * Một loại sơ đồ = component vẽ + hàm `derive` tính các giá trị suy ra từ tham số.
 * Giá trị suy ra được đưa vào scope để JSON của bài học dùng trong `states`, `readouts`, `actions`.
 *
 * Thêm chủ đề mới (tim, phổi...) = thêm một mục ở đây; SliderModel không phải sửa.
 */
export interface DiagramDefinition {
  readonly component: Type<DiagramComponent>;
  derive(values: Scope): Record<string, number>;
}

export const DIAGRAMS: Readonly<Record<string, DiagramDefinition>> = {
  'eye-optics': {
    component: EyeOpticsDiagram,
    derive: (values) => {
      const result = computeEyeOptics({
        axialLength: values['axialLength'] ?? 24,
        glasses: Boolean(values['glasses']),
        lensPower: values['lensPower'] ?? 0,
      });
      return { ...result };
    },
  },
};
