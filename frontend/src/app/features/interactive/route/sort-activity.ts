import { Component, input } from '@angular/core';
import { SortConfig } from '../../../core/content/content.models';
import { injectSortBoard } from './inject-sort-board';

const DRAG_TYPE = 'text/x-bodyatlas-item';

/**
 * Bài tự kiểm tra dạng phân loại.
 * - Chuột: kéo thẻ thả vào ngăn (HTML5 drag and drop).
 * - Cảm ứng / bàn phím: chạm (Enter) chọn thẻ, rồi chạm nút "Đặt vào đây" của ngăn.
 *   HTML5 drag and drop không chạy trên màn hình cảm ứng, nên cách thứ hai là bắt buộc, không phải phụ.
 */
@Component({
  selector: 'app-sort-activity',
  templateUrl: './sort-activity.html',
  styleUrl: './sort-activity.scss',
  host: { class: 'sort' },
})
export class SortActivity {
  readonly config = input.required<SortConfig>();

  protected readonly board = injectSortBoard(this.config);

  protected onDragStart(event: DragEvent, itemId: string): void {
    event.dataTransfer?.setData(DRAG_TYPE, itemId);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  protected onDragOver(event: DragEvent): void {
    if (event.dataTransfer?.types.includes(DRAG_TYPE)) event.preventDefault(); // cho phép thả
  }

  protected onDrop(event: DragEvent, binId: string): void {
    const itemId = event.dataTransfer?.getData(DRAG_TYPE);
    if (!itemId) return;
    event.preventDefault();
    this.board.place(binId, itemId);
  }
}
