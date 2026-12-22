/**
 * Hình học của "bản đồ tuyến" (kiểu bản đồ tàu điện): trạm, đoạn nối, và phép tính vị trí trên đường gấp khúc.
 * Toàn hàm thuần, không phụ thuộc Angular, để unit test trực tiếp.
 */

export interface Point {
  readonly x: number;
  readonly y: number;
}

export type LabelSide = 'above' | 'below' | 'left' | 'right';

export interface Station extends Point {
  readonly label: string;
  readonly side: LabelSide;
  /** Trạm "đổi tuyến" (nơi tuyến tách hoặc nhập), vẽ hình viên thuốc thay vì chấm tròn */
  readonly hub?: boolean;
}

/** Loại đoạn nối trên bản đồ nền: đoạn chung, hay thuộc riêng tuyến máu / bạch huyết. */
export type EdgeKind = 'shared' | 'blood' | 'lymph';

export interface Edge {
  readonly points: readonly Point[];
  readonly kind: EdgeKind;
  /** Nét đứt: đoạn phụ (ví dụ tàn dư chylomicron quay về gan) */
  readonly dashed?: boolean;
}

export interface RouteMapDefinition {
  readonly width: number;
  readonly height: number;
  readonly stations: Readonly<Record<string, Station>>;
  /** Khoá dạng "from>to" */
  readonly edges: Readonly<Record<string, Edge>>;
  /** Mô tả ngắn cho trình đọc màn hình */
  readonly summary: string;
}

const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

export function polylineLength(points: readonly Point[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += distance(points[i - 1], points[i]);
  return total;
}

/**
 * Điểm nằm ở tỉ lệ `t` (0 → 1) dọc theo đường gấp khúc, tính theo CHIỀU DÀI chứ không theo số đoạn:
 * nhờ vậy chấm sáng chạy đều tốc độ kể cả khi đường có một đoạn dài và một đoạn ngắn.
 */
export function pointAlong(points: readonly Point[], t: number): Point {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1 || t <= 0) return points[0];
  if (t >= 1) return points[points.length - 1];
  let remaining = polylineLength(points) * t;
  for (let i = 1; i < points.length; i++) {
    const segment = distance(points[i - 1], points[i]);
    if (remaining <= segment) {
      const k = segment === 0 ? 0 : remaining / segment;
      return {
        x: points[i - 1].x + (points[i].x - points[i - 1].x) * k,
        y: points[i - 1].y + (points[i].y - points[i - 1].y) * k,
      };
    }
    remaining -= segment;
  }
  return points[points.length - 1];
}

export function toPath(points: readonly Point[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
}

/**
 * Đường đi giữa hai trạm: tra đoạn "a>b"; không có thì dùng đoạn "b>a" đảo chiều;
 * không có nốt thì nối thẳng (bản đồ thiếu đoạn vẫn không vỡ, chỉ xấu hơn).
 */
export function edgeBetween(map: RouteMapDefinition, from: string, to: string): Edge {
  const direct = map.edges[`${from}>${to}`];
  if (direct) return direct;
  const reverse = map.edges[`${to}>${from}`];
  if (reverse) return { ...reverse, points: [...reverse.points].reverse() };
  const a = map.stations[from];
  const b = map.stations[to];
  return { kind: 'shared', points: a && b ? [a, b] : [] };
}

export interface TraveledEdge {
  readonly key: string;
  readonly path: string;
  readonly dashed: boolean;
}

/** Các đoạn chất đã đi qua tính tới chặng `step` (chặng 0 = trạm đầu tiên, chưa đi đoạn nào). */
export function traveledEdges(
  map: RouteMapDefinition,
  nodes: readonly string[],
  step: number,
): TraveledEdge[] {
  const result: TraveledEdge[] = [];
  for (let i = 1; i <= Math.min(step, nodes.length - 1); i++) {
    const edge = edgeBetween(map, nodes[i - 1], nodes[i]);
    result.push({
      key: `${i}:${nodes[i - 1]}>${nodes[i]}`,
      path: toPath(edge.points),
      dashed: !!edge.dashed,
    });
  }
  return result;
}

/** Vị trí nhãn so với trạm. */
export function labelPosition(station: Station): {
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
} {
  switch (station.side) {
    case 'above':
      return { x: station.x, y: station.y - 18, anchor: 'middle' };
    case 'below':
      return { x: station.x, y: station.y + 28, anchor: 'middle' };
    case 'left':
      return { x: station.x - 18, y: station.y + 5, anchor: 'end' };
    case 'right':
      return { x: station.x + 18, y: station.y + 5, anchor: 'start' };
  }
}
