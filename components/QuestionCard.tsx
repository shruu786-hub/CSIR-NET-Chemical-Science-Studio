import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { COLORS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { QuestionAttempt, QuestionRecord } from '@/types/question';
import { formatDuration } from '@/utils/formatDuration';
import { getSectionForQuestion, MAX_QUESTION_NUMBER } from '@/utils/questionParser';
import { AnswerOption, OptionVisualState } from './AnswerOption';
import { ExplanationCard } from './ExplanationCard';
import { QuestionResources } from './QuestionResources';
import { FormattedText } from './FormattedText';

interface QuestionCardProps {
  question: QuestionRecord;
  selectedOption: number | null;
  submittedAttempt?: QuestionAttempt;
  elapsedTimeMs: number;
  canSubmit: boolean;
  onSelectOption: (optionNumber: number) => void;
  onSubmitAnswer: () => void;
  onRetryQuestion: () => void;
}

export function QuestionCard({
  question,
  selectedOption,
  submittedAttempt,
  elapsedTimeMs,
  canSubmit,
  onSelectOption,
  onSubmitAnswer,
  onRetryQuestion,
}: QuestionCardProps) {
  const sectionMeta = getSectionForQuestion(question.question_number);
  const isSubmitted = Boolean(submittedAttempt);
  const activeSelection = isSubmitted
    ? submittedAttempt!.selectedOption
    : selectedOption;

  const getOptionState = (optionNumber: number): OptionVisualState => {
    if (!isSubmitted) {
      return activeSelection === optionNumber ? 'selected' : 'default';
    }
    if (optionNumber === question.correct_option) {
      return 'correct';
    }
    if (optionNumber === activeSelection && optionNumber !== question.correct_option) {
      return 'incorrect';
    }
    return 'disabled';
  };

  return (
    <Animated.View
      key={question.question_number}
      entering={FadeIn.duration(260)}
      style={[styles.card, SHADOWS.card]}
    >
      {/* Question Header */}
      <View style={styles.headerRow}>
        <View style={styles.qBadge}>
          <Text style={styles.qBadgeText}>Question {question.question_number}</Text>
          <Text style={styles.qBadgeTotal}>/ {MAX_QUESTION_NUMBER}</Text>
        </View>

        <View
          style={[
            styles.sectionPill,
            { borderColor: sectionMeta.accentColor },
          ]}
        >
          <View
            style={[
              styles.sectionDot,
              { backgroundColor: sectionMeta.accentColor },
            ]}
          />
          <Text style={[styles.sectionPillText, { color: sectionMeta.accentColor }]}>
            {question.section}
          </Text>
        </View>
        <View style={styles.timerPill} accessibilityLabel={`Time spent ${formatDuration(elapsedTimeMs)}`}>
          <Ionicons
            name="time-outline"
            size={14}
            color={isSubmitted ? COLORS.cyanLight : COLORS.amberLight}
          />
          <Text style={styles.timerText}>
            {isSubmitted && submittedAttempt?.timeSpentMs === undefined
              ? '—'
              : formatDuration(elapsedTimeMs)}
          </Text>
        </View>
      </View>

      {/* Question Statement */}
      <View style={styles.statementBox}>
        <FormattedText
          text={question.question}
          html={question.question_html}
          style={styles.questionText}
          baseFontSize={16}
          selectable
        />
      </View>

      <QuestionResources
        images={question.images}
        equationImages={question.equation_images}
        references={question.references}
      />

      {/* Four Selectable Options */}
      <View style={styles.optionsList} accessibilityRole="radiogroup">
        {question.options.map((opt) => (
          <AnswerOption
            key={opt.option}
            option={opt}
            visualState={getOptionState(opt.option)}
            disabled={isSubmitted}
            onSelect={onSelectOption}
          />
        ))}
      </View>

      {/* Submit / Retry Action Bar */}
      <View style={styles.actionFooter}>
        {!isSubmitted ? (
          <Pressable
            onPress={onSubmitAnswer}
            disabled={selectedOption === null || !canSubmit}
            style={({ pressed }) => [
              styles.submitBtn,
              (selectedOption === null || !canSubmit) && styles.submitBtnDisabled,
              pressed && selectedOption !== null && canSubmit && { opacity: 0.88, transform: [{ scale: 0.99 }] },
              Platform.OS === 'web' && selectedOption !== null && canSubmit
                ? { cursor: 'pointer' as any }
                : undefined,
            ]}
            accessibilityRole="button"
            accessibilityState={{ disabled: selectedOption === null || !canSubmit }}
            accessibilityLabel="Submit Answer"
          >
            <Ionicons
              name="checkmark-done-circle"
              size={20}
              color={selectedOption === null ? COLORS.textDim : COLORS.textPrimary}
            />
            <Text
              style={[
                styles.submitBtnText,
                selectedOption === null && styles.submitBtnTextDisabled,
              ]}
            >
              {!canSubmit
                ? 'Loading Saved Progress...'
                : selectedOption === null
                ? 'Select an Option to Submit'
                : `Submit Option ${selectedOption}`}
            </Text>
          </Pressable>
        ) : (
          <View style={styles.submittedBar}>
            <View style={styles.lockedBadge}>
              <Ionicons name="lock-closed" size={14} color={COLORS.textSecondary} />
              <Text style={styles.lockedText}>Answer Submitted &amp; Recorded</Text>
            </View>
            <Pressable
              onPress={onRetryQuestion}
              style={({ pressed }) => [
                styles.retryBtn,
                pressed && { opacity: 0.8 },
                Platform.OS === 'web' ? { cursor: 'pointer' as any } : undefined,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Re-attempt this question"
            >
              <Ionicons name="refresh" size={15} color={COLORS.cyanLight} />
              <Text style={styles.retryBtnText}>Re-attempt Question</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Dedicated Explanation Interface (Only after submission) */}
      {isSubmitted && submittedAttempt ? (
        <ExplanationCard
          question={question}
          selectedOption={submittedAttempt.selectedOption}
          isCorrect={submittedAttempt.isCorrect}
        />
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xxl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  qBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: 'rgba(124, 58, 237, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.45)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  qBadgeText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  qBadgeTotal: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 3,
  },
  sectionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  sectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sectionPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.amberBg,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
  },
  timerText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  statementBox: {
    backgroundColor: 'rgba(8, 12, 26, 0.6)',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
    marginBottom: SPACING.lg,
  },
  questionText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    lineHeight: 26,
    fontWeight: '500',
  },
  optionsList: {
    gap: SPACING.md,
  },
  actionFooter: {
    marginTop: SPACING.xl,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.purple,
    paddingVertical: 15,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.selectedLight,
  },
  submitBtnDisabled: {
    backgroundColor: COLORS.unansweredBg,
    borderColor: COLORS.unansweredBorder,
  },
  submitBtnText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  submitBtnTextDisabled: {
    color: COLORS.textDim,
  },
  submittedBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
  },
  lockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lockedText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.4)',
  },
  retryBtnText: {
    color: COLORS.cyanLight,
    fontSize: 12,
    fontWeight: '700',
  },
});
