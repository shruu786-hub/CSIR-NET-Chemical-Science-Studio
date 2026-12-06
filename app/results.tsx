import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProgressCard } from '@/components/ProgressCard';
import { COLORS, GRADIENTS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { useQuizProgress } from '@/hooks/useQuizProgress';

export default function ResultsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isCompact = width < 600;
  const { attempts, stats, resetAllProgress, questions, questionBank } = useQuizProgress();

  const incorrectQuestions = questions.filter(
    (q) => attempts[q.question_number] && !attempts[q.question_number].isCorrect
  );

  return (
    <LinearGradient colors={GRADIENTS.screenBackground} style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['top', 'left', 'right']}>
        <View style={[styles.topBar, isCompact && styles.topBarCompact]}>
          <Pressable
            onPress={() => router.push('/')}
            style={({ pressed }) => [
              styles.backBtn,
              pressed && { opacity: 0.8 },
              Platform.OS === 'web' ? { cursor: 'pointer' as any } : undefined,
            ]}
          >
            <Ionicons name="arrow-back" size={17} color={COLORS.cyanLight} />
            {!isCompact ? <Text style={styles.backBtnText}>Dashboard</Text> : null}
          </Pressable>

          <Text style={[styles.headerTitle, isCompact && styles.headerTitleCompact]}>
            Performance Summary
          </Text>

          <Pressable
            onPress={() => {
              void resetAllProgress();
            }}
            style={({ pressed }) => [
              styles.resetBtn,
              pressed && { opacity: 0.75 },
              Platform.OS === 'web' ? { cursor: 'pointer' as any } : undefined,
            ]}
          >
            <Ionicons name="refresh" size={15} color={COLORS.incorrectLight} />
            {!isCompact ? <Text style={styles.resetText}>Reset All</Text> : null}
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            <View style={[styles.bannerCard, SHADOWS.card]}>
              <Text style={styles.examName}>{questionBank.exam}</Text>
              <Text style={styles.bannerNote}>
                Statistics cover all {stats.totalAvailable} available questions from the{' '}
                {stats.totalInOriginalPaper}-question paper.
              </Text>
            </View>

            <ProgressCard stats={stats} />

            {/* Section Breakdown */}
            <View style={[styles.card, SHADOWS.card]}>
              <Text style={styles.sectionHeading}>Part-Wise Breakdown</Text>
              <View style={styles.sectionList}>
                {stats.sections.map((secStat) => (
                  <View key={secStat.section.id} style={styles.secRow}>
                    <View style={styles.secRowHeader}>
                      <Text style={styles.secTitle}>{secStat.section.label}</Text>
                      <Text
                        style={[
                          styles.secBadge,
                          { color: secStat.section.accentColor },
                        ]}
                      >
                        {secStat.completionPercentage.toFixed(0)}% Done
                      </Text>
                    </View>

                    <View style={styles.secMetrics}>
                      <Text style={styles.metricItem}>Total: {secStat.total}</Text>
                      <Text style={styles.metricItem}>Answered: {secStat.answered}</Text>
                      <Text style={[styles.metricItem, { color: COLORS.amberLight }]}>
                        Practiced: {secStat.practiced}
                      </Text>
                      <Text style={[styles.metricItem, { color: COLORS.correctLight }]}>
                        Correct: {secStat.correct}
                      </Text>
                      <Text style={[styles.metricItem, { color: COLORS.incorrectLight }]}>
                        Incorrect: {secStat.incorrect}
                      </Text>
                      <Text style={styles.metricItem}>Remaining: {secStat.unanswered}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* Incorrect Questions Review List */}
            <View style={[styles.card, SHADOWS.card]}>
              <Text style={styles.sectionHeading}>
                Incorrect Questions to Review ({incorrectQuestions.length})
              </Text>
              {incorrectQuestions.length === 0 ? (
                <Text style={styles.emptyText}>
                  {stats.answered === 0
                    ? 'No questions answered yet. Start practicing to track your performance!'
                    : 'Great job! No incorrect answers recorded so far.'}
                </Text>
              ) : (
                <View style={styles.reviewList}>
                  {incorrectQuestions.map((q) => {
                    const attempt = attempts[q.question_number]!;
                    return (
                      <Pressable
                        key={q.question_number}
                        onPress={() => router.push(`/practice/${q.question_number}`)}
                        style={({ pressed }) => [
                          styles.reviewItem,
                          pressed && { opacity: 0.85 },
                          Platform.OS === 'web' ? { cursor: 'pointer' as any } : undefined,
                        ]}
                      >
                        <View style={styles.reviewTop}>
                          <Text style={styles.reviewQNum}>
                            Q{q.question_number} • {q.section}
                          </Text>
                          <Text style={styles.reviewMeta}>
                            Selected: Opt {attempt.selectedOption} | Correct: Opt{' '}
                            {q.correct_option}
                          </Text>
                        </View>
                        <Text style={styles.reviewQuestionText} numberOfLines={2}>
                          {q.question}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderMuted,
    backgroundColor: 'rgba(8, 12, 26, 0.9)',
  },
  topBarCompact: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.4)',
  },
  backBtnText: {
    color: COLORS.cyanLight,
    fontSize: 12,
    fontWeight: '700',
  },
  headerTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  headerTitleCompact: {
    flex: 1,
    fontSize: 13,
    textAlign: 'center',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.incorrectBg,
    borderWidth: 1,
    borderColor: COLORS.incorrectBorder,
  },
  resetText: {
    color: COLORS.incorrectLight,
    fontSize: 12,
    fontWeight: '700',
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  container: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    gap: SPACING.lg,
  },
  bannerCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: 6,
  },
  examName: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  bannerNote: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: SPACING.md,
  },
  sectionHeading: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  sectionList: {
    gap: SPACING.md,
  },
  secRow: {
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
    gap: SPACING.sm,
  },
  secRowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  secTitle: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  secBadge: {
    fontSize: 13,
    fontWeight: '800',
  },
  secMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  metricItem: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  reviewList: {
    gap: SPACING.sm,
  },
  reviewItem: {
    backgroundColor: COLORS.incorrectBg,
    borderWidth: 1,
    borderColor: COLORS.incorrectBorder,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: 4,
  },
  reviewTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 6,
  },
  reviewQNum: {
    color: COLORS.incorrectLight,
    fontSize: 12,
    fontWeight: '800',
  },
  reviewMeta: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  reviewQuestionText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    lineHeight: 18,
  },
});
