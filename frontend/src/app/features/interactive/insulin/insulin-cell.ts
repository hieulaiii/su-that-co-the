import { Component, computed, input, signal } from '@angular/core';
import { InsulinProfile } from '../../../core/content/content.models';
import { GLUT4_NEEDED, glut4Picture } from './insulin-model';

// ---------- Tế bào cơ (hình chính), khung 680 × 400 ----------
const MEMBRANE_Y = 118;
const RECEPTORS = [200, 400, 600];
/** Chỗ GLUT4 cắm lên màng (giữa các thụ thể) và chỗ nằm trong kho */
const SLOTS = [250, 300, 350, 450, 500, 550];
const STORE = [
  { x: 356, y: 302 },
  { x: 400, y: 302 },
  { x: 444, y: 302 },
  { x: 356, y: 334 },
  { x: 400, y: 334 },
  { x: 444, y: 334 },
];
const MECH = {
  membraneY: MEMBRANE_Y,
  receptors: RECEPTORS,
  /** chìa: ba cái đầu cắm vào thụ thể, phần dư lơ lửng trong máu */
  keys: [
    ...RECEPTORS.map((x) => ({ x, y: MEMBRANE_Y - 24 })),
    { x: 300, y: 46 },
    { x: 470, y: 58 },
    { x: 560, y: 40 },
  ],
  blood: [
    { x: 236, y: 52 },
    { x: 330, y: 74 },
    { x: 410, y: 40 },
    { x: 520, y: 80 },
    { x: 610, y: 60 },
    { x: 280, y: 90 },
    { x: 640, y: 30 },
  ],
  inside: [
    { x: 236, y: 190 },
    { x: 296, y: 230 },
    { x: 520, y: 200 },
    { x: 580, y: 240 },
    { x: 250, y: 286 },
    { x: 610, y: 186 },
  ],
  /** đường tín hiệu từ thụ thể xuống kho; điểm giữa dùng để đặt giọt mỡ chặn */
  signals: [
    { d: `M 200 ${MEMBRANE_Y + 10} C 210 220, 280 300, 334 312`, block: { x: 238, y: 236 } },
    { d: `M 400 ${MEMBRANE_Y + 10} L 400 284`, block: { x: 400, y: 204 } },
    { d: `M 600 ${MEMBRANE_Y + 10} C 590 220, 520 300, 466 312`, block: { x: 562, y: 236 } },
  ],
  exercise: 'M 600 350 C 560 352, 500 350, 470 330',
} as const;

/**
 * Hình chính của bài: một bữa ăn trong tế bào cơ.
 * Tụy gửi insulin (chìa) → thụ thể nhận → tín hiệu chạy xuống kho → GLUT4 (cửa) được đưa lên màng →
 * đường đi vào. Mỡ tích trong tế bào chặn tín hiệu; co cơ là đường thứ hai đưa GLUT4 lên, không cần insulin.
 * Bên dưới là phép nhân viết bằng ô: insulin × tín hiệu (+ co cơ) = cửa mở.
 */
@Component({
  selector: 'app-insulin-cell',
  templateUrl: './insulin-cell.html',
  styleUrl: './insulin-cell.scss',
})
export class InsulinCell {
  readonly profile = input.required<InsulinProfile>();

  protected readonly MECH = MECH;
  protected readonly needed = GLUT4_NEEDED;
  /** "Đang vận động": co cơ kéo GLUT4 lên bằng đường riêng */
  protected readonly exercising = signal(false);

  protected readonly mech = computed(() => {
    const p = this.profile();
    const pic = glut4Picture(p, this.exercising());
    return {
      ...pic,
      keyList: MECH.keys.slice(0, pic.keys),
      bloodList: MECH.blood.slice(0, pic.sugarInBlood),
      insideList: MECH.inside.slice(0, pic.onMembrane),
      blockList: MECH.signals.slice(0, pic.blocks).map((s) => s.block),
      /** Mỗi GLUT4: nằm trong kho, hoặc dịch lên đúng chỗ trên màng (CSS transition lo phần chuyển động) */
      capsules: STORE.map((home, i) => {
        const up = i < pic.onMembrane;
        return {
          i,
          x: home.x,
          y: home.y,
          via: !up ? 'store' : i < pic.viaInsulin ? 'insulin' : 'exercise',
          shift: up ? `translate(${SLOTS[i] - home.x}px, ${MEMBRANE_Y - home.y}px)` : 'none',
        };
      }),
      signalOpacity: 0.15 + 0.85 * pic.signal,
    };
  });

  /** Phép nhân viết ra bằng ô vuông: insulin × tín hiệu (+ vận động) = cửa mở */
  protected readonly equation = computed(() => {
    const m = this.mech();
    const pips = (n: number, of: number) => Array.from({ length: of }, (_, i) => i < n);
    return {
      keys: pips(m.keys, 6),
      signal: pips(Math.round(m.signal * 4), 4),
      doors: Array.from({ length: GLUT4_NEEDED }, (_, i) =>
        i < m.viaInsulin ? 'insulin' : i < m.onMembrane ? 'exercise' : 'empty',
      ),
      enough: m.onMembrane >= GLUT4_NEEDED - 1,
    };
  });

  protected readonly mechSummary = computed(() => {
    const p = this.profile();
    const m = this.mech();
    const moving = m.viaExercise ? `, thêm ${m.viaExercise} nhờ co cơ` : '';
    return `Tế bào cơ của ${p.label.toLowerCase()}: tụy gửi ${m.keys} insulin, ${m.onMembrane} trên ${GLUT4_NEEDED} cửa GLUT4 lên màng${moving}; ${m.sugarInBlood} chấm đường còn trong máu.`;
  });
}
