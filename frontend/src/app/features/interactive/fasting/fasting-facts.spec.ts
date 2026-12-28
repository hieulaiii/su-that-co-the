import { TestBed } from '@angular/core/testing';
import { FASTING_CONFIG } from '../../../../testing/fasting-config';
import { FastingFacts } from './fasting-facts';

describe('FastingFacts', () => {
  function setup(hour: number) {
    const fixture = TestBed.createComponent(FastingFacts);
    fixture.componentRef.setInput('facts', FASTING_CONFIG.timeline.facts);
    fixture.componentRef.setInput('topics', FASTING_CONFIG.timeline.topics);
    fixture.componentRef.setInput('hour', hour);
    TestBed.tick();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }
  const active = (el: HTMLElement) =>
    [...el.querySelectorAll('.card.active h5')].map((h) => h.textContent);

  it('nhóm thẻ theo chủ đề và bỏ chủ đề không có thẻ', () => {
    const { el } = setup(0);
    expect([...el.querySelectorAll('h4')].map((h) => h.textContent)).toEqual([
      'Chủ đề 1',
      'Chủ đề 2',
    ]);
  });

  it('chỉ thẻ gắn giờ và đúng khoảng mới sáng, câu dẫn đếm số thẻ sáng', () => {
    const { fixture, el } = setup(6);
    expect(active(el)).toEqual([]);
    expect(el.querySelector('.lead')?.textContent).toContain('chưa có thay đổi nào');
    fixture.componentRef.setInput('hour', 30);
    TestBed.tick();
    expect(active(el)).toEqual(['Ý 1', 'Ý 3']);
    expect(el.querySelector('.lead strong')?.textContent).toBe('2');
  });

  it('thẻ áp dụng cả dải là điều chung: không sáng, không bị đếm', () => {
    const { el } = setup(30);
    const general = el.querySelector('.card.general');
    expect(general?.querySelector('h5')?.textContent).toBe('Ý 2');
    expect(general?.classList).not.toContain('active');
  });

  it('ghi khoảng giờ, “điều chung” khi áp dụng cả dải', () => {
    const { el } = setup(0);
    const when = [...el.querySelectorAll('.when')].map((t) => t.textContent?.trim());
    expect(when).toEqual(['12-72 giờ', 'điều chung', '24-48 giờ']);
  });

  it('chỉ có ý chính và bằng chứng, không còn công tắc lật thẻ', () => {
    const { el } = setup(0);
    expect(el.querySelector('.switch')).toBeNull();
    expect(el.querySelector('.card p')?.textContent).toBe('Giải thích 1');
  });

  it('số vạch và nhãn bằng chứng theo độ mạnh', () => {
    const { el } = setup(0);
    const on = (level: string) =>
      el.querySelectorAll(`.card[data-level="${level}"] .meter i.on`).length;
    expect(on('human-trial')).toBe(4);
    expect(on('animal')).toBe(2);
    expect(on('none')).toBe(0);
    expect(el.querySelector('.card[data-level="animal"] .level')?.textContent).toContain(
      'Mới thấy ở động vật',
    );
  });
});
