import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoMotion } from './motion';
import {
  DELETE_MS,
  GAP_MS,
  HOLD_MS,
  injectTypewriter,
  TYPE_MS,
  typewriterStep,
  TypewriterState,
} from './inject-typewriter';

describe('typewriterStep', () => {
  const phrases = ['ab', 'c'];
  const run = (s: TypewriterState, n: number) => {
    const out: [TypewriterState, number][] = [];
    for (let i = 0; i < n; i++) {
      const { next, delay } = typewriterStep(phrases, s);
      out.push([next, delay]);
      s = next;
    }
    return out;
  };

  it('gõ từng ký tự, dừng khi xong, xoá dần rồi sang câu tiếp, quay vòng', () => {
    const steps = run({ index: 0, chars: 0, deleting: false }, 9);
    expect(steps.map(([s]) => `${s.index}:${s.chars}${s.deleting ? 'x' : ''}`)).toEqual([
      '0:1',
      '0:2',
      '0:2x',
      '0:1x',
      '0:0x',
      '1:0',
      '1:1',
      '1:1x',
      '1:0x',
    ]);
    expect(steps.map(([, d]) => d)).toEqual([
      TYPE_MS,
      TYPE_MS,
      HOLD_MS,
      DELETE_MS,
      DELETE_MS,
      GAP_MS,
      TYPE_MS,
      HOLD_MS,
      DELETE_MS,
    ]);
    expect(typewriterStep(phrases, { index: 1, chars: 0, deleting: true }).next.index).toBe(0);
  });
});

describe('injectTypewriter', () => {
  it('không có chuyển động: đứng yên ở câu đầu', () => {
    TestBed.configureTestingModule({ providers: [provideNoMotion()] });
    const phrases = signal(['bị cận thị', 'khác']);
    const text = TestBed.runInInjectionContext(() => injectTypewriter(phrases, signal(false)));
    expect(text()).toBe('bị cận thị');
    phrases.set([]);
    expect(text()).toBe('');
  });
});
