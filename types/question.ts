export type ConfidenceLevel = 'high' | 'medium' | 'lower' | string;

export interface QuestionOption {
  option: number;
  text: string;
  html?: string;
}

export interface QuestionImage {
  file: string;
  format?: string;
  kind?: string;
  role?: string;
  alt?: string;
  inline_svg?: string;
}

export interface QuestionReference {
  title: string;
  url: string;
  source?: string;
  license?: string;
}

export interface QuestionRecord {
  question_number: number;
  section: string;
  question: string;
  question_html?: string;
  options: QuestionOption[];
  correct_option: number;
  answer: string;
  answer_html?: string;
  explanation: string;
  explanation_html?: string;
  images?: QuestionImage[];
  equation_images?: QuestionImage[];
  references?: QuestionReference[];
  confidence?: ConfidenceLevel;
  note?: string;
}

export interface QuestionBankDataset {
  exam: string;
  source_file: string;
  total_questions_in_paper: number;
  questions_included: string;
  note: string;
  questions: QuestionRecord[];
}

export type SectionFilter = 'ALL' | 'PART_A' | 'PART_B' | 'PART_C';

export interface SectionMetadata {
  id: Exclude<SectionFilter, 'ALL'>;
  label: string;
  shortLabel: string;
  fullSectionName: string;
  startQuestion: number;
  endQuestion: number;
  totalQuestions: number;
  accentColor: string;
  gradientColors: readonly [string, string];
}

export interface QuestionAttempt {
  questionNumber: number;
  selectedOption: number;
  isCorrect: boolean;
  submittedAt: number;
  timeSpentMs?: number;
}

export type AttemptsMap = Record<number, QuestionAttempt>;
export type PracticedQuestionsMap = Record<number, number>;

export interface StoredPracticeProgress {
  attempts: AttemptsMap;
  practicedQuestions: PracticedQuestionsMap;
}

export interface SectionProgressStats {
  section: SectionMetadata;
  total: number;
  answered: number;
  practiced: number;
  notPracticed: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  completionPercentage: number;
  accuracyPercentage: number;
}

export interface OverallProgressStats {
  totalAvailable: number;
  totalInOriginalPaper: number;
  unreleasedCount: number;
  answered: number;
  practiced: number;
  notPracticed: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  completionPercentage: number;
  accuracyPercentage: number;
  averageSolveTimeMs: number | null;
  sections: SectionProgressStats[];
}
