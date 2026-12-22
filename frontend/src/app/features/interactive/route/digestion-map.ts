import { RouteMapDefinition } from './route-geometry';

/**
 * Bản đồ tuyến của bữa ăn. Chỉ là DỮ LIỆU: thêm bản đồ khác (ví dụ hệ năng lượng của cơ) = thêm một file
 * như thế này và một dòng trong ROUTE_MAPS, component vẽ không phải sửa.
 *
 *   Miệng ── Dạ dày ── Ruột non ══ Bạch huyết ══ Ống ngực
 *                         │                         ║
 *                   Tĩnh mạch cửa                   ║
 *                         │                         ║
 *                        Gan ───────────────────── Tim
 *                         ┆                         │
 *                         └┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄ Các mô
 */
export const DIGESTION_MAP: RouteMapDefinition = {
  width: 680,
  height: 440,
  summary:
    'Bản đồ hai tuyến: từ ruột non, tuyến máu đi qua tĩnh mạch cửa vào gan rồi về tim; ' +
    'tuyến bạch huyết đi qua ống ngực về thẳng tim, chưa qua gan. Từ tim máu tới các mô.',
  stations: {
    mouth: { x: 70, y: 90, label: 'Miệng', side: 'below' },
    stomach: { x: 190, y: 90, label: 'Dạ dày', side: 'below' },
    intestine: { x: 310, y: 90, label: 'Ruột non', side: 'above', hub: true },
    lymph: { x: 450, y: 90, label: 'Mạch bạch huyết', side: 'below' },
    duct: { x: 590, y: 90, label: 'Ống ngực', side: 'above' },
    portal: { x: 310, y: 200, label: 'Tĩnh mạch cửa', side: 'left' },
    liver: { x: 310, y: 300, label: 'Gan', side: 'left' },
    heart: { x: 590, y: 300, label: 'Tim', side: 'right', hub: true },
    body: { x: 590, y: 390, label: 'Các mô', side: 'below' },
  },
  edges: {
    'mouth>stomach': {
      kind: 'shared',
      points: [
        { x: 70, y: 90 },
        { x: 190, y: 90 },
      ],
    },
    'stomach>intestine': {
      kind: 'shared',
      points: [
        { x: 190, y: 90 },
        { x: 310, y: 90 },
      ],
    },
    'intestine>portal': {
      kind: 'blood',
      points: [
        { x: 310, y: 90 },
        { x: 310, y: 200 },
      ],
    },
    'portal>liver': {
      kind: 'blood',
      points: [
        { x: 310, y: 200 },
        { x: 310, y: 300 },
      ],
    },
    'liver>heart': {
      kind: 'blood',
      points: [
        { x: 310, y: 300 },
        { x: 590, y: 300 },
      ],
    },
    'intestine>lymph': {
      kind: 'lymph',
      points: [
        { x: 310, y: 90 },
        { x: 450, y: 90 },
      ],
    },
    'lymph>duct': {
      kind: 'lymph',
      points: [
        { x: 450, y: 90 },
        { x: 590, y: 90 },
      ],
    },
    'duct>heart': {
      kind: 'lymph',
      points: [
        { x: 590, y: 90 },
        { x: 590, y: 300 },
      ],
    },
    'heart>body': {
      kind: 'shared',
      points: [
        { x: 590, y: 300 },
        { x: 590, y: 390 },
      ],
    },
    'body>liver': {
      kind: 'shared',
      dashed: true,
      points: [
        { x: 590, y: 390 },
        { x: 310, y: 390 },
        { x: 310, y: 300 },
      ],
    },
  },
};

export const ROUTE_MAPS: Readonly<Record<string, RouteMapDefinition>> = {
  'digestion-routes': DIGESTION_MAP,
};
