import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideAppConfig } from '../../core/config/app-config';
import { Quiz } from './quiz';

describe('Quiz', () => {
  const questions = [
    { id: 11, text: 'Câu 1', options: ['A', 'B'] },
    { id: 12, text: 'Câu 2', options: ['C', 'D'] },
  ];
  const checkUrl = '/api/questions/bai-thu/quiz/check';

  function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAppConfig({ apiBaseUrl: '' }),
      ],
    });
    const fixture = TestBed.createComponent(Quiz);
    fixture.componentRef.setInput('slug', 'bai-thu');
    fixture.componentRef.setInput('versionId', 5);
    fixture.componentRef.setInput('questions', questions);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const radios = () => Array.from(el.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
    const button = (text: string) =>
      Array.from(el.querySelectorAll('button')).find((b) =>
        b.textContent?.includes(text),
      ) as HTMLButtonElement;
    return { fixture, el, radios, button, http: TestBed.inject(HttpTestingController) };
  }

  it('không gửi bài khi còn câu chưa chọn', () => {
    const { fixture, el, radios, button, http } = setup();
    radios()[1].click();
    button('Nộp bài').click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Còn câu chưa chọn đáp án');
    http.expectNone(checkUrl);
  });

  it('gửi đáp án lên server, hiện điểm và giải thích do server trả về', () => {
    const { fixture, el, radios, button, http } = setup();
    radios()[1].click(); // câu 11 chọn B
    radios()[3].click(); // câu 12 chọn D
    button('Nộp bài').click();

    const req = http.expectOne(checkUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      versionId: 5,
      answers: [
        { questionId: 11, optionIndex: 1 },
        { questionId: 12, optionIndex: 1 },
      ],
    });
    req.flush({
      score: 1,
      total: 2,
      results: [
        { questionId: 11, chosenIndex: 1, correctIndex: 1, correct: true, explanation: 'Vì B' },
        { questionId: 12, chosenIndex: 1, correctIndex: 0, correct: false, explanation: 'Vì C' },
      ],
    });
    fixture.detectChanges();

    expect(el.textContent).toContain('Đúng 1/2 câu');
    expect(el.textContent).toContain('Vì C');
    expect(el.querySelectorAll('.option.wrong').length).toBe(1);
    expect(el.querySelectorAll('.option.correct').length).toBe(2);

    button('Làm lại').click();
    fixture.detectChanges();
    expect(radios().every((r) => !r.checked && !r.disabled)).toBe(true);
  });

  it('hiện thông báo lỗi từ ProblemDetail của server', () => {
    const { fixture, el, radios, button, http } = setup();
    radios()[0].click();
    radios()[2].click();
    button('Nộp bài').click();
    http
      .expectOne(checkUrl)
      .flush(
        { type: '/problems/invalid-quiz-submission', detail: 'Bài học vừa được cập nhật.' },
        { status: 400, statusText: 'Bad Request' },
      );
    fixture.detectChanges();
    expect(el.textContent).toContain('Bài học vừa được cập nhật.');
  });
});
