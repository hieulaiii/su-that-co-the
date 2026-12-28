import {
  StomachCauseId,
  StomachLaterKey,
  StomachNowKey,
  StomachTreatmentId,
  StomachWallConfig,
} from '../../../core/content/content.models';

/** Lựa chọn của người đọc trên hình */
export interface StomachPick {
  readonly fed: boolean;
  readonly causes: ReadonlySet<StomachCauseId>;
  readonly treatment: StomachTreatmentId;
}

export interface StomachState {
  /** Lượng axit tế bào viền đang tiết (0..1) */
  readonly output: number;
  /** Độ chua trong lòng dạ dày (0..1) */
  readonly lumen: number;
  /** Lớp bảo vệ còn lại (0..1) */
  readonly barrier: number;
  readonly ulcer: boolean;
  readonly pain: boolean;
  /** Còn H. pylori ngay lúc này (kháng sinh cần vài ngày mới diệt xong) */
  readonly hp: boolean;
  readonly nsaid: boolean;
  readonly ppi: boolean;
  readonly now: StomachNowKey;
  readonly later: StomachLaterKey;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Quy tắc của hình "thành dạ dày". Số mức axit nằm ở cấu hình (minh hoạ, tương đối); ở đây chỉ có
 * logic: thức ăn và thuốc nhân lên mức axit, nguyên nhân làm mỏng lớp bảo vệ, có tổn thương và lòng
 * dạ dày đủ chua thì xót. Kết luận "lúc này" và "8 tuần sau" là khoá, chữ nằm ở cấu hình.
 */
export function stomachState(cfg: StomachWallConfig, pick: StomachPick): StomachState {
  const base = pick.fed ? cfg.meal.fed : cfg.meal.fasting;
  const t = cfg.treatments.find((x) => x.id === pick.treatment) ?? {
    acid: { output: 1, lumen: 1 },
  };
  const output = clamp01(base.output * t.acid.output);
  const lumen = clamp01(base.lumen * t.acid.lumen);
  const damage = cfg.causes
    .filter((c) => pick.causes.has(c.id))
    .reduce((sum, c) => sum + c.damage, 0);
  const barrier = clamp01(1 - damage);
  const ulcer = pick.causes.size > 0;
  const pain = ulcer && lumen >= cfg.painAbove;
  const hp = pick.causes.has('hp');
  const nsaid = pick.causes.has('nsaid');
  const ppi = pick.treatment === 'ppi' || pick.treatment === 'erad';

  return {
    output,
    lumen,
    barrier,
    ulcer,
    pain,
    hp,
    nsaid,
    ppi,
    now: nowKey(pick, ulcer, ppi),
    later: laterKey(pick, ulcer, hp, nsaid),
  };
}

function nowKey(pick: StomachPick, ulcer: boolean, ppi: boolean): StomachNowKey {
  if (!ulcer) return 'healthy';
  if (ppi) return 'suppressed';
  if (pick.treatment === 'antacid') return 'antacid';
  return pick.fed ? 'buffered' : 'pain';
}

function laterKey(pick: StomachPick, ulcer: boolean, hp: boolean, nsaid: boolean): StomachLaterKey {
  if (!ulcer) return 'healthy';
  switch (pick.treatment) {
    case 'none':
    case 'antacid':
      return 'unhealed';
    case 'ppi':
      return hp ? 'relapse-hp' : 'stop-nsaid';
    case 'erad':
      if (!hp) return 'no-hp';
      return nsaid ? 'cured-stop-nsaid' : 'cured';
  }
}

/** Mức bằng chữ, dễ đọc hơn con số tương đối */
export const acidWord = (v: number) =>
  v >= 0.75 ? 'rất chua' : v >= 0.5 ? 'chua' : v >= 0.25 ? 'hơi chua' : 'dịu';
export const outputWord = (v: number) => (v >= 0.75 ? 'nhiều' : v >= 0.4 ? 'vừa' : 'ít');
export const barrierWord = (v: number) =>
  v >= 1 ? 'nguyên vẹn' : v >= 0.5 ? 'có chỗ hở' : 'hở nhiều';
