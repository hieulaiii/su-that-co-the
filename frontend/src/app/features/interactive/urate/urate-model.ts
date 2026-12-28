import {
  CrystalState,
  FlareState,
  UrateBalanceConfig,
  UrateTreatment,
  UrateZone,
} from '../../../core/content/content.models';

export interface UratePick {
  readonly kidney: 'normal' | 'weak';
  readonly foods: ReadonlySet<string>;
  readonly treatment: UrateTreatment['id'];
  readonly flare: boolean;
  readonly antiInflammatory: boolean;
}

export interface UrateState {
  /** Mức urate trên thang của cấu hình (mg/dL, minh hoạ) */
  readonly level: number;
  /** Các dòng chảy dùng để vẽ (đã tính thuốc) */
  readonly inflow: { readonly endogenous: number; readonly diet: number };
  readonly outflow: { readonly kidney: number; readonly gut: number };
  readonly zone: UrateZone;
  readonly crystals: CrystalState;
  readonly flare: FlareState;
  /** Ghi chú của các món đang chọn (ví dụ “đạm thực vật không làm tăng urate”) */
  readonly notes: readonly string[];
}

/**
 * Cân bằng urate như một bể nước: nguồn vào là urate cơ thể tự sinh (tế bào tái tạo) và từ thức ăn,
 * đường ra là thận và ruột. Ở trạng thái ổn định, mức trong bể tỉ lệ với nguồn vào chia cho khả năng
 * thải. Thuốc allopurinol giảm phần cơ thể sinh ra; "chỉnh tới mục tiêu" mô phỏng chiến lược điều trị
 * theo đích: tăng liều theo xét nghiệm cho tới khi dưới mục tiêu. Tinh thể: trên ngưỡng bão hoà thì
 * tích thêm, giữa hai mốc thì đứng yên, dưới mục tiêu thì tan. Viêm (cơn gout) là trục riêng: thuốc
 * chống viêm dập cơn nhưng không đổi mức urate.
 */
export function urateState(cfg: UrateBalanceConfig, pick: UratePick): UrateState {
  const { flows, scale } = cfg;
  const kidneyFactor = cfg.kidneys.find((k) => k.id === pick.kidney)?.factor ?? 1;
  const chosen = cfg.foods.filter((f) => pick.foods.has(f.id));
  const diet = Math.max(0, flows.diet + chosen.reduce((sum, f) => sum + f.production, 0));
  const kidney = flows.kidney * kidneyFactor;

  const baseIn = flows.endogenous + flows.diet;
  const baseOut = flows.kidney + flows.gut;
  const untreated =
    (scale.base * ((flows.endogenous + diet) / baseIn)) / ((kidney + flows.gut) / baseOut);

  const treatment = cfg.treatments.find((t) => t.id === pick.treatment);
  let level = untreated;
  if (treatment?.toTarget) {
    level = Math.min(untreated, scale.targetReach);
  } else if (treatment) {
    level = untreated * treatment.productionFactor;
  }
  // Thuốc giảm phần cơ thể tự sinh: quy đổi về hệ số trên dòng vào nội sinh để vẽ ống to nhỏ
  const totalIn = flows.endogenous + diet;
  const endoFactor = Math.max(0, (totalIn * (level / untreated) - diet) / flows.endogenous);

  return {
    level,
    inflow: { endogenous: flows.endogenous * endoFactor, diet },
    outflow: { kidney, gut: flows.gut },
    zone: zoneOf(level, scale.saturation, scale.target),
    crystals: crystalsOf(level, scale.saturation, scale.target),
    flare: !pick.flare ? 'none' : pick.antiInflammatory ? 'calmed' : 'burning',
    notes: chosen.flatMap((f) => (f.note ? [f.note] : [])),
  };
}

function zoneOf(level: number, saturation: number, target: number): UrateZone {
  if (level >= saturation) return 'above';
  return level >= target ? 'between' : 'below';
}

function crystalsOf(level: number, saturation: number, target: number): CrystalState {
  if (level >= saturation) return 'growing';
  return level >= target ? 'stable' : 'dissolving';
}
