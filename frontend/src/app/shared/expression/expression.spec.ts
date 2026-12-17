import { ExpressionError, compileExpression } from './expression';

const run = (source: string, scope: Record<string, number> = {}) =>
  compileExpression(source).evaluate(scope);

describe('compileExpression', () => {
  it('tính số học đúng thứ tự ưu tiên', () => {
    expect(run('1 + 2 * 3')).toBe(7);
    expect(run('(1 + 2) * 3')).toBe(9);
    expect(run('-2 * -3')).toBe(6);
    expect(run('10 / 4')).toBe(2.5);
  });

  it('đọc biến từ scope', () => {
    expect(run('axialLength > 24.5', { axialLength: 25 })).toBe(1);
    expect(run('axialLength <= 24.5', { axialLength: 25 })).toBe(0);
  });

  it('hỗ trợ logic và hàm', () => {
    expect(run('glasses && focusShift < 0', { glasses: 1, focusShift: -0.5 })).toBe(1);
    expect(run('glasses && focusShift < 0', { glasses: 0, focusShift: -0.5 })).toBe(0);
    expect(run('!glasses || x == 2', { glasses: 1, x: 2 })).toBe(1);
    expect(run('abs(x) <= 0.1', { x: -0.05 })).toBe(1);
    expect(run('round(x * 4) / 4', { x: -3.3 })).toBe(-3.25);
    expect(run('max(1, min(5, 3))')).toBe(3);
  });

  it('báo lỗi rõ ràng thay vì chạy code lạ', () => {
    expect(() => compileExpression('alert(1)')).toThrow(ExpressionError);
    expect(() => compileExpression('constructor.constructor("x")')).toThrow(ExpressionError);
    expect(() => compileExpression('1 +')).toThrow(ExpressionError);
    expect(() => compileExpression('(1')).toThrow(/Thiếu/);
    expect(() => compileExpression('x; y')).toThrow(/Ký tự không hợp lệ/);
    expect(() => run('y + 1', {})).toThrow(/chưa được định nghĩa/);
  });

  it('không đọc thuộc tính kế thừa của object', () => {
    expect(() => run('toString', {})).toThrow(ExpressionError);
  });
});
