import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import catalog from '../../../testing/catalog.api.json';
import lesson from '../../../testing/lesson.api.json';
import questions from '../../../testing/questions.api.json';
import { provideAppConfig } from '../../core/config/app-config';
import LessonPage from './lesson-page';

describe('LessonPage', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAppConfig({ apiBaseUrl: 'https://api.test' }),
      ],
    });
    const fixture = TestBed.createComponent(LessonPage);
    fixture.componentRef.setInput('slug', 'vi-sao-bi-can-thi');
    TestBed.tick();
    return { fixture, http: TestBed.inject(HttpTestingController) };
  }

  it('gọi API và hiển thị bài học, nguồn, cảnh báo, gợi ý câu hỏi cùng hệ', async () => {
    const { fixture, http } = setup();
    http.expectOne('https://api.test/api/questions/vi-sao-bi-can-thi').flush(lesson);
    http.expectOne('https://api.test/api/catalog').flush(catalog);
    http
      .expectOne(
        (req) => req.url === 'https://api.test/api/questions' && req.params.get('size') === '100',
      )
      .flush(questions);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const h1 = el.querySelector('h1')!;
    // Tiêu đề chia từng chữ để hiện lần lượt: tên đọc cho trình đọc màn hình vẫn là cả câu
    expect(h1.getAttribute('aria-label')).toBe('Vì sao bị cận thị?');
    expect(h1.textContent?.replace(/\s+/g, ' ').trim()).toBe('Vì sao bị cận thị?');
    expect(el.querySelectorAll('.sources li').length).toBe(lesson.sources.length);
    expect(el.textContent).toContain('không thay thế tư vấn của bác sĩ');
    expect(el.querySelectorAll('.related li').length).toBe(2);
  });

  it('báo chưa có bài khi API trả 404', async () => {
    const { fixture, http } = setup();
    http
      .expectOne('https://api.test/api/questions/vi-sao-bi-can-thi')
      .flush({ type: '/problems/lesson-not-found' }, { status: 404, statusText: 'Not Found' });
    http.match(() => true).forEach((req) => req.flush(null));
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Chưa có câu trả lời');
  });
});
