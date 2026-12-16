import { Component, ElementRef, input, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectCatalog } from '../../core/content/inject-content';
import { injectRecentLessons } from '../../core/progress/inject-recent-lessons';
import { injectQuestionSearch } from './inject-question-search';

/**
 * Trang chủ: hỏi "Vì sao…?" ngay trong tiêu đề; lọc theo hệ cơ quan và tình huống đời sống.
 * Query params (?q, ?he, ?tinhhuong) đi thẳng vào input() nhờ withComponentInputBinding.
 */
@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
  host: { '(document:keydown)': 'focusSearchShortcut($event)' },
})
export default class HomePage {
  readonly q = input<string>();
  readonly he = input<string>();
  readonly tinhhuong = input<string>();

  protected readonly catalog = injectCatalog();
  protected readonly recent = injectRecentLessons();
  protected readonly search = injectQuestionSearch(this.catalog.resource.value, {
    q: this.q,
    he: this.he,
    tinhhuong: this.tinhhuong,
  });

  private readonly searchBox = viewChild<ElementRef<HTMLInputElement>>('searchBox');

  protected onType(event: Event): void {
    this.search.setQuery((event.target as HTMLInputElement).value);
  }

  /** Nhấn "/" ở bất cứ đâu để nhảy vào ô tìm kiếm (trừ khi đang gõ trong ô khác). */
  protected focusSearchShortcut(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    if (event.key !== '/' || target.closest('input, textarea, [contenteditable]')) return;
    event.preventDefault();
    this.searchBox()?.nativeElement.focus();
  }
}
