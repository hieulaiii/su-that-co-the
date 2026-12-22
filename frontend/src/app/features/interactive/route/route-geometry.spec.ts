import { DIGESTION_MAP } from './digestion-map';
import {
  edgeBetween,
  labelPosition,
  pointAlong,
  polylineLength,
  traveledEdges,
} from './route-geometry';

describe('route-geometry', () => {
  const L = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 100, y: 50 },
  ];

  it('chiều dài đường gấp khúc = tổng các đoạn', () => {
    expect(polylineLength(L)).toBe(150);
  });

  it('pointAlong chia theo CHIỀU DÀI, không theo số đoạn', () => {
    expect(pointAlong(L, 0)).toEqual({ x: 0, y: 0 });
    expect(pointAlong(L, 0.5)).toEqual({ x: 75, y: 0 }); // 75/150, vẫn trên đoạn ngang dài
    expect(pointAlong(L, 1)).toEqual({ x: 100, y: 50 });
    expect(pointAlong(L, 2)).toEqual({ x: 100, y: 50 }); // kẹp trong [0, 1]
  });

  it('đoạn ngược chiều được đảo lại thay vì nối thẳng', () => {
    const back = edgeBetween(DIGESTION_MAP, 'liver', 'portal');
    expect(back.points[0]).toEqual({ x: 310, y: 300 });
    expect(back.points[1]).toEqual({ x: 310, y: 200 });
  });

  it('thiếu đoạn trên bản đồ → nối thẳng hai trạm, không ném lỗi', () => {
    const edge = edgeBetween(DIGESTION_MAP, 'mouth', 'heart');
    expect(edge.points).toHaveLength(2);
  });

  it('traveledEdges: chặng 0 chưa đi đoạn nào; đoạn tàn dư giữ nét đứt', () => {
    const fat = ['mouth', 'stomach', 'intestine', 'lymph', 'duct', 'heart', 'body', 'liver'];
    expect(traveledEdges(DIGESTION_MAP, fat, 0)).toEqual([]);
    const all = traveledEdges(DIGESTION_MAP, fat, 7);
    expect(all).toHaveLength(7);
    expect(all.at(-1)?.dashed).toBe(true);
    expect(all.some((e) => e.path.includes('M 310 90 L 310 200'))).toBe(false); // không đi qua tĩnh mạch cửa
  });

  it('mọi trạm của bản đồ tiêu hoá nằm trong khung và có nhãn', () => {
    for (const station of Object.values(DIGESTION_MAP.stations)) {
      expect(station.x).toBeGreaterThan(0);
      expect(station.x).toBeLessThan(DIGESTION_MAP.width);
      expect(station.label.length).toBeGreaterThan(0);
      const label = labelPosition(station);
      expect(label.y).toBeLessThan(DIGESTION_MAP.height);
    }
  });
});
