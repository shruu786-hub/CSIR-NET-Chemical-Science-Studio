import rawDataset from '@/assets/csirnet_chs_jun_2025_final.json';
import rawDecember2024Dataset from '@/assets/csirnet_chs_dec_2024_all_120_with_images.json';
import { GRADIENTS, COLORS } from '@/constants/theme';
import {
  QuestionBankDataset,
  QuestionRecord,
  SectionFilter,
  SectionMetadata,
} from '@/types/question';

export const SECTIONS: SectionMetadata[] = [
  {
    id: 'PART_A',
    label: 'Part A – General Aptitude',
    shortLabel: 'Part A',
    fullSectionName: 'Part A - General Aptitude',
    startQuestion: 1,
    endQuestion: 20,
    totalQuestions: 20,
    accentColor: COLORS.violet,
    gradientColors: GRADIENTS.partA,
  },
  {
    id: 'PART_B',
    label: 'Part B – Chemical Sciences',
    shortLabel: 'Part B',
    fullSectionName: 'Part B - Chemical Sciences',
    startQuestion: 21,
    endQuestion: 60,
    totalQuestions: 40,
    accentColor: COLORS.cyanLight,
    gradientColors: GRADIENTS.partB,
  },
  {
    id: 'PART_C',
    label: 'Part C – Chemical Sciences',
    shortLabel: 'Part C',
    fullSectionName: 'Part C - Chemical Sciences',
    startQuestion: 61,
    endQuestion: 120,
    totalQuestions: 60,
    accentColor: '#EC4899',
    gradientColors: GRADIENTS.partC,
  },
];

export interface ValidationReport {
  isValid: boolean;
  errors: string[];
  totalQuestions: number;
  lowerConfidenceCount: number;
  notesCount: number;
}

function parseImages(
  value: unknown,
  questionNumber: number,
  fieldName: string,
  folder: string,
  errors: string[]
): QuestionRecord['images'] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    errors.push(`Question ${questionNumber} ${fieldName} must be an array.`);
    return [];
  }

  const images: NonNullable<QuestionRecord['images']> = [];
  value.forEach((image, imageIndex) => {
    if (!image || typeof image !== 'object') {
      errors.push(`Question ${questionNumber} ${fieldName} ${imageIndex + 1} is invalid.`);
      return;
    }

    const imageRecord = image as Record<string, unknown>;
    const file = imageRecord.file;
    const isValidFolder =
      typeof file === 'string' &&
      (file.startsWith(`${folder}/`) ||
        file.startsWith(`${folder}_2024_dec/`) ||
        file.startsWith('svgs_2024_dec/'));
    if (
      typeof file !== 'string' ||
      !isValidFolder ||
      file.split('/').includes('..')
    ) {
      errors.push(`Question ${questionNumber} ${fieldName} ${imageIndex + 1} has an invalid asset path.`);
      return;
    }

    images.push({
      file,
      ...(typeof imageRecord.format === 'string' ? { format: imageRecord.format } : {}),
      ...(typeof imageRecord.kind === 'string' ? { kind: imageRecord.kind } : {}),
      ...(typeof imageRecord.role === 'string' ? { role: imageRecord.role } : {}),
      ...(typeof imageRecord.alt === 'string' ? { alt: imageRecord.alt } : {}),
      ...(typeof imageRecord.inline_svg === 'string'
        ? { inline_svg: imageRecord.inline_svg }
        : {}),
    });
  });
  return images;
}

function validateAndParseDataset(input: unknown): {
  dataset: QuestionBankDataset;
  report: ValidationReport;
} {
  const errors: string[] = [];

  if (!input || typeof input !== 'object') {
    throw new Error('Question bank JSON root must be an object.');
  }

  const root = input as Record<string, unknown>;
  const exam = typeof root.exam === 'string' ? root.exam : 'CSIR UGC NET Chemical Sciences';
  const source_file = typeof root.source_file === 'string' ? root.source_file : 'csirnet_chs_jun_2025.pdf';
  const total_questions_in_paper =
    typeof root.total_questions_in_paper === 'number'
      ? root.total_questions_in_paper
      : typeof root.total_questions === 'number'
        ? root.total_questions
        : Array.isArray(root.questions)
          ? root.questions.length
          : 120;
  const questions_included =
    typeof root.questions_included === 'string'
      ? root.questions_included
      : `1-${total_questions_in_paper}`;
  const note =
    typeof root.note === 'string'
      ? root.note
      : 'Answers were worked out independently, not taken from an official key.';

  if (!Array.isArray(root.questions)) {
    throw new Error('Question bank JSON must contain a "questions" array.');
  }

  const seenNumbers = new Set<number>();
  const validatedQuestions: QuestionRecord[] = [];
  let lowerConfidenceCount = 0;
  let notesCount = 0;

  root.questions.forEach((item, idx) => {
    if (!item || typeof item !== 'object') {
      errors.push(`Entry at index ${idx} is not an object.`);
      return;
    }

    const q = item as Record<string, unknown>;
    const qNum = Number(q.question_number);

    if (!Number.isInteger(qNum) || qNum <= 0) {
      errors.push(`Invalid question_number at index ${idx}.`);
      return;
    }

    if (seenNumbers.has(qNum)) {
      errors.push(`Duplicate question_number ${qNum}.`);
      return;
    }
    seenNumbers.add(qNum);

    const section = typeof q.section === 'string' ? q.section : 'Unknown Section';
    const questionText = typeof q.question === 'string' ? q.question : '';
    const answerText = typeof q.answer === 'string' ? q.answer : '';
    const explanationText = typeof q.explanation === 'string' ? q.explanation : '';
    const correctOption = Number(q.correct_option);

    if (!Array.isArray(q.options) || q.options.length !== 4) {
      errors.push(`Question ${qNum} does not have exactly 4 options.`);
    }

    const options = Array.isArray(q.options)
      ? q.options.map((opt, oIdx) => {
          const optObj = (opt && typeof opt === 'object' ? opt : {}) as Record<string, unknown>;
          return {
            option: typeof optObj.option === 'number' ? optObj.option : oIdx + 1,
            text: typeof optObj.text === 'string' ? optObj.text : '',
            ...(typeof optObj.html === 'string' ? { html: optObj.html } : {}),
          };
        })
      : [];

    const hasMatchingOption = options.some((o) => o.option === correctOption);
    if (!hasMatchingOption) {
      errors.push(`Question ${qNum} correct_option (${correctOption}) does not match any option.`);
    }

    const confidence =
      typeof q.confidence === 'string' && q.confidence.trim().length > 0
        ? q.confidence.trim()
        : undefined;
    const optionalNote =
      typeof q.note === 'string' && q.note.trim().length > 0 ? q.note.trim() : undefined;

    const images = parseImages(q.images, qNum, 'images', 'svgs', errors);
    const equationImages = parseImages(
      q.equation_images,
      qNum,
      'equation_images',
      'eq',
      errors
    );

    const references: NonNullable<QuestionRecord['references']> = [];
    if (q.references !== undefined && !Array.isArray(q.references)) {
      errors.push(`Question ${qNum} references must be an array.`);
    } else if (Array.isArray(q.references)) {
      q.references.forEach((reference, referenceIndex) => {
        if (!reference || typeof reference !== 'object') {
          errors.push(`Question ${qNum} reference ${referenceIndex + 1} is invalid.`);
          return;
        }
        const referenceRecord = reference as Record<string, unknown>;
        const title =
          typeof referenceRecord.title === 'string' ? referenceRecord.title.trim() : '';
        const url = typeof referenceRecord.url === 'string' ? referenceRecord.url.trim() : '';
        if (!title || !/^https?:\/\//i.test(url)) {
          errors.push(`Question ${qNum} reference ${referenceIndex + 1} is invalid.`);
          return;
        }
        references.push({
          title,
          url,
          ...(typeof referenceRecord.source === 'string'
            ? { source: referenceRecord.source }
            : {}),
          ...(typeof referenceRecord.license === 'string'
            ? { license: referenceRecord.license }
            : {}),
        });
      });
    }

    if (confidence === 'lower') lowerConfidenceCount += 1;
    if (optionalNote) notesCount += 1;

    validatedQuestions.push({
      question_number: qNum,
      section,
      question: questionText,
      ...(typeof q.question_html === 'string' ? { question_html: q.question_html } : {}),
      options,
      correct_option: correctOption,
      answer: answerText,
      ...(typeof q.answer_html === 'string' ? { answer_html: q.answer_html } : {}),
      explanation: explanationText,
      ...(typeof q.explanation_html === 'string'
        ? { explanation_html: q.explanation_html }
        : {}),
      images,
      equation_images: equationImages,
      references,
      ...(confidence ? { confidence } : {}),
      ...(optionalNote ? { note: optionalNote } : {}),
    });
  });

  validatedQuestions.sort((a, b) => a.question_number - b.question_number);

  return {
    dataset: {
      exam,
      source_file,
      total_questions_in_paper,
      questions_included,
      note,
      questions: validatedQuestions,
    },
    report: {
      isValid:
        errors.length === 0 && validatedQuestions.length === total_questions_in_paper,
      errors,
      totalQuestions: validatedQuestions.length,
      lowerConfidenceCount,
      notesCount,
    },
  };
}

const parsed = validateAndParseDataset(rawDataset);
const december2024Parsed = validateAndParseDataset(rawDecember2024Dataset);

export const QUESTION_BANK: QuestionBankDataset = parsed.dataset;
export const DATASET_VALIDATION_REPORT: ValidationReport = parsed.report;
export const DECEMBER_2024_QUESTION_BANK: QuestionBankDataset =
  december2024Parsed.dataset;
export const DECEMBER_2024_DATASET_VALIDATION_REPORT: ValidationReport =
  december2024Parsed.report;
export const ALL_QUESTIONS: QuestionRecord[] = parsed.dataset.questions;

export function getQuestionBankForExam(examId: string): QuestionBankDataset {
  return examId === '2024-dec' ? DECEMBER_2024_QUESTION_BANK : QUESTION_BANK;
}

const QUESTION_MAP = new Map<number, QuestionRecord>(
  ALL_QUESTIONS.map((q) => [q.question_number, q])
);

export const MIN_QUESTION_NUMBER = Math.min(...ALL_QUESTIONS.map((q) => q.question_number));
export const MAX_QUESTION_NUMBER = Math.max(...ALL_QUESTIONS.map((q) => q.question_number));

export function getQuestionByNumber(questionNumber: number): QuestionRecord | undefined {
  if (!Number.isInteger(questionNumber)) return undefined;
  return QUESTION_MAP.get(questionNumber);
}

export function isValidQuestionNumber(questionNumber: number): boolean {
  return Number.isInteger(questionNumber) && QUESTION_MAP.has(questionNumber);
}

export function getSectionForQuestion(questionNumber: number): SectionMetadata {
  if (questionNumber >= 1 && questionNumber <= 20) return SECTIONS[0];
  if (questionNumber >= 21 && questionNumber <= 60) return SECTIONS[1];
  return SECTIONS[2];
}

export function getQuestionsBySectionFilter(filter: SectionFilter): QuestionRecord[] {
  if (filter === 'ALL') return ALL_QUESTIONS;
  const meta = SECTIONS.find((s) => s.id === filter);
  if (!meta) return ALL_QUESTIONS;
  return ALL_QUESTIONS.filter(
    (q) => q.question_number >= meta.startQuestion && q.question_number <= meta.endQuestion
  );
}
