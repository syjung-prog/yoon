
export enum TKIStyle {
  COMPETING = 'Competing', // 경쟁형
  COLLABORATING = 'Collaborating', // 협력형
  COMPROMISING = 'Compromising', // 타협형
  AVOIDING = 'Avoiding', // 회피형
  ACCOMMODATING = 'Accommodating' // 수용형
}

export interface UserData {
  name: string;
  experience: string; // 팀장 연차
  industry: string;   // 업종
  teamSize: string;   // 팀 규모
  age: string;        // 연령대 (New)
}

export interface TKIResults {
  [TKIStyle.COMPETING]: number;
  [TKIStyle.COLLABORATING]: number;
  [TKIStyle.COMPROMISING]: number;
  [TKIStyle.AVOIDING]: number;
  [TKIStyle.ACCOMMODATING]: number;
  primaryStyle: TKIStyle;
  secondaryStyle?: TKIStyle;
  styleType: '단일형' | '복합형' | '통합형';
  allTopStyles: TKIStyle[];
  styleDescription: string;
  timestamp: string;
  note?: string;
  answers: TKIStyle[]; // 30문항 전체 응답값 (New)
}

export interface TKIModeInfo {
  id: TKIStyle;
  name: string;
  description: string;
  leadershipAdvice: string[];
  warnings: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface QuizQuestion {
  id: number;
  optionA: { text: string; style: TKIStyle };
  optionB: { text: string; style: TKIStyle };
}
