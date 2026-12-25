import { Component, computed, input } from '@angular/core';
import { EvidenceLevel, FastingFact, LabeledItem } from '../../../core/content/content.models';

const LEVEL: Record<EvidenceLevel, { label: string; rank: number }> = {
  'human-trial': { label: 'Thử nghiệm trên người', rank: 4 },
  'human-observational': { label: 'Quan sát trên người', rank: 3 },
  animal: { label: 'Mới thấy ở động vật', rank: 2 },
  cell: { label: 'Mới thấy ở tế bào', rank: 1 },
  none: { label: 'Chưa có bằng chứng', rank: 0 },
};

/** Thẻ áp dụng cả dải giờ là điều chung (tuổi thọ, giảm mỡ lâu dài): không sáng, không mờ, không đếm */
const isGeneral = (f: FastingFact) => f.from === 0 && f.to >= 72;

/**
 * Các điều đã biết về cơ thể khi nhịn, chia theo chủ đề. Mỗi thẻ: ý chính, giải thích ngắn,
 * và độ mạnh bằng chứng (4 vạch: thử nghiệm trên người → 0 vạch: chưa có bằng chứng).
 * Thẻ gắn với giờ: sáng khi con trượt nằm trong khoảng, mờ khi ngoài khoảng. Thẻ điều chung luôn hiện rõ.
 */
@Component({
  selector: 'app-fasting-facts',
  templateUrl: './fasting-facts.html',
  styleUrl: './fasting-facts.scss',
})
export class FastingFacts {
  readonly facts = input.required<readonly FastingFact[]>();
  readonly topics = input.required<readonly LabeledItem[]>();
  readonly hour = input(0);

  protected readonly groups = computed(() =>
    this.topics()
      .map((t) => ({
        ...t,
        facts: this.facts()
          .filter((f) => f.topic === t.id)
          .map((f) => ({
            ...f,
            general: isGeneral(f),
            active: !isGeneral(f) && this.hour() >= f.from && this.hour() <= f.to,
            rank: LEVEL[f.level].rank,
            levelLabel: LEVEL[f.level].label,
            when: isGeneral(f) ? 'điều chung' : `${f.from}-${f.to} giờ`,
          })),
      }))
      .filter((g) => g.facts.length),
  );

  protected readonly activeCount = computed(
    () => this.groups().flatMap((g) => g.facts.filter((f) => f.active)).length,
  );
}
