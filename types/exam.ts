export type ExamSession = 'June' | 'December' | 'November' | 'September';

export interface ExamCatalogEntry {
  id: string;
  year: number;
  session: ExamSession;
  shift?: 'Shift 1' | 'Shift 2';
  title: string;
}
