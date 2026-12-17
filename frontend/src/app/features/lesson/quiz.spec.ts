import { TestBed } from '@angular/core/testing';
import { Quiz } from './quiz';

describe('Quiz', () => {
  const questions = [
    { text: 'Câu 1', options: ['A', 'B'], correctIndex: 1, explanation: 'Vì B' },
    { text: 'Câu 2', options: ['C', 'D'], correctIndex: 0, explanation: 'Vì C' },
  ];

  function setup() {
    const fixture = TestBed.createComponent(Quiz);
    fixture.componentRef.setInput('questions', questions);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const radios = () => Array.from(el.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
    const button = (text: string) =>
      Array.from(el.querySelectorAll('button')).find((b) =>
        b.textContent?.includes(text),
      ) as HTMLButtonElement;
    return { fixture, el, radios, button };
  }

  it('không chấm khi còn câu chưa chọn', () => {
    const { fixture, el, radios, button } = setup();
    radios()[1].click();
    button('Nộp bài').click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Còn câu chưa chọn đáp án');
    expect(el.textContent).not.toContain('Đúng');
  });

  it('chấm điểm, hiện giải thích và cho làm lại', () => {
    const { fixture, el, radios, button } = setup();
    radios()[1].click(); // câu 1 đúng
    radios()[3].click(); // câu 2 sai
    button('Nộp bài').click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Đúng 1/2 câu');
    expect(el.textContent).toContain('Vì C');
    expect(el.querySelectorAll('.option.wrong').length).toBe(1);

    button('Làm lại').click();
    fixture.detectChanges();
    expect(radios().every((r) => !r.checked && !r.disabled)).toBe(true);
  });
});
