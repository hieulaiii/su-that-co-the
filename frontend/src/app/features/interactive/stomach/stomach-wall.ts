import { Component, computed, input, signal } from '@angular/core';
import {
  StomachCauseId,
  StomachTreatmentId,
  StomachWallConfig,
} from '../../../core/content/content.models';
import { acidWord, barrierWord, outputWord, stomachState } from './stomach-model';

/** Khung SVG và các mốc dọc (lòng dạ dày ở trên, thành dạ dày ở dưới) */
const W = 680;
const H = 330;
const EPI_TOP = 196;
const EPI_H = 32;
const CELL = 34;
const PIT_X = 548;
const MAX_DROPS = 30;

/** Vị trí giọt axit cố định (giả ngẫu nhiên có hạt) để hình không nhảy lung tung khi đổi lựa chọn */
const DROPS = Array.from({ length: MAX_DROPS }, (_, i) => {
  const r = (n: number) => (((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1;
  return { i, x: 24 + r(1) * (W - 48), y: 44 + r(2) * 92 };
});
const FOOD = [
  { x: 90, y: 70, w: 46, h: 26 },
  { x: 210, y: 104, w: 38, h: 22 },
  { x: 300, y: 56, w: 52, h: 28 },
  { x: 430, y: 96, w: 44, h: 24 },
  { x: 560, y: 62, w: 40, h: 22 },
];
const ANTACID = Array.from({ length: 12 }, (_, i) => ({
  i,
  x: 60 + i * 50,
  y: 120 - (i % 3) * 22,
}));
// Tránh vùng chữ “Lớp nhày” bên trái và khe tuyến bên phải
const HP_RODS = [310, 395, 465, 630].map((x, i) => ({ i, x, rot: i % 2 ? 24 : -18 }));

/**
 * Mặt cắt thành dạ dày: lòng dạ dày có axit (giọt cam), lớp nhày, lớp tế bào phủ, và tế bào viền bơm
 * axit qua khe tuyến. Người đọc chọn bụng đói hay vừa ăn, nguyên nhân tổn thương, và thuốc; hình,
 * ba thanh mức và hai kết luận (lúc này, 8 tuần sau) đổi theo. Quy tắc ở stomach-model.ts.
 */
@Component({
  selector: 'app-stomach-wall',
  templateUrl: './stomach-wall.html',
  styleUrl: './stomach-wall.scss',
})
export class StomachWall {
  readonly config = input.required<StomachWallConfig>();

  protected readonly fed = signal(false);
  protected readonly causes = signal<ReadonlySet<StomachCauseId>>(new Set());
  protected readonly treatment = signal<StomachTreatmentId>('none');

  protected readonly G = { W, H, EPI_TOP, EPI_H, PIT_X };
  protected readonly food = FOOD;
  protected readonly antacid = ANTACID;
  protected readonly rods = HP_RODS;

  protected readonly state = computed(() =>
    stomachState(this.config(), {
      fed: this.fed(),
      causes: this.causes(),
      treatment: this.treatment(),
    }),
  );

  protected readonly drops = computed(() =>
    DROPS.slice(0, Math.round(this.state().lumen * MAX_DROPS)),
  );

  /** Lớp nhày dày theo phần bảo vệ còn lại; luôn còn một lớp mỏng để thấy vị trí */
  protected readonly mucus = computed(() => {
    const h = 8 + 34 * this.state().barrier;
    return { y: EPI_TOP - h, h };
  });

  /** Tế bào phủ; khi có tổn thương thì hai tế bào giữa bị khuyết thành ổ loét */
  protected readonly cells = computed(() => {
    const out: { i: number; x: number }[] = [];
    for (let i = 0; i * CELL < W; i++) {
      const x = i * CELL;
      const inPit = x + CELL > PIT_X - 10 && x < PIT_X + 10;
      const inUlcer = this.state().ulcer && (i === 9 || i === 10);
      if (!inPit && !inUlcer) out.push({ i, x });
    }
    return out;
  });

  /** Mũi tên axit từ bơm lên lòng dạ dày: càng tiết nhiều càng to */
  protected readonly arrowWidth = computed(() => 2 + 12 * this.state().output);

  protected readonly meters = computed(() => {
    const s = this.state();
    return [
      { id: 'output', label: 'Axit tiết ra', value: s.output, word: outputWord(s.output) },
      { id: 'lumen', label: 'Độ chua trong lòng dạ dày', value: s.lumen, word: acidWord(s.lumen) },
      { id: 'barrier', label: 'Lớp bảo vệ', value: s.barrier, word: barrierWord(s.barrier) },
    ];
  });

  protected readonly selectedHow = computed(
    () => this.config().treatments.find((t) => t.id === this.treatment())?.how ?? '',
  );
  protected readonly now = computed(() => this.config().now[this.state().now]);
  protected readonly later = computed(() => this.config().later[this.state().later]);

  protected readonly summary = computed(() => {
    const s = this.state();
    return (
      `Mặt cắt thành dạ dày. ${this.fed() ? 'Vừa ăn' : 'Bụng đói'}. ` +
      `Axit tiết ra ${outputWord(s.output)}, lòng dạ dày ${acidWord(s.lumen)}, ` +
      `lớp bảo vệ ${barrierWord(s.barrier)}${s.ulcer ? ', có ổ loét' : ''}` +
      `${s.pain ? ', đang xót' : ''}.`
    );
  });

  protected toggleCause(id: StomachCauseId): void {
    this.causes.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
}
