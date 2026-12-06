import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { COLORS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import {
  AttemptsMap,
  PracticedQuestionsMap,
  QuestionRecord,
  SectionFilter,
  SectionMetadata,
} from '@/types/question';
import {
  ALL_QUESTIONS,
  getSectionForQuestion,
  SECTIONS,
} from '@/utils/questionParser';

interface QuestionNavigatorProps {
  currentQuestionNumber: number;
  attempts: AttemptsMap;
  onSelectQuestion: (questionNumber: number) => void;
  compact?: boolean;
  questions?: QuestionRecord[];
  sections?: SectionMetadata[];
  practicedQuestions?: PracticedQuestionsMap;
}

export function QuestionNavigator({
  currentQuestionNumber,
  attempts,
  onSelectQuestion,
  questions = ALL_QUESTIONS,
  sections = SECTIONS,
  practicedQuestions = {},
}: QuestionNavigatorProps) {
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('ALL');
  const [jumpInput, setJumpInput] = useState<string>('');
  const [jumpError, setJumpError] = useState<string | null>(null);
  const minQuestionNumber = questions.length
    ? Math.min(...questions.map((question) => question.question_number))
    : 1;
  const maxQuestionNumber = questions.length
    ? Math.max(...questions.map((question) => question.question_number))
    : 1;
  const filterTabs: { id: SectionFilter; label: string }[] = [
    { id: 'ALL', label: `All (${questions.length})` },
    ...sections.map((section) => ({ id: section.id, label: section.shortLabel })),
  ];

  const visibleQuestions = useMemo(
    () => sectionFilter === 'ALL'
      ? questions
      : questions.filter((question) => {
          const section = sections.find((item) => item.id === sectionFilter);
          return section
            ? question.question_number >= section.startQuestion &&
                question.question_number <= section.endQuestion
            : true;
        }),
    [questions, sectionFilter, sections]
  );

  const handleJumpSubmit = () => {
    const trimmed = jumpInput.trim();
    if (!trimmed) {
      setJumpError(`Enter a question number (${minQuestionNumber}–${maxQuestionNumber}).`);
      return;
    }
    const parsed = Number(trimmed);
    if (
      !Number.isInteger(parsed) ||
      !questions.some((question) => question.question_number === parsed)
    ) {
      setJumpError(
        `Question ${trimmed} is unavailable. Valid range: ${minQuestionNumber}–${maxQuestionNumber}.`
      );
      return;
    }
    setJumpError(null);
    setJumpInput('');
    onSelectQuestion(parsed);
  };

  return (
    <View style={[styles.panel, SHADOWS.card]}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.panelTitle}>Question Navigator</Text>
          <Text style={styles.panelSubtitle}>
            Available: Q{minQuestionNumber}–Q{maxQuestionNumber}
          </Text>
        </View>
        <View style={styles.currentBadge}>
          <Text style={styles.currentBadgeText}>Active: Q{currentQuestionNumber}</Text>
        </View>
      </View>

      {/* Direct Question Jump Input */}
      <View style={styles.jumpSection}>
        <View style={styles.jumpInputRow}>
          <TextInput
            value={jumpInput}
            onChangeText={(txt) => {
              setJumpInput(txt.replace(/[^0-9]/g, ''));
              if (jumpError) setJumpError(null);
            }}
            onSubmitEditing={handleJumpSubmit}
            placeholder={`Jump to Q# (${minQuestionNumber}–${maxQuestionNumber})`}
            placeholderTextColor={COLORS.textDim}
            keyboardType="number-pad"
            maxLength={3}
            style={styles.jumpInput}
            accessibilityLabel={`Enter question number between ${minQuestionNumber} and ${maxQuestionNumber}`}
          />
          <Pressable
            onPress={handleJumpSubmit}
            style={({ pressed }) => [
              styles.jumpBtn,
              pressed && { opacity: 0.85 },
              Platform.OS === 'web' ? { cursor: 'pointer' as any } : undefined,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Go to question"
          >
            <Ionicons name="arrow-forward-circle" size={18} color={COLORS.textPrimary} />
            <Text style={styles.jumpBtnText}>Go</Text>
          </Pressable>
        </View>
        {jumpError ? <Text style={styles.errorText}>{jumpError}</Text> : null}
      </View>

      {/* Section Quick Jump Buttons */}
      <View style={styles.quickJumpRow}>
        {sections.map((sec) => {
          const isCurrentInSec =
            getSectionForQuestion(currentQuestionNumber).id === sec.id;
          return (
            <Pressable
              key={sec.id}
              onPress={() => {
                setSectionFilter(sec.id);
                onSelectQuestion(sec.startQuestion);
              }}
              style={({ pressed }) => [
                styles.secQuickBtn,
                isCurrentInSec && {
                  borderColor: sec.accentColor,
                  backgroundColor: 'rgba(139, 92, 246, 0.16)',
                },
                pressed && { opacity: 0.8 },
                Platform.OS === 'web' ? { cursor: 'pointer' as any } : undefined,
              ]}
            >
              <Text style={[styles.secQuickTitle, { color: sec.accentColor }]}>
                {sec.shortLabel}
              </Text>
              <Text style={styles.secQuickSub}>Start Q{sec.startQuestion}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterTabs}>
        {filterTabs.map((tab) => {
          const active = sectionFilter === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setSectionFilter(tab.id)}
              style={[
                styles.filterTab,
                active && styles.filterTabActive,
                Platform.OS === 'web' ? { cursor: 'pointer' as any } : undefined,
              ]}
            >
              <Text style={[styles.filterTabText, active && styles.filterTabTextActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.correct }]} />
          <Text style={styles.legendLabel}>Correct</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.incorrect }]} />
          <Text style={styles.legendLabel}>Incorrect</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.amber }]} />
          <Text style={styles.legendLabel}>Practiced</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.purple }]} />
          <Text style={styles.legendLabel}>Current</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.unanswered }]} />
          <Text style={styles.legendLabel}>Unanswered</Text>
        </View>
      </View>

      {/* Question Number Grid */}
      <View style={styles.grid}>
        {visibleQuestions.map((q) => {
          const attempt = attempts[q.question_number];
          const isPracticed = practicedQuestions[q.question_number] !== undefined || Boolean(attempt);
          const isCurrent = q.question_number === currentQuestionNumber;

          let cellBg: string = COLORS.unansweredBg;
          let cellBorder: string = COLORS.unansweredBorder;
          let cellText: string = COLORS.textSecondary;

          if (attempt) {
            if (attempt.isCorrect) {
              cellBg = COLORS.correctBg;
              cellBorder = COLORS.correctBorder;
              cellText = COLORS.correctLight;
            } else {
              cellBg = COLORS.incorrectBg;
              cellBorder = COLORS.incorrectBorder;
              cellText = COLORS.incorrectLight;
            }
          } else if (isPracticed) {
            cellBg = COLORS.amberBg;
            cellBorder = COLORS.amberBorder;
            cellText = COLORS.amberLight;
          }

          if (isCurrent) {
            cellBorder = COLORS.cyanLight;
            if (!attempt && !isPracticed) {
              cellBg = COLORS.selectedBg;
              cellText = COLORS.textPrimary;
            }
          }

          return (
            <Pressable
              key={q.question_number}
              onPress={() => onSelectQuestion(q.question_number)}
              style={({ pressed }) => [
                styles.gridCell,
                {
                  backgroundColor: cellBg,
                  borderColor: cellBorder,
                  borderWidth: isCurrent ? 2 : 1,
                },
                pressed && { opacity: 0.75, transform: [{ scale: 0.94 }] },
                Platform.OS === 'web' ? { cursor: 'pointer' as any } : undefined,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Question ${q.question_number}${
                attempt
                  ? (attempt.isCorrect ? ', answered correctly' : ', answered incorrectly')
                  : isPracticed
                    ? ', practiced, not answered'
                    : ', not practiced'
              }`}
            >
              <Text style={[styles.gridCellText, { color: cellText }]}>
                {q.question_number}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  panelTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  panelSubtitle: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  currentBadge: {
    backgroundColor: 'rgba(6, 182, 212, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.45)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  currentBadgeText: {
    color: COLORS.cyanLight,
    fontSize: 12,
    fontWeight: '800',
  },
  jumpSection: {
    gap: 6,
  },
  jumpInputRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  jumpInput: {
    flex: 1,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.textPrimary,
    fontSize: 14,
  },
  jumpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.purple,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
  },
  jumpBtnText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  errorText: {
    color: COLORS.incorrectLight,
    fontSize: 12,
    lineHeight: 16,
  },
  quickJumpRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  secQuickBtn: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
    borderRadius: RADIUS.md,
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  secQuickTitle: {
    fontSize: 12,
    fontWeight: '800',
  },
  secQuickSub: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
  },
  filterTabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  filterTab: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
  },
  filterTabActive: {
    backgroundColor: COLORS.selectedBg,
    borderColor: COLORS.selectedBorder,
  },
  filterTabText: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  filterTabTextActive: {
    color: COLORS.textPrimary,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    paddingVertical: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  gridCell: {
    width: 38,
    height: 36,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridCellText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
