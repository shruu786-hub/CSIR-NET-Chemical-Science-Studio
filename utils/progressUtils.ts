import {
  AttemptsMap,
  OverallProgressStats,
  PracticedQuestionsMap,
  QuestionRecord,
  SectionProgressStats,
} from '@/types/question';
import { QUESTION_BANK, SECTIONS } from './questionParser';

export function computeOverallProgress(
  questions: QuestionRecord[],
  attempts: AttemptsMap,
  totalQuestionsInPaper = QUESTION_BANK.total_questions_in_paper,
  practicedQuestions: PracticedQuestionsMap = {}
): OverallProgressStats {
  const totalAvailable = questions.length;
  const totalInOriginalPaper = totalQuestionsInPaper;
  const unreleasedCount = Math.max(0, totalInOriginalPaper - totalAvailable);

  let answered = 0;
  let practiced = 0;
  let correct = 0;
  let incorrect = 0;
  let totalSolveTimeMs = 0;
  let timedAnswers = 0;

  for (const q of questions) {
    const attempt = attempts[q.question_number];
    if (attempt || practicedQuestions[q.question_number] !== undefined) {
      practiced += 1;
    }
    if (attempt) {
      answered += 1;
      if (attempt.isCorrect) {
        correct += 1;
      } else {
        incorrect += 1;
      }
      if (typeof attempt.timeSpentMs === 'number' && attempt.timeSpentMs >= 0) {
        totalSolveTimeMs += attempt.timeSpentMs;
        timedAnswers += 1;
      }
    }
  }

  const unanswered = Math.max(0, totalAvailable - answered);
  const notPracticed = Math.max(0, totalAvailable - practiced);
  const completionPercentage =
    totalAvailable > 0 ? Math.round((answered / totalAvailable) * 1000) / 10 : 0;
  const accuracyPercentage =
    answered > 0 ? Math.round((correct / answered) * 1000) / 10 : 0;

  const sections: SectionProgressStats[] = SECTIONS.map((sec) => {
    const secQuestions = questions.filter(
      (q) => q.question_number >= sec.startQuestion && q.question_number <= sec.endQuestion
    );
    let secAnswered = 0;
    let secPracticed = 0;
    let secCorrect = 0;
    let secIncorrect = 0;

    for (const q of secQuestions) {
      const attempt = attempts[q.question_number];
      if (attempt || practicedQuestions[q.question_number] !== undefined) {
        secPracticed += 1;
      }
      if (attempt) {
        secAnswered += 1;
        if (attempt.isCorrect) {
          secCorrect += 1;
        } else {
          secIncorrect += 1;
        }
      }
    }

    const secTotal = secQuestions.length;
    const secUnanswered = Math.max(0, secTotal - secAnswered);
    const secCompletion =
      secTotal > 0 ? Math.round((secAnswered / secTotal) * 1000) / 10 : 0;
    const secAccuracy =
      secAnswered > 0 ? Math.round((secCorrect / secAnswered) * 1000) / 10 : 0;

    return {
      section: sec,
      total: secTotal,
      answered: secAnswered,
      practiced: secPracticed,
      notPracticed: Math.max(0, secTotal - secPracticed),
      correct: secCorrect,
      incorrect: secIncorrect,
      unanswered: secUnanswered,
      completionPercentage: secCompletion,
      accuracyPercentage: secAccuracy,
    };
  });

  return {
    totalAvailable,
    totalInOriginalPaper,
    unreleasedCount,
    answered,
    practiced,
    notPracticed,
    correct,
    incorrect,
    unanswered,
    completionPercentage,
    accuracyPercentage,
    averageSolveTimeMs: timedAnswers > 0
      ? Math.round(totalSolveTimeMs / timedAnswers)
      : null,
    sections,
  };
}

export function getNextUnansweredQuestion(
  questions: QuestionRecord[],
  attempts: AttemptsMap,
  fromQuestionNumber = 1
): number {
  const forward = questions.find(
    (q) => q.question_number >= fromQuestionNumber && !attempts[q.question_number]
  );
  if (forward) return forward.question_number;

  const wrap = questions.find((q) => !attempts[q.question_number]);
  if (wrap) return wrap.question_number;

  return 1;
}
