import {
  BodyState,
  HormoneTrend,
  LabeledItem,
  OrganState,
} from '../../../core/content/content.models';

/** Ba "làn" của một cơ quan: đốt tại chỗ, nhả vào máu cho nơi khác, cất vào kho. */
export type Lane = 'burns' | 'releases' | 'stores';

export interface Chip {
  readonly key: string;
  readonly lane: Lane;
  readonly fuel: string;
  readonly main: boolean;
}

/** Biến trạng thái một cơ quan thành danh sách thẻ nhiên liệu phẳng (dễ vẽ, dễ so sánh). */
export function chipsOf(organId: string, organ: OrganState | undefined): Chip[] {
  if (!organ) return [];
  const chip = (lane: Lane, fuel: string, main: boolean): Chip => ({
    key: `${organId}|${lane}|${fuel}`,
    lane,
    fuel,
    main,
  });
  return [
    ...(organ.burns ?? []).map((u) => chip('burns', u.fuel, u.main)),
    ...(organ.releases ?? []).map((f) => chip('releases', f, true)),
    ...(organ.stores ?? []).map((f) => chip('stores', f, true)),
  ];
}

const signature = (c: Chip) => `${c.key}|${c.main ? 'main' : 'some'}`;

/**
 * Những thẻ MỚI hoặc ĐỔI mức (chính ↔ một phần) so với trạng thái trước.
 * Đây là phần quan trọng nhất với người học: không phải "bây giờ thế nào" mà là "cái gì vừa đổi".
 */
export function changedChips(
  previous: BodyState | undefined,
  next: BodyState,
  organs: readonly LabeledItem[],
): Set<string> {
  if (!previous) return new Set();
  const before = new Set(
    organs.flatMap((o) => chipsOf(o.id, previous.organs[o.id]).map(signature)),
  );
  return new Set(
    organs
      .flatMap((o) => chipsOf(o.id, next.organs[o.id]))
      .filter((c) => !before.has(signature(c)))
      .map((c) => c.key),
  );
}

export function changedHormones(previous: BodyState | undefined, next: BodyState): Set<string> {
  if (!previous) return new Set();
  const ids = new Set([...Object.keys(previous.hormones), ...Object.keys(next.hormones)]);
  return new Set(
    [...ids].filter((id) => (previous.hormones[id] ?? null) !== (next.hormones[id] ?? null)),
  );
}

/**
 * Cơ quan "cung cấp" = không đốt nhiên liệu ở trạng thái nào trong bài (gan, mô mỡ ở bài này).
 * Suy ra từ dữ liệu thay vì viết cứng tên cơ quan, nên bài khác dùng lại được.
 */
export function isSupplier(organId: string, states: readonly BodyState[]): boolean {
  return states.every((s) => !(s.organs[organId]?.burns?.length ?? 0));
}

export const TREND_TEXT: Record<'up' | 'down' | 'none', string> = {
  up: 'tăng',
  down: 'giảm',
  none: 'không phải yếu tố chính',
};

export const trendKey = (trend: HormoneTrend | undefined): 'up' | 'down' | 'none' =>
  trend ?? 'none';
