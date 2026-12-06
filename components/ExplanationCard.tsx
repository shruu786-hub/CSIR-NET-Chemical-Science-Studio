import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { COLORS, GRADIENTS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { QuestionRecord } from '@/types/question';
import { FormattedText } from './FormattedText';

interface ExplanationCardProps {
  question: QuestionRecord;
  selectedOption: number;
  isCorrect: boolean;
}

export function ExplanationCard({
  question,
  selectedOption,
  isCorrect,
}: ExplanationCardProps) {
  const isLowerConfidence = question.confidence?.toLowerCase() === 'lower';

  return (
    <Animated.View
      entering={FadeInDown.duration(340)}
      style={[
        styles.wrapper,
        SHADOWS.card,
        {
          borderColor: isCorrect ? COLORS.correctBorder : COLORS.incorrectBorder,
        },
      ]}
    >
      <LinearGradient
        colors={GRADIENTS.explanationCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        {/* Result Banner */}
        <View
          style={[
            styles.resultBanner,
            {
              backgroundColor: isCorrect ? COLORS.correctBg : COLORS.incorrectBg,
              borderColor: isCorrect ? COLORS.correctBorder : COLORS.incorrectBorder,
            },
          ]}
        >
          <Ionicons
            name={isCorrect ? 'checkmark-circle' : 'alert-circle'}
            size={24}
            color={isCorrect ? COLORS.correctLight : COLORS.incorrectLight}
          />
          <View style={styles.resultTextGroup}>
            <Text
              style={[
                styles.resultHeadline,
                { color: isCorrect ? COLORS.correctLight : COLORS.incorrectLight },
              ]}
            >
              {isCorrect
                ? 'Correct Answer!'
                : `Incorrect — You selected Option ${selectedOption}`}
            </Text>
            <Text style={styles.resultSubline}>
              Verified against independent solution key for Q{question.question_number}
            </Text>
          </View>
        </View>

        {/* Correct Option & Answer Summary */}
        <View style={styles.correctBox}>
          <View style={styles.correctHeaderRow}>
            <Text style={styles.correctLabel}>CORRECT OPTION</Text>
            <View style={styles.optionPill}>
              <Text style={styles.optionPillText}>Option {question.correct_option}</Text>
            </View>
          </View>
          <FormattedText
            text={question.answer}
            html={question.answer_html}
            style={styles.correctAnswerText}
            baseFontSize={15}
          />
        </View>

        {/* Confidence Indicator (if present) */}
        {question.confidence ? (
          <View
            style={[
              styles.confidenceBanner,
              isLowerConfidence ? styles.confidenceLower : styles.confidenceStandard,
            ]}
          >
            <Ionicons
              name={isLowerConfidence ? 'warning-outline' : 'shield-checkmark-outline'}
              size={18}
              color={isLowerConfidence ? COLORS.amberLight : COLORS.cyanLight}
            />
            <View style={styles.confidenceContent}>
              <Text
                style={[
                  styles.confidenceTitle,
                  { color: isLowerConfidence ? COLORS.amberLight : COLORS.cyanLight },
                ]}
              >
                Solution Confidence: {question.confidence.toUpperCase()}
              </Text>
              {isLowerConfidence ? (
                <Text style={styles.confidenceDesc}>
                  This item relies on diagram/stereochemical text reconstruction and has lower certainty.
                </Text>
              ) : null}
            </View>
          </View>
        ) : null}

        {/* Optional Note (if present) */}
        {question.note ? (
          <View style={styles.noteBox}>
            <View style={styles.noteHeader}>
              <Ionicons name="document-text-outline" size={16} color={COLORS.selectedLight} />
              <Text style={styles.noteLabel}>Editorial / Diagram Note</Text>
            </View>
            <Text style={styles.noteText}>{question.note}</Text>
          </View>
        ) : null}

        {/* Detailed Explanation */}
        <View style={styles.explanationSection}>
          <View style={styles.explanationHeader}>
            <Ionicons name="bulb-outline" size={18} color={COLORS.cyanLight} />
            <Text style={styles.explanationTitle}>Detailed Solution &amp; Reasoning</Text>
          </View>
          <FormattedText
            text={question.explanation}
            html={question.explanation_html}
            style={styles.explanationText}
            baseFontSize={15}
          />
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: SPACING.xl,
    borderRadius: RADIUS.xl,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  card: {
    padding: SPACING.xl,
    gap: SPACING.lg,
  },
  resultBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    gap: SPACING.md,
  },
  resultTextGroup: {
    flex: 1,
  },
  resultHeadline: {
    fontSize: 16,
    fontWeight: '800',
  },
  resultSubline: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  correctBox: {
    backgroundColor: 'rgba(16, 185, 129, 0.09)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  correctHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  correctLabel: {
    color: COLORS.correctLight,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  optionPill: {
    backgroundColor: COLORS.correct,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  optionPillText: {
    color: '#041E14',
    fontSize: 11,
    fontWeight: '800',
  },
  correctAnswerText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
  },
  confidenceBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    gap: SPACING.sm,
  },
  confidenceLower: {
    backgroundColor: COLORS.amberBg,
    borderColor: COLORS.amberBorder,
  },
  confidenceStandard: {
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  confidenceContent: {
    flex: 1,
  },
  confidenceTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  confidenceDesc: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  noteBox: {
    backgroundColor: 'rgba(139, 92, 246, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.35)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: 4,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  noteLabel: {
    color: COLORS.selectedLight,
    fontSize: 12,
    fontWeight: '700',
  },
  noteText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  explanationSection: {
    backgroundColor: 'rgba(8, 12, 26, 0.65)',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
    gap: SPACING.sm,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  explanationTitle: {
    color: COLORS.cyanLight,
    fontSize: 14,
    fontWeight: '700',
  },
  explanationText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    lineHeight: 24,
  },
});
