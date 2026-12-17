import { Component, computed, input } from '@angular/core';
import { Scope } from '../../../shared/expression/expression';

// ----- Hệ toạ độ của hình (px). Chiều ngang theo tỉ lệ mm; chiều dọc phóng đại cho dễ nhìn. -----
const W = 720;
const H = 330;
const CY = 158;
const PX_PER_MM = 16;
const CORNEA_X = 210;
const GLASSES_X = 96; // vị trí kính trên hình (không theo tỉ lệ 12 mm để có chỗ vẽ)
const RAY_HEIGHTS_MM = [-2.6, -1.3, 0, 1.3, 2.6];
const PX_PER_MM_VERTICAL = 20;
const DIVERGENCE_EXAGGERATION = 6; // độ loe của tia sau kính rất nhỏ ngoài đời → phóng đại để thấy được
const SCLERA_RY = 118;
const RETINA_ARC_DEG = 58;

interface RayPath {
  readonly d: string;
  readonly ghost: string | null;
  readonly endY: number;
}

const fmt = (value: number, digits = 1) =>
  new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);

/**
 * Sơ đồ mắt cắt ngang: tia sáng từ vật ở xa → (kính) → giác mạc → điểm hội tụ → võng mạc.
 * Chỉ vẽ, không tính quang học: mọi số liệu lấy từ scope (do eye-optics.ts tính).
 */
@Component({
  selector: 'app-eye-optics-diagram',
  templateUrl: './eye-optics-diagram.html',
  styleUrl: './eye-optics-diagram.scss',
})
export class EyeOpticsDiagram {
  readonly scope = input.required<Scope>();

  protected readonly W = W;
  protected readonly H = H;
  protected readonly CY = CY;
  protected readonly CORNEA_X = CORNEA_X;
  protected readonly GLASSES_X = GLASSES_X;

  protected readonly axial = computed(() => this.scope()['axialLength'] ?? 24);
  protected readonly glasses = computed(() => Boolean(this.scope()['glasses']));
  protected readonly lensPower = computed(() => this.scope()['lensPower'] ?? 0);
  protected readonly focusShift = computed(() => this.scope()['focusShift'] ?? 0);

  protected readonly retinaX = computed(() => CORNEA_X + this.axial() * PX_PER_MM);

  protected readonly sclera = computed(() => {
    const rx = (this.axial() * PX_PER_MM) / 2 - 2;
    return { cx: this.retinaX() - rx, rx, ry: SCLERA_RY };
  });

  /** Cung võng mạc: phần sau của nhãn cầu. */
  protected readonly retinaArc = computed(() => {
    const { cx, rx, ry } = this.sclera();
    const a = (RETINA_ARC_DEG * Math.PI) / 180;
    const x = cx + rx * Math.cos(a);
    return `M ${x} ${CY - ry * Math.sin(a)} A ${rx} ${ry} 0 0 1 ${x} ${CY + ry * Math.sin(a)}`;
  });

  protected readonly focusX = computed(() => {
    const f = this.scope()['focusFromCornea'];
    return f === undefined || !Number.isFinite(f)
      ? Number.POSITIVE_INFINITY
      : CORNEA_X + f * PX_PER_MM;
  });

  /** Vị trí x của võng mạc (cung ellipse) tại độ cao y. */
  private retinaXAt(y: number): number {
    const { cx, rx, ry } = this.sclera();
    const t = Math.min(1, Math.abs(y - CY) / ry);
    return cx + rx * Math.sqrt(1 - t * t);
  }

  protected readonly rays = computed<RayPath[]>(() => {
    const factor = this.scope()['corneaHeightFactor'] ?? 1;
    const shownFactor = 1 + (factor - 1) * DIVERGENCE_EXAGGERATION;
    const fx = this.focusX();
    const glasses = this.glasses();

    return RAY_HEIGHTS_MM.map((h) => {
      const yIn = CY - h * PX_PER_MM_VERTICAL;
      const yCornea = CY - h * PX_PER_MM_VERTICAL * shownFactor;

      // Trong mắt: đường thẳng từ (giác mạc, yCornea) hướng về điểm hội tụ trên trục.
      const yAt = (x: number) =>
        Number.isFinite(fx)
          ? yCornea + (CY - yCornea) * ((x - CORNEA_X) / (fx - CORNEA_X))
          : yCornea;

      // Tìm giao với cung võng mạc bằng vài vòng lặp điểm bất động (đủ chính xác để vẽ).
      let endX = this.retinaX();
      for (let i = 0; i < 4; i++) endX = this.retinaXAt(yAt(endX));
      const endY = yAt(endX);

      const before = glasses
        ? `M 0 ${yIn} L ${GLASSES_X} ${yIn} L ${CORNEA_X} ${yCornea}`
        : `M 0 ${yIn} L ${CORNEA_X} ${yIn}`;
      const d = `${before} L ${endX} ${endY}`;

      // Hội tụ sau võng mạc: vẽ nét đứt cho thấy "lẽ ra" tia sẽ gặp nhau ở đâu.
      const ghostEndX = Math.min(fx, W - 6);
      const ghost = fx > endX + 2 ? `M ${endX} ${endY} L ${ghostEndX} ${yAt(ghostEndX)}` : null;

      return { d, ghost, endY };
    });
  });

  /** Độ rộng vệt sáng trên võng mạc (px) — 0 nghĩa là hội tụ thành một điểm. */
  protected readonly blurSpread = computed(() => {
    const ys = this.rays().map((r) => r.endY);
    return Math.max(...ys) - Math.min(...ys);
  });

  protected readonly sharp = computed(() => Math.abs(this.focusShift()) <= 0.08);

  protected readonly focusVisible = computed(() => this.focusX() < W - 4);

  /** Kính: cầu lõm mỏng ở giữa, dày ở rìa; cầu lồi ngược lại. Độ dày theo độ kính. */
  protected readonly lensShape = computed(() => {
    const power = this.lensPower();
    const half = 74;
    const top = CY - half;
    const bottom = CY + half;
    const x = GLASSES_X;
    const bulge = 5 + Math.abs(power) * 2.2;
    if (power < 0) {
      const edge = bulge;
      return `M ${x - edge} ${top} Q ${x - 2} ${CY} ${x - edge} ${bottom} L ${x + edge} ${bottom} Q ${x + 2} ${CY} ${x + edge} ${top} Z`;
    }
    return `M ${x} ${top} Q ${x - bulge * 2} ${CY} ${x} ${bottom} Q ${x + bulge * 2} ${CY} ${x} ${top} Z`;
  });

  protected readonly lensLabel = computed(() => {
    const p = this.lensPower();
    const kind = p < 0 ? 'Kính cầu lõm' : p > 0 ? 'Kính cầu lồi' : 'Kính 0 độ';
    return `${kind} ${p > 0 ? '+' : ''}${fmt(p, 2)} D`;
  });

  protected readonly axialLabel = computed(() => `${fmt(this.axial())} mm`);

  /** Độ nhoè của ảnh xem trước, tỉ lệ với vệt sáng trên võng mạc. */
  protected readonly previewBlur = computed(() => Math.min(7, this.blurSpread() / 9));

  protected readonly summary = computed(() => {
    const shift = this.focusShift();
    const where = this.sharp()
      ? 'đúng trên võng mạc'
      : shift < 0
        ? `trước võng mạc ${fmt(Math.abs(shift), 2)} mm`
        : `sau võng mạc ${fmt(Math.abs(shift), 2)} mm`;
    const lens = this.glasses() ? `, đeo ${this.lensLabel()}` : ', không đeo kính';
    return `Mắt cắt ngang, trục nhãn cầu ${this.axialLabel()}${lens}. Ánh sáng hội tụ ${where}.`;
  });
}
