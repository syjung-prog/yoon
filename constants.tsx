
import { TKIStyle, TKIModeInfo, QuizQuestion } from './types';

export interface TKILevelDetail {
  label: string;
  percentile: string;
  color: string;
  border: string;
  rank: number; // 높음: 3, 보통: 2, 낮음: 1
}

export const getTKILevel = (style: TKIStyle, score: number): TKILevelDetail => {
  switch (style) {
    case TKIStyle.COMPETING:
      if (score >= 8) return { label: "높음", percentile: "상위 25%", color: "text-rose-600 bg-rose-50", border: "border-rose-100", rank: 3 };
      if (score >= 4) return { label: "보통", percentile: "중위 50%", color: "text-indigo-600 bg-indigo-50", border: "border-indigo-100", rank: 2 };
      return { label: "낮음", percentile: "하위 25%", color: "text-blue-600 bg-blue-50", border: "border-blue-100", rank: 1 };
    case TKIStyle.COLLABORATING:
      if (score >= 9) return { label: "높음", percentile: "상위 25%", color: "text-rose-600 bg-rose-50", border: "border-rose-100", rank: 3 };
      if (score >= 6) return { label: "보통", percentile: "중위 50%", color: "text-indigo-600 bg-indigo-50", border: "border-indigo-100", rank: 2 };
      return { label: "낮음", percentile: "하위 25%", color: "text-blue-600 bg-blue-50", border: "border-blue-100", rank: 1 };
    case TKIStyle.COMPROMISING:
      if (score >= 9) return { label: "높음", percentile: "상위 25%", color: "text-rose-600 bg-rose-50", border: "border-rose-100", rank: 3 };
      if (score >= 5) return { label: "보통", percentile: "중위 50%", color: "text-indigo-600 bg-indigo-50", border: "border-indigo-100", rank: 2 };
      return { label: "낮음", percentile: "하위 25%", color: "text-blue-600 bg-blue-50", border: "border-blue-100", rank: 1 };
    case TKIStyle.AVOIDING:
      if (score >= 8) return { label: "높음", percentile: "상위 25%", color: "text-rose-600 bg-rose-50", border: "border-rose-100", rank: 3 };
      if (score >= 5) return { label: "보통", percentile: "중위 50%", color: "text-indigo-600 bg-indigo-50", border: "border-indigo-100", rank: 2 };
      return { label: "낮음", percentile: "하위 25%", color: "text-blue-600 bg-blue-50", border: "border-blue-100", rank: 1 };
    case TKIStyle.ACCOMMODATING:
      if (score >= 7) return { label: "높음", percentile: "상위 25%", color: "text-rose-600 bg-rose-50", border: "border-rose-100", rank: 3 };
      if (score >= 4) return { label: "보통", percentile: "중위 50%", color: "text-indigo-600 bg-indigo-50", border: "border-indigo-100", rank: 2 };
      return { label: "낮음", percentile: "하위 25%", color: "text-blue-600 bg-blue-50", border: "border-blue-100", rank: 1 };
    default:
      return { label: "-", percentile: "-", color: "", border: "", rank: 0 };
  }
};

export const TKI_STYLES_INFO: Record<TKIStyle, TKIModeInfo> = {
  [TKIStyle.COMPETING]: {
    id: TKIStyle.COMPETING,
    name: "경쟁 스타일 (Competing)",
    description: "목표 달성에 매우 단호하며 자신의 권한이나 입장을 활용하여 상황을 돌파하는 스타일입니다.",
    leadershipAdvice: [
      "긴급한 위기 상황에서 팀의 방향성을 잃지 않도록 빠른 결단을 내릴 때 매우 효과적입니다.",
      "조직의 핵심 원칙이나 윤리적 이슈 등 양보할 수 없는 기준을 수호해야 할 때 강력한 힘을 발휘합니다.",
      "비인기 있는 조치를 단행해야 할 때 주도적으로 책임을 지고 추진하는 동력이 됩니다."
    ],
    warnings: [
      "상대방이 자신의 의견이 묵살된다고 느껴 심리적 안전감이 낮아지고 침묵하게 될 위험이 큽니다.",
      "누군가의 지시 없이는 아무것도 결정하지 못하는 수동적인 분위기가 형성될 수 있습니다.",
      "상대방의 명확한 경고 신호를 '반대'로만 치부하여 현장의 중요한 정보를 놓칠 수 있습니다."
    ]
  },
  [TKIStyle.COLLABORATING]: {
    id: TKIStyle.COLLABORATING,
    name: "협력 스타일 (Collaborating)",
    description: "서로 다른 관점을 통합하여 윈-윈(Win-Win)의 해결책을 찾는 스타일입니다.",
    leadershipAdvice: [
      "동료들의 다양한 전문성을 결합하여 기존에 없던 혁신적인 대안을 도출해야 하는 프로젝트에 최적입니다.",
      "갈등을 배움의 기회로 전환하여 조직 내 신뢰와 결속력을 강화하는 데 탁월한 효과가 있습니다.",
      "복합적인 이해관계가 얽힌 상황에서 모두의 진심 어린 헌신(Commitment)을 이끌어낼 수 있습니다."
    ],
    warnings: [
      "모든 이슈에 협력하려 할 경우 의사결정 시간이 너무 오래 걸려 실행 효율성이 크게 떨어집니다.",
      "사소한 갈등에도 과도한 에너지를 쏟아 본인의 시간 관리에 실패하고 번아웃될 수 있습니다.",
      "빠른 결단이 필요한 위기 시점에도 합의만 기다리다 골든타임을 놓칠 위험이 있습니다."
    ]
  },
  [TKIStyle.COMPROMISING]: {
    id: TKIStyle.COMPROMISING,
    name: "타협 스타일 (Compromising)",
    description: "실질적인 중간 지점을 찾아 갈등을 빠르게 해소하고 실행에 집중하는 스타일입니다.",
    leadershipAdvice: [
      "시간이 부족한 상황에서 서로가 수용 가능한 최선의 '차선책'을 찾아 프로젝트를 진전시킵니다.",
      "상충되는 목표들 사이에서 실리적인 균형을 잡아 동료 간의 소모적인 마찰을 즉각 완화합니다.",
      "복잡한 문제의 근본 해결 전에 임시 방편(Workaround)이 필요할 때 유연하게 대응합니다."
    ],
    warnings: [
      "표면적인 합의에만 치중하여 문제의 근본 원인이 잠복했다가 나중에 더 크게 불거질 수 있습니다.",
      "양측 모두 충분히 만족하지 못하는 어중간한 결과가 반복되면 팀의 성과 품질이 낮아집니다.",
      "장기적인 비전보다 단기적 편의를 우선시하는 '적당주의'가 문화로 고착되지 않게 경계해야 합니다."
    ]
  },
  [TKIStyle.AVOIDING]: {
    id: TKIStyle.AVOIDING,
    name: "회피 스타일 (Avoiding)",
    description: "갈등에서 한 발 물러나 상황을 관망하거나 대응 시점을 전략적으로 조율하는 스타일입니다.",
    leadershipAdvice: [
      "동료 간 감정이 격해진 갈등 상황에서 즉각 개입보다 냉각 시간을 주어 상황을 진정시킬 때 효과적입니다.",
      "사소한 업무 갈등이나 정보가 불충분한 상황에서 성급한 판단을 피하고 적절한 시점까지 대응을 보류할 수 있습니다.",
      "동료들이 자율적으로 문제를 해결할 역량이 있을 때, 직접 개입하지 않고 성장 기회를 제공할 수 있습니다."
    ],
    warnings: [
      "갈등을 지속적으로 방치하면 주변에서는 책임을 회피한다고 느껴 신뢰가 저하됩니다.",
      "중요한 의사결정이 지연되어 팀 전체의 업무 속도가 늦어지거나 실행력이 떨어질 위험이 큽니다.",
      "명확한 입장 표명이 없어 동료들이 방향을 잡지 못하고 혼란을 겪을 수 있습니다."
    ]
  },
  [TKIStyle.ACCOMMODATING]: {
    id: TKIStyle.ACCOMMODATING,
    name: "수용 스타일 (Accommodating)",
    description: "상대방의 입장을 경청하고 양보함으로써 팀의 화합과 안정을 우선시하는 스타일입니다.",
    leadershipAdvice: [
      "자신의 판단이 틀렸음을 알았을 때 솔직하게 인정하고 동료의 의견을 따름으로써 강력한 신뢰를 얻습니다.",
      "팀 내 긴장이 높을 때 화합과 심리적 안정을 최우선 가치로 두어 팀을 재정비하는 데 유용합니다.",
      "동료가 해당 업무에 대해 더 높은 전문성을 가졌을 때 그들의 권한을 존중하고 지지하는 도구가 됩니다."
    ],
    warnings: [
      "지나친 양보가 반복되면 자신의 입지가 약해지고 정당한 영향력을 발휘하기 어려워집니다.",
      "팀의 성과나 목표보다 타인의 기분을 더 우선시하여 중요한 업무 결과가 희생될 위험이 있습니다.",
      "건전한 반대 의견(Constructive Dissent)을 내지 못하고 예스맨만 가득한 문화가 형성될 수 있습니다."
    ]
  }
};

/**
 * TKI(Thomas-Kilmann Conflict Mode Instrument) Statement Pairs.
 * These are mapped to specific conflict handling styles.
 */
export const TKI_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    optionA: { text: "가끔 다른 사람들이 갈등 해결의 책임을 지도록 내버려 둔다.", style: TKIStyle.AVOIDING },
    optionB: { text: "우리가 합의하지 못하는 점보다는 서로 공감하는 점을 강조한다.", style: TKIStyle.ACCOMMODATING }
  },
  {
    id: 2,
    optionA: { text: "절충안을 찾으려고 노력한다.", style: TKIStyle.COMPROMISING },
    optionB: { text: "상대방의 관심사와 나의 관심사를 모두 고려하려고 노력한다.", style: TKIStyle.COLLABORATING }
  },
  {
    id: 3,
    optionA: { text: "보통 나의 목표를 달성하기 위해 단호하게 밀어붙인다.", style: TKIStyle.COMPETING },
    optionB: { text: "상대방의 감정을 달래고 우리 관계를 유지하려고 노력할 때가 있다.", style: TKIStyle.ACCOMMODATING }
  },
  {
    id: 4,
    optionA: { text: "절충안을 찾으려고 노력한다.", style: TKIStyle.COMPROMISING },
    optionB: { text: "때로는 나의 소신을 위해 상대방의 소망을 희생하기도 한다.", style: TKIStyle.COMPETING }
  },
  {
    id: 5,
    optionA: { text: "문제를 해결할 때 항상 상대방의 도움을 구하려고 한다.", style: TKIStyle.COLLABORATING },
    optionB: { text: "상대방의 기분을 상하게 하지 않으려고 최선을 다한다.", style: TKIStyle.ACCOMMODATING }
  },
  {
    id: 6,
    optionA: { text: "자신에 대한 불리한 언급은 피하려고 노력한다.", style: TKIStyle.AVOIDING },
    optionB: { text: "상대방이 내 결정을 따르게 하려고 노력한다.", style: TKIStyle.COMPETING }
  },
  {
    id: 7,
    optionA: { text: "이슈에 대한 대응을 뒤로 미루어 생각할 시간을 갖기도 한다.", style: TKIStyle.AVOIDING },
    optionB: { text: "상대방의 소망을 들어주는 대신 내 몇 가지 주장을 양보한다.", style: TKIStyle.COMPROMISING }
  },
  {
    id: 8,
    optionA: { text: "보통 나의 목표를 달성하기 위해 단호하게 밀어붙인다.", style: TKIStyle.COMPETING },
    optionB: { text: "모든 우려 사항과 쟁점들을 즉시 밝히려고 노력한다.", style: TKIStyle.COLLABORATING }
  },
  {
    id: 9,
    optionA: { text: "때로는 갈등 상황에서 책임지기보다 회피하는 것이 낫다고 느낀다.", style: TKIStyle.AVOIDING },
    optionB: { text: "나의 주장을 관철시키려고 노력한다.", style: TKIStyle.COMPETING }
  },
  {
    id: 10,
    optionA: { text: "나의 목표를 달성하기 위해 단호하게 밀어붙인다.", style: TKIStyle.COMPETING },
    optionB: { text: "절충안을 찾으려고 노력한다.", style: TKIStyle.COMPROMISING }
  },
  {
    id: 11,
    optionA: { text: "모든 우려 사항과 쟁점들을 즉시 밝히려고 노력한다.", style: TKIStyle.COLLABORATING },
    optionB: { text: "상대방의 감정을 달래고 우리 관계를 유지하려고 노력할 때가 있다.", style: TKIStyle.ACCOMMODATING }
  },
  {
    id: 12,
    optionA: { text: "자신에 대한 불리한 언급은 피하려고 노력한다.", style: TKIStyle.AVOIDING },
    optionB: { text: "상대방이 내 결정을 따르게 하려고 노력한다.", style: TKIStyle.COMPETING }
  },
  {
    id: 13,
    optionA: { text: "중간 지점을 찾으려고 제안한다.", style: TKIStyle.COMPROMISING },
    optionB: { text: "나의 주장을 관철하기 위해 단호하게 행동한다.", style: TKIStyle.COMPETING }
  },
  {
    id: 14,
    optionA: { text: "나의 생각을 상대방에게 설명하고 그들의 생각을 묻는다.", style: TKIStyle.COLLABORATING },
    optionB: { text: "나의 주장의 논리성과 이점을 보여주려고 노력한다.", style: TKIStyle.COMPETING }
  },
  {
    id: 15,
    optionA: { text: "상대방의 감정을 달래고 우리 관계를 유지하려고 노력할 때가 있다.", style: TKIStyle.ACCOMMODATING },
    optionB: { text: "갈등을 피하기 위해 필요한 조치를 취한다.", style: TKIStyle.AVOIDING }
  },
  {
    id: 16,
    optionA: { text: "상대방의 기분을 상하게 하지 않으려고 노력한다.", style: TKIStyle.ACCOMMODATING },
    optionB: { text: "나의 주장을 관철하려고 노력한다.", style: TKIStyle.COMPETING }
  },
  {
    id: 17,
    optionA: { text: "보통 나의 목표를 달성하기 위해 단호하게 밀어붙인다.", style: TKIStyle.COMPETING },
    optionB: { text: "갈등을 피하기 위해 필요한 조치를 취한다.", style: TKIStyle.AVOIDING }
  },
  {
    id: 18,
    optionA: { text: "상대방이 행복하다면 그들의 견해를 따르도록 내버려 둔다.", style: TKIStyle.ACCOMMODATING },
    optionB: { text: "우리가 양보할 수 있는 절충안을 찾으려고 노력한다.", style: TKIStyle.COMPROMISING }
  },
  {
    id: 19,
    optionA: { text: "모든 우려 사항과 쟁점들을 즉시 밝히려고 노력한다.", style: TKIStyle.COLLABORATING },
    optionB: { text: "이슈에 대한 대응을 뒤로 미루어 생각할 시간을 갖기도 한다.", style: TKIStyle.AVOIDING }
  },
  {
    id: 20,
    optionA: { text: "우리의 차이점을 즉시 해결하려고 노력한다.", style: TKIStyle.COLLABORATING },
    optionB: { text: "양측 모두에게 공정한 조화를 찾으려고 노력한다.", style: TKIStyle.COMPROMISING }
  },
  {
    id: 21,
    optionA: { text: "논의할 때 상대방의 소망에 대해 사려 깊게 행동하려고 노력한다.", style: TKIStyle.ACCOMMODATING },
    optionB: { text: "문제에 대해 상대방과 직접 논의하는 쪽을 택한다.", style: TKIStyle.COLLABORATING }
  },
  {
    id: 22,
    optionA: { text: "상대방의 입장과 나의 입장의 중간에 있는 위치를 찾으려고 노력한다.", style: TKIStyle.COMPROMISING },
    optionB: { text: "나의 권리를 주장한다.", style: TKIStyle.COMPETING }
  },
  {
    id: 23,
    optionA: { text: "종종 모든 우려 사항들을 만족시키려고 노력한다.", style: TKIStyle.COLLABORATING },
    optionB: { text: "가끔 다른 사람들이 갈등 해결의 책임을 지도록 내버려 둔다.", style: TKIStyle.AVOIDING }
  },
  {
    id: 24,
    optionA: { text: "상대방의 견해가 그들에게 매우 중요해 보인다면, 나는 그들의 소망을 들어주려고 노력한다.", style: TKIStyle.ACCOMMODATING },
    optionB: { text: "나는 상대방이 절충안에 응하도록 노력한다.", style: TKIStyle.COMPROMISING }
  },
  {
    id: 25,
    optionA: { text: "나의 주장의 논리성과 이점을 보여주려고 노력한다.", style: TKIStyle.COMPETING },
    optionB: { text: "논의할 때 상대방의 소망에 대해 사려 깊게 행동하려고 노력한다.", style: TKIStyle.ACCOMMODATING }
  },
  {
    id: 26,
    optionA: { text: "중간 지점을 찾으려고 제안한다.", style: TKIStyle.COMPROMISING },
    optionB: { text: "거의 항상 우리의 우려 사항들을 모두 만족시키려고 노력한다.", style: TKIStyle.COLLABORATING }
  },
  {
    id: 27,
    optionA: { text: "가끔 갈등을 유발할 수 있는 논쟁을 피한다.", style: TKIStyle.AVOIDING },
    optionB: { text: "상대방이 행복하다면 그들의 견해를 따르도록 내버려 둔다.", style: TKIStyle.ACCOMMODATING }
  },
  {
    id: 28,
    optionA: { text: "나의 주장을 관철하기 위해 단호하게 행동한다.", style: TKIStyle.COMPETING },
    optionB: { text: "보통 문제를 해결할 때 상대방의 도움을 구하려고 한다.", style: TKIStyle.COLLABORATING }
  },
  {
    id: 29,
    optionA: { text: "중간 지점을 찾으려고 제안한다.", style: TKIStyle.COMPROMISING },
    optionB: { text: "갈등을 해결하기 위해 필요한 조치를 취하기보다 회피하는 것이 낫다고 느낀다.", style: TKIStyle.AVOIDING }
  },
  {
    id: 30,
    optionA: { text: "상대방의 감정을 상하게 하지 않으려고 노력한다.", style: TKIStyle.ACCOMMODATING },
    optionB: { text: "항상 상대방과 문제를 공유하여 함께 해결하려고 노력한다.", style: TKIStyle.COLLABORATING }
  }
];
