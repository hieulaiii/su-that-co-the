import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SortConfig } from '../../../core/content/content.models';
import { injectSortBoard } from './inject-sort-board';

const CONFIG: SortConfig = {
  prompt: 'Đường nào?',
  bins: [
    { id: 'blood', label: 'Máu' },
    { id: 'lymph', label: 'Bạch huyết' },
  ],
  items: [
    { id: 'glucose', label: 'Glucose', bin: 'blood', why: '' },
    { id: 'fat', label: 'Chất béo', bin: 'lymph', why: '' },
  ],
};

describe('injectSortBoard', () => {
  const setup = () => {
    const config = signal(CONFIG);
    return { config, board: TestBed.runInInjectionContext(() => injectSortBoard(config)) };
  };

  it('chạm chọn rồi chạm ngăn: thẻ rời khay và vào ngăn', () => {
    const { board } = setup();
    board.select('glucose');
    board.place('blood');

    expect(board.selected()).toBeNull();
    expect(board.pool().map((i) => i.id)).toEqual(['fat']);
    expect(board.itemsIn('blood').map((i) => i.id)).toEqual(['glucose']);
  });

  it('kéo thả dùng chung place(), không cần chọn trước', () => {
    const { board } = setup();
    board.place('lymph', 'fat');
    expect(board.itemsIn('lymph').map((i) => i.id)).toEqual(['fat']);
  });

  it('chưa đặt hết thì chưa chấm; chấm xong thì khoá thao tác', () => {
    const { board } = setup();
    board.place('lymph', 'glucose'); // sai
    board.check();
    expect(board.checked()).toBe(false);

    board.place('lymph', 'fat');
    board.check();
    expect(board.checked()).toBe(true);
    expect(board.score()).toBe(1);

    board.unplace('glucose'); // đã chấm: không đổi được
    expect(board.itemsIn('lymph')).toHaveLength(2);
  });

  it('làm lại xoá hết; đổi bài cũng xoá hết', () => {
    const { config, board } = setup();
    board.place('blood', 'glucose');
    board.reset();
    expect(board.pool()).toHaveLength(2);

    board.place('blood', 'glucose');
    config.set({ ...CONFIG, prompt: 'Bài khác' });
    expect(board.pool()).toHaveLength(2);
  });

  it('bỏ qua ngăn không tồn tại', () => {
    const { board } = setup();
    board.place('khong-co', 'glucose');
    expect(board.pool()).toHaveLength(2);
  });
});
