import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ExamCatalogEntry } from '@/types/exam';
import {
  AttemptsMap,
  OverallProgressStats,
  PracticedQuestionsMap,
  QuestionAttempt,
  QuestionBankDataset,
  QuestionRecord,
  StoredPracticeProgress,
} from '@/types/question';
import { computeOverallProgress, getNextUnansweredQuestion } from '@/utils/progressUtils';
import { getQuestionBankForExam, QUESTION_BANK } from '@/utils/questionParser';
import { EXAM_CATALOG } from '@/utils/examCatalog';
import { createDummyExamBank } from '@/utils/dummyExamBank';
import {
  loadPracticeProgress,
  removePracticeProgress,
  savePracticeProgress,
} from '@/utils/practiceProgressStorage';

const STORAGE_KEY_PREFIX = '@csir_net_exam_progress_v1';
const LEGACY_JUNE_2025_STORAGE_KEY = '@csir_net_chs_jun_2025_progress_v1';

function getStorageKey(examId: string) {
  return examId === '2025-june'
    ? LEGACY_JUNE_2025_STORAGE_KEY
    : `${STORAGE_KEY_PREFIX}:${examId}`;
}

interface QuizProgressContextValue {
  activeExam: ExamCatalogEntry;
  questionBank: QuestionBankDataset;
  questions: QuestionRecord[];
  selectExam: (exam: ExamCatalogEntry) => void;
  attempts: AttemptsMap;
  practicedQuestions: PracticedQuestionsMap;
  isHydrated: boolean;
  stats: OverallProgressStats;
  markQuestionPracticed: (questionNumber: number) => void;
  submitAnswer: (
    questionNumber: number,
    selectedOption: number,
    timeSpentMs: number
  ) => QuestionAttempt | null;
  clearQuestionAttempt: (questionNumber: number) => void;
  resetAllProgress: () => Promise<void>;
  getAttempt: (questionNumber: number) => QuestionAttempt | undefined;
  resumeQuestionNumber: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function parseStoredProgress(raw: string): StoredPracticeProgress {
  const parsed: unknown = JSON.parse(raw);
  if (!isRecord(parsed)) {
    throw new Error('Saved practice progress must be an object.');
  }

  const rawAttempts: Record<string, unknown> = isRecord(parsed.attempts)
    ? parsed.attempts
    : parsed;
  const rawPracticed = isRecord(parsed.attempts) && isRecord(parsed.practicedQuestions)
    ? parsed.practicedQuestions
    : {};
  const attempts: AttemptsMap = {};
  const practicedQuestions: PracticedQuestionsMap = {};

  for (const [key, value] of Object.entries(rawAttempts)) {
    const questionNumber = Number(key);
    if (
      !Number.isInteger(questionNumber) ||
      questionNumber < 1 ||
      !isRecord(value) ||
      typeof value.selectedOption !== 'number' ||
      typeof value.isCorrect !== 'boolean' ||
      typeof value.submittedAt !== 'number'
    ) {
      continue;
    }

    const attempt: QuestionAttempt = {
      questionNumber,
      selectedOption: value.selectedOption,
      isCorrect: value.isCorrect,
      submittedAt: value.submittedAt,
      ...(typeof value.timeSpentMs === 'number' && value.timeSpentMs >= 0
        ? { timeSpentMs: value.timeSpentMs }
        : {}),
    };
    attempts[questionNumber] = attempt;
  }

  for (const [key, value] of Object.entries(rawPracticed)) {
    const questionNumber = Number(key);
    if (Number.isInteger(questionNumber) && questionNumber > 0 && typeof value === 'number') {
      practicedQuestions[questionNumber] = value;
    }
  }

  for (const [key, attempt] of Object.entries(attempts)) {
    const questionNumber = Number(key);
    if (practicedQuestions[questionNumber] === undefined) {
      practicedQuestions[questionNumber] = attempt.submittedAt;
    }
  }

  return { attempts, practicedQuestions };
}

const QuizProgressContext = createContext<QuizProgressContextValue | undefined>(undefined);

export function QuizProgressProvider({ children }: { children: React.ReactNode }) {
  const [activeExam, setActiveExam] = useState<ExamCatalogEntry>(
    EXAM_CATALOG.find((exam) => exam.id === '2025-june') ?? EXAM_CATALOG[0]
  );
  const [attempts, setAttempts] = useState<AttemptsMap>({});
  const [practicedQuestions, setPracticedQuestions] = useState<PracticedQuestionsMap>({});
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const questionBank = useMemo(
    () =>
      activeExam.id === '2025-june' || activeExam.id === '2024-dec'
        ? getQuestionBankForExam(activeExam.id)
        : createDummyExamBank(activeExam),
    [activeExam]
  );
  const questions = questionBank.questions;

  useEffect(() => {
    let isMounted = true;
    setAttempts({});
    setPracticedQuestions({});
    setIsHydrated(false);
    (async () => {
      try {
        const stored = await loadPracticeProgress(activeExam.id, getStorageKey(activeExam.id));
        if (stored && isMounted) {
          const parsed = parseStoredProgress(stored);
          setAttempts(parsed.attempts);
          setPracticedQuestions(parsed.practicedQuestions);
        }
      } catch (err) {
        console.warn('Failed to load saved CSIR NET progress:', err);
      } finally {
        if (isMounted) setIsHydrated(true);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [activeExam.id]);

  const persistProgress = useCallback(async (progress: StoredPracticeProgress) => {
    try {
      await savePracticeProgress(
        activeExam.id,
        getStorageKey(activeExam.id),
        JSON.stringify(progress)
      );
    } catch (err) {
      console.warn('Failed to save local CSIR NET practice progress:', err);
    }
  }, [activeExam.id]);

  const markQuestionPracticed = useCallback(
    (questionNumber: number) => {
      if (!isHydrated || !questions.some((item) => item.question_number === questionNumber)) {
        return;
      }
      if (practicedQuestions[questionNumber] !== undefined) return;

      const updatedPracticedQuestions = {
        ...practicedQuestions,
        [questionNumber]: Date.now(),
      };
      setPracticedQuestions(updatedPracticedQuestions);
      void persistProgress({
        attempts,
        practicedQuestions: updatedPracticedQuestions,
      });
    },
    [attempts, isHydrated, persistProgress, practicedQuestions, questions]
  );

  const submitAnswer = useCallback(
    (
      questionNumber: number,
      selectedOption: number,
      timeSpentMs: number
    ): QuestionAttempt | null => {
      const question = questions.find((item) => item.question_number === questionNumber);
      if (!question) return null;

      // Prevent accidental duplicate submission with the same option
      const existing = attempts[questionNumber];
      if (existing && existing.selectedOption === selectedOption) {
        return existing;
      }

      const attempt: QuestionAttempt = {
        questionNumber,
        selectedOption,
        isCorrect: selectedOption === question.correct_option,
        submittedAt: Date.now(),
        timeSpentMs: Math.max(0, Math.round(timeSpentMs)),
      };

      const updatedAttempts = { ...attempts, [questionNumber]: attempt };
      const updatedPracticedQuestions = practicedQuestions[questionNumber] === undefined
        ? { ...practicedQuestions, [questionNumber]: attempt.submittedAt }
        : practicedQuestions;
      setAttempts(updatedAttempts);
      setPracticedQuestions(updatedPracticedQuestions);
      void persistProgress({
        attempts: updatedAttempts,
        practicedQuestions: updatedPracticedQuestions,
      });

      return attempt;
    },
    [attempts, persistProgress, practicedQuestions, questions]
  );

  const clearQuestionAttempt = useCallback(
    (questionNumber: number) => {
      if (!attempts[questionNumber]) return;
      const updatedAttempts = { ...attempts };
      delete updatedAttempts[questionNumber];
      setAttempts(updatedAttempts);
      void persistProgress({
        attempts: updatedAttempts,
        practicedQuestions,
      });
    },
    [attempts, persistProgress, practicedQuestions]
  );

  const resetAllProgress = useCallback(async () => {
    setAttempts({});
    setPracticedQuestions({});
    try {
      await removePracticeProgress(activeExam.id, getStorageKey(activeExam.id));
    } catch (err) {
      console.warn('Failed to clear CSIR NET progress:', err);
    }
  }, [activeExam.id]);

  const getAttempt = useCallback(
    (questionNumber: number) => attempts[questionNumber],
    [attempts]
  );

  const stats = useMemo(
    () => computeOverallProgress(
      questions,
      attempts,
      questionBank.total_questions_in_paper,
      practicedQuestions
    ),
    [attempts, practicedQuestions, questionBank.total_questions_in_paper, questions]
  );

  const resumeQuestionNumber = useMemo(
    () => getNextUnansweredQuestion(questions, attempts, 1),
    [attempts, questions]
  );

  const selectExam = useCallback((exam: ExamCatalogEntry) => {
    setAttempts({});
    setPracticedQuestions({});
    setIsHydrated(false);
    setActiveExam(exam);
  }, []);

  const value = useMemo(
    () => ({
      activeExam,
      questionBank,
      questions,
      selectExam,
      attempts,
      practicedQuestions,
      isHydrated,
      stats,
      markQuestionPracticed,
      submitAnswer,
      clearQuestionAttempt,
      resetAllProgress,
      getAttempt,
      resumeQuestionNumber,
    }),
    [
      activeExam,
      questionBank,
      questions,
      selectExam,
      attempts,
      practicedQuestions,
      isHydrated,
      stats,
      markQuestionPracticed,
      submitAnswer,
      clearQuestionAttempt,
      resetAllProgress,
      getAttempt,
      resumeQuestionNumber,
    ]
  );

  return (
    <QuizProgressContext.Provider value={value}>
      {children}
    </QuizProgressContext.Provider>
  );
}

export function useQuizProgressContext(): QuizProgressContextValue {
  const ctx = useContext(QuizProgressContext);
  if (!ctx) {
    throw new Error('useQuizProgressContext must be used inside QuizProgressProvider');
  }
  return ctx;
}
