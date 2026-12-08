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
import { DashboardCard } from '@/components/DashboardCard';
import { ProgressCard } from '@/components/ProgressCard';
import { QuestionNavigator } from '@/components/QuestionNavigator';
import { QuestionPaperDownload } from '@/components/QuestionPaperDownload';
import { SectionSelector } from '@/components/SectionSelector';
import { CalculatorModal } from '@/components/CalculatorModal';
import { ExamLibrary } from '@/components/ExamLibrary';
import { COLORS, GRADIENTS, RADIUS, SPACING } from '@/constants/theme';
import { useQuizProgress } from '@/hooks/useQuizProgress';
import {
  DATASET_VALIDATION_REPORT,
  DECEMBER_2024_DATASET_VALIDATION_REPORT,
} from '@/utils/questionParser';
import { ExamCatalogEntry } from '@/types/exam';

export default function DashboardScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 980;
  const isCompact = width < 600;
  const [calculatorVisible, setCalculatorVisible] = React.useState(false);

  const {
    attempts,
    practicedQuestions,
    stats,
    resumeQuestionNumber,
    resetAllProgress,
    activeExam,
    questionBank,
    questions,
    selectExam,
  } = useQuizProgress();

  const navigateToQuestion = (questionNumber: number) => {
    router.push(`/practice/${questionNumber}`);
  };

  const navigateToResults = () => {
    router.push('/results');
  };

  const startExam = (exam: ExamCatalogEntry) => {
    selectExam(exam);
    router.push('/practice/1');
  };

  return (
    <LinearGradient colors={GRADIENTS.screenBackground} style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['top', 'left', 'right']}>
        {/* Top App Bar */}
        <View style={[styles.topBar, isCompact && styles.topBarCompact]}>
          <View style={styles.brandGroup}>
            <View style={styles.logoCircle}>
              <Ionicons name="flask" size={20} color={COLORS.cyanLight} />
            </View>
            <View>
              <Text style={styles.brandTitle}>CSIR NET Studio</Text>
              <Text style={styles.brandSub}>Chemical Sciences • {activeExam.title}</Text>
            </View>
          </View>

          <View style={[styles.topActions, isCompact && styles.topActionsCompact]}>
            <Pressable
              onPress={() => router.push('/chat')}
              style={({ pressed }) => [
                styles.chatBtn,
                pressed && { opacity: 0.75 },
                Platform.OS === 'web' ? { cursor: 'pointer' as any } : undefined,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Chat with AI study assistant"
            >
              <Ionicons name="chatbubbles-outline" size={15} color={COLORS.selectedLight} />
              <Text style={styles.chatBtnText}>Ask AI</Text>
            </Pressable>

            <Pressable
              onPress={() => setCalculatorVisible(true)}
              style={({ pressed }) => [
                styles.calculatorBtn,
                pressed && { opacity: 0.75 },
                Platform.OS === 'web' ? { cursor: 'pointer' as any } : undefined,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Open exam calculator"
            >
              <Ionicons name="calculator-outline" size={15} color={COLORS.cyanLight} />
              <Text style={styles.calculatorBtnText}>Calculator</Text>
            </Pressable>

            <View style={styles.validatedChip}>
              <Ionicons name="checkmark-circle" size={14} color={COLORS.correctLight} />
              <Text style={styles.validatedText}>
                {activeExam.id === '2025-june'
                  ? `${DATASET_VALIDATION_REPORT.totalQuestions} Qs Verified`
                  : activeExam.id === '2024-dec'
                    ? `${DECEMBER_2024_DATASET_VALIDATION_REPORT.totalQuestions} Qs Verified`
                    : 'Sample questions'}
              </Text>
            </View>

            {stats.practiced > 0 ? (
              <Pressable
                onPress={() => {
                  void resetAllProgress();
                }}
                style={({ pressed }) => [
                  styles.resetBtn,
                  pressed && { opacity: 0.75 },
                  Platform.OS === 'web' ? { cursor: 'pointer' as any } : undefined,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Reset practice progress"
              >
                <Ionicons name="trash-outline" size={15} color={COLORS.incorrectLight} />
                <Text style={styles.resetBtnText}>Reset</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isDesktop && styles.scrollContentDesktop,
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.mainLayout, isDesktop && styles.mainLayoutDesktop]}>
            {/* Primary Column */}
            <View style={[styles.primaryCol, isDesktop && styles.primaryColDesktop]}>
              <ExamLibrary
                selectedExamId={activeExam.id}
                onSelectExam={startExam}
              />

              <DashboardCard
                examTitle={questionBank.exam}
                questionsIncluded={questionBank.questions_included}
                disclaimerNote={questionBank.note}
                stats={stats}
                resumeQuestionNumber={resumeQuestionNumber}
                onStartPractice={navigateToQuestion}
                onViewResults={navigateToResults}
              />

              {activeExam.id === '2025-june' ? <QuestionPaperDownload /> : null}

              <ProgressCard stats={stats} />

              <SectionSelector
                sectionsProgress={stats.sections}
                onSelectSection={navigateToQuestion}
              />
            </View>

            {/* Quick Navigator Column */}
            <View style={[styles.sideCol, isDesktop && styles.sideColDesktop]}>
              <QuestionNavigator
                currentQuestionNumber={resumeQuestionNumber}
                attempts={attempts}
                practicedQuestions={practicedQuestions}
                onSelectQuestion={navigateToQuestion}
                questions={questions}
              />
            </View>
          </View>
        </ScrollView>
        <CalculatorModal
          visible={calculatorVisible}
          onClose={() => setCalculatorVisible(false)}
        />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderMuted,
    backgroundColor: 'rgba(8, 12, 26, 0.85)',
  },
  topBarCompact: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  logoCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  brandSub: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  topActionsCompact: {
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  validatedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.correctBg,
    borderWidth: 1,
    borderColor: COLORS.correctBorder,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  validatedText: {
    color: COLORS.correctLight,
    fontSize: 11,
    fontWeight: '700',
  },
  calculatorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(6, 182, 212, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.38)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(139, 92, 246, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.4)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  chatBtnText: {
    color: COLORS.selectedLight,
    fontSize: 11,
    fontWeight: '700',
  },
  calculatorBtnText: {
    color: COLORS.cyanLight,
    fontSize: 11,
    fontWeight: '700',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.incorrectBg,
    borderWidth: 1,
    borderColor: COLORS.incorrectBorder,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  resetBtnText: {
    color: COLORS.incorrectLight,
    fontSize: 11,
    fontWeight: '700',
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  scrollContentDesktop: {
    paddingHorizontal: SPACING.xxxl,
    paddingTop: SPACING.xl,
  },
  mainLayout: {
    width: '100%',
    maxWidth: 1360,
    alignSelf: 'center',
    gap: SPACING.xl,
  },
  mainLayoutDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  primaryCol: {
    width: '100%',
  },
  primaryColDesktop: {
    flex: 1.45,
  },
  sideCol: {
    width: '100%',
  },
  sideColDesktop: {
    flex: 1,
    maxWidth: 460,
  },
});
