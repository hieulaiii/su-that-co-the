import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import catalog from '../../../../public/content/catalog.json';
import lesson from '../../../../public/content/lessons/vi-sao-bi-can-thi.json';
import LessonPage from './lesson-page';

describe('LessonPage', () => {
  it('hiển thị bài học, nguồn và cảnh báo', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(LessonPage);
    fixture.componentRef.setInput('slug', 'vi-sao-bi-can-thi');
    TestBed.tick();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/content/lessons/vi-sao-bi-can-thi.json').flush(lesson);
    http.expectOne('/content/catalog.json').flush(catalog);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('Vì sao bị cận thị?');
    expect(el.querySelectorAll('.sources li').length).toBe(lesson.sources.length);
    expect(el.textContent).toContain('không thay thế tư vấn của bác sĩ');
  });
});
