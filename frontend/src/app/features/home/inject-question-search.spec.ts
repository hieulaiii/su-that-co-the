import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Catalog } from '../../core/content/content.models';
import { injectQuestionSearch } from './inject-question-search';

const catalog: Catalog = {
  systems: [
    { slug: 'mat', name: 'Mắt' },
    { slug: 'co-xuong', name: 'Cơ xương' },
  ],
  contexts: [{ slug: 'van-dong', name: 'Vận động' }],
  questions: [
    {
      slug: 'chuot-rut',
      question: 'Vì sao bị chuột rút?',
      system: 'co-xuong',
      contexts: ['van-dong'],
      status: 'planned',
    },
    {
      slug: 'can-thi',
      question: 'Vì sao bị cận thị?',
      system: 'mat',
      contexts: [],
      status: 'published',
    },
  ],
};

describe('injectQuestionSearch', () => {
  function setup(filters: { q?: string; he?: string; tinhhuong?: string } = {}) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    return TestBed.runInInjectionContext(() =>
      injectQuestionSearch(signal(catalog), {
        q: signal(filters.q),
        he: signal(filters.he),
        tinhhuong: signal(filters.tinhhuong),
      }),
    );
  }

  it('không lọc: trả tất cả, bài đã có nội dung lên đầu', () => {
    expect(
      setup()
        .results()
        .map((q) => q.slug),
    ).toEqual(['can-thi', 'chuot-rut']);
  });

  it('tìm không dấu', () => {
    expect(
      setup({ q: 'chuot rut' })
        .results()
        .map((q) => q.slug),
    ).toEqual(['chuot-rut']);
  });

  it('lọc theo hệ cơ quan', () => {
    const slugs = setup({ he: 'mat' })
      .results()
      .map((q) => q.slug);
    expect(slugs).toEqual(['can-thi']);
  });

  it('lọc theo tình huống đời sống', () => {
    const slugs = setup({ tinhhuong: 'van-dong' })
      .results()
      .map((q) => q.slug);
    expect(slugs).toEqual(['chuot-rut']);
  });

  it('đếm câu hỏi theo hệ', () => {
    expect(setup({ he: 'mat' }).countsBySystem().get('co-xuong')).toBe(1);
  });
});
