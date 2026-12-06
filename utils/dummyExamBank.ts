import { ExamCatalogEntry } from '@/types/exam';
import { QuestionBankDataset, QuestionRecord } from '@/types/question';
import { QUESTION_BANK } from '@/utils/questionParser';

export function createDummyExamBank(exam: ExamCatalogEntry): QuestionBankDataset {
  const questions: QuestionRecord[] = QUESTION_BANK.questions.map((question) => ({
    ...question,
    question: `[SAMPLE for ${exam.title}] ${question.question}`,
    images: question.images?.map((image) => ({ ...image })),
    references: question.references?.map((reference) => ({ ...reference })),
  }));

  return {
    exam: `CSIR UGC NET Chemical Sciences • ${exam.title} (Sample practice)`,
    source_file: 'Sample questions based on the June 2025 question bank',
    total_questions_in_paper: questions.length,
    questions_included: `1-${questions.length}`,
    note: `These are sample questions reused from the June 2025 question bank for practice UI. They are not verified questions from ${exam.title}. Replace this dataset with the exam's JSON when available.`,
    questions,
  };
}
