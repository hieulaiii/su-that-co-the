import { Signal, assertInInjectionContext, computed, linkedSignal } from '@angular/core';
import { SliderModelConfig, ParameterConfig, StateConfig } from '../../core/content/content.models';
import { CompiledExpression, Scope, compileExpression } from '../../shared/expression/expression';
import { DIAGRAMS } from './diagrams/diagram-registry';

export interface ReadoutView {
  readonly label: string;
  readonly text: string;
}

function safeCompile(source: string): CompiledExpression | null {
  try {
    return compileExpression(source);
  } catch (error) {
    console.error(`Biểu thức lỗi trong cấu hình bài học: "${source}"`, error);
    return null;
  }
}

function safeEvaluate(expression: CompiledExpression | null, scope: Scope): number {
  if (!expression) return Number.NaN;
  try {
    return expression.evaluate(scope);
  } catch (error) {
    console.error(`Không đánh giá được "${expression.source}"`, error);
    return Number.NaN;
  }
}

function initialValues(config: SliderModelConfig): Record<string, number> {
  const values: Record<string, number> = {};
  for (const p of config.parameters) values[p.id] = p.default;
  for (const t of config.toggles ?? []) values[t.id] = t.default ? 1 : 0;
  return values;
}

function clampToParameter(parameter: ParameterConfig, value: number): number {
  const clamped = Math.min(parameter.max, Math.max(parameter.min, value));
  const steps = Math.round((clamped - parameter.min) / parameter.step);
  // toFixed loại bỏ sai số dấu phẩy động (24.000000001)
  return Number((parameter.min + steps * parameter.step).toFixed(6));
}

/**
 * Hook trạng thái của mô hình tương tác dạng thanh trượt — toàn bộ logic, không có HTML.
 * Component chỉ việc hiển thị những signal trả về.
 */
export function injectSliderModel(config: Signal<SliderModelConfig>) {
  assertInInjectionContext(injectSliderModel);

  // linkedSignal: giá trị có thể sửa được, nhưng tự reset về mặc định khi đổi sang bài khác.
  const values = linkedSignal(() => initialValues(config()));

  const definition = computed(() => DIAGRAMS[config().diagram]);

  const compiled = computed(() => {
    const c = config();
    return {
      states: c.states.map((s) => ({ state: s, when: safeCompile(s.when) })),
      readouts: (c.readouts ?? []).map((r) => ({ readout: r, expr: safeCompile(r.expr) })),
      visibility: new Map(
        c.parameters.map((p) => [p.id, p.visibleWhen ? safeCompile(p.visibleWhen) : null]),
      ),
    };
  });

  /** Tham số + giá trị suy ra từ sơ đồ; đây là "bảng biến" mà mọi biểu thức trong JSON nhìn thấy. */
  const scope = computed<Scope>(() => {
    const current = values();
    return { ...current, ...(definition()?.derive(current) ?? {}) };
  });

  const activeState = computed<StateConfig | undefined>(
    () => compiled().states.find(({ when }) => Boolean(safeEvaluate(when, scope())))?.state,
  );

  const readouts = computed<ReadoutView[]>(() =>
    compiled().readouts.map(({ readout, expr }) => {
      const value = safeEvaluate(expr, scope());
      const text = Number.isFinite(value)
        ? new Intl.NumberFormat('vi-VN', {
            minimumFractionDigits: readout.digits,
            maximumFractionDigits: readout.digits,
            signDisplay: readout.signed ? 'exceptZero' : 'auto',
          }).format(value) + ` ${readout.unit}`
        : '—';
      return { label: readout.label, text };
    }),
  );

  const visibleParameters = computed(() =>
    config().parameters.filter((p) => {
      const when = compiled().visibility.get(p.id);
      return !when || Boolean(safeEvaluate(when, scope()));
    }),
  );

  function set(updates: Readonly<Record<string, number>>): void {
    const c = config();
    values.update((current) => {
      const next = { ...current };
      for (const [id, raw] of Object.entries(updates)) {
        if (!Number.isFinite(raw)) continue;
        const parameter = c.parameters.find((p) => p.id === id);
        if (parameter) next[id] = clampToParameter(parameter, raw);
        else if (c.toggles?.some((t) => t.id === id)) next[id] = raw ? 1 : 0;
      }
      return next;
    });
  }

  function runAction(assignments: Readonly<Record<string, string>>): void {
    const current = scope();
    const updates: Record<string, number> = {};
    for (const [id, source] of Object.entries(assignments)) {
      updates[id] = safeEvaluate(safeCompile(source), current);
    }
    set(updates);
  }

  return {
    values: values.asReadonly(),
    scope,
    definition,
    activeState,
    readouts,
    visibleParameters,
    set,
    runAction,
  };
}
