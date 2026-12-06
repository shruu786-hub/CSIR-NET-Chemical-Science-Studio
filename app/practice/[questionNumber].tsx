import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QuestionCard } from '@/components/QuestionCard';
import { QuestionNavigator } from '@/components/QuestionNavigator';
import { CalculatorModal } from '@/components/CalculatorModal';
import { COLORS, GRADIENTS, RADIUS, SPACING } from '@/constants/theme';
import { useQuizProgress } from '@/hooks/useQuizProgress';
import { getSectionForQuestion } from '@/utils/questionParser';

export default function PracticeQuestionScreen() {
  const router = useRouter();
  const { questionNumber: rawParam } = useLocalSearchParams<{ questionNumber: string }>();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 980;
  const isCompact = width < 600;

  const {
    attempts,
    practicedQuestions,
    stats,
    isHydrated,
    markQuestionPracticed,
    submitAnswer,
    clearQuestionAttempt,
    getAttempt,
    questions,
    activeExam,
  } = useQuizProgress();
  const minQuestionNumber = questions.length
    ? Math.min(...questions.map((item) => item.question_number))
    : 1;
  const maxQuestionNumber = questions.length
    ? Math.max(...questions.map((item) => item.question_number))
    : 1;
  const isValidQuestionNumber = (number: number) =>
    questions.some((item) => item.question_number === number);
  const parsedNum = Number(rawParam);
  const validNumber = isValidQuestionNumber(parsedNum) ? parsedNum : minQuestionNumber;
  const question = questions.find((item) => item.question_number === validNumber);
  const sectionMeta = getSectionForQuestion(validNumber);

  const existingAttempt = getAttempt(validNumber);
  const [clockNow, setClockNow] = useState(Date.now());
  const questionStartedAt = useRef(Date.now());
  const [selectedOption, setSelectedOption] = useState<number | null>(
    existingAttempt ? existingAttempt.selectedOption : null
  );
  const [mobileNavVisible, setMobileNavVisible] = useState(false);
  const [calculatorVisible, setCalculatorVisible] = useState(false);

  useEffect(() => {
    if (!isHydrated) return;
    markQuestionPracticed(validNumber);
  }, [isHydrated, markQuestionPracticed, validNumber]);

  useEffect(() => {
    if (isHydrated && !existingAttempt) {
      questionStartedAt.current = Date.now();
      setClockNow(Date.now());
    }
  }, [existingAttempt, isHydrated, validNumber]);

  useEffect(() => {
    if (!isHydrated || existingAttempt) return;
    const interval = setInterval(() => setClockNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [existingAttempt, isHydrated, validNumber]);

  const elapsedTimeMs = existingAttempt
    ? existingAttempt.timeSpentMs ?? 0
    : isHydrated
      ? Math.max(0, clockNow - questionStartedAt.current)
      : 0;

  // Sync local selection state whenever question changes or attempt is cleared
  useEffect(() => {
    const attempt = getAttempt(validNumber);
    setSelectedOption(attempt ? attempt.selectedOption : null);
  }, [validNumber, getAttempt]);

  const goToQuestion = (targetNum: number) => {
    if (!isValidQuestionNumber(targetNum)) return;
    setMobileNavVisible(false);
    router.replace(`/practice/${targetNum}`);
  };

  const handlePrev = () => {
    if (validNumber > minQuestionNumber) {
      goToQuestion(validNumber - 1);
    }
  };

  const handleNext = () => {
    if (validNumber < maxQuestionNumber) {
      goToQuestion(validNumber + 1);
    }
  };

  const handleSubmit = () => {
    if (!isHydrated || selectedOption === null || existingAttempt) return;
    submitAnswer(validNumber, selectedOption, Date.now() - questionStartedAt.current);
  };

  const handleRetry = () => {
    clearQuestionAttempt(validNumber);
    setSelectedOption(null);
  };

  if (!question) {
    return (
      <LinearGradient colors={GRADIENTS.screenBackground} style={styles.flex}>
        <SafeAreaView style={styles.centeredError}>
          <Ionicons name="alert-circle-outline" size={44} color={COLORS.incorrectLight} />
          <Text style={styles.errorHeadline}>Question Not Available</Text>
          <Text style={styles.errorSub}>
            Available questions are {minQuestionNumber} to {maxQuestionNumber}.
          </Text>
          <Pressable
            onPress={() => router.replace('/practice/1')}
            style={styles.fallbackBtn}
          >
            <Text style={styles.fallbackBtnText}>Go to Question 1</Text>
          </Pressable>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={GRADIENTS.screenBackground} style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['top', 'left', 'right']}>
        {/* Top Practice Header */}
        <View style={[styles.topBar, isCompact && styles.topBarCompact]}>
          <Pressable
            onPress={() => router.push('/')}
            style={({ pressed }) => [
              styles.backBtn,
              pressed && { opacity: 0.75 },
              Platform.OS === 'web' ? { cursor: 'pointer' as any } : undefined,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Back to Dashboard"
          >
            <Ionicons name="grid-outline" size={17} color={COLORS.cyanLight} />
            <Text style={styles.backBtnText}>Dashboard</Text>
          </Pressable>

          <View style={[styles.centerStatus, isCompact && styles.centerStatusCompact]}>
            <Text style={styles.centerTitle}>
              Q{validNumber} • {sectionMeta.shortLabel}
            </Text>
            <Text style={styles.centerSub}>{activeExam.title}</Text>
            <Text style={styles.centerSub}>
              {stats.answered}/{stats.totalAvailable} Answered ({stats.correct} Correct)
            </Text>
          </View>

          <View style={[styles.rightActions, isCompact && styles.rightActionsCompact]}>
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
              <Ionicons name="chatbubbles-outline" size={17} color={COLORS.selectedLight} />
              {!isCompact ? <Text style={styles.chatBtnText}>Ask AI</Text> : null}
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
              <Ionicons name="calculator-outline" size={17} color={COLORS.cyanLight} />
              {isCompact ? null : (
                <Text style={styles.calculatorBtnText}>Calculator</Text>
              )}
            </Pressable>

            {!isDesktop ? (
              <Pressable
                onPress={() => setMobileNavVisible(true)}
                style={styles.gridToggleBtn}
                accessibilityRole="button"
                accessibilityLabel="Open Question Navigator"
              >
                <Ionicons name="apps" size={17} color={COLORS.textPrimary} />
                <Text style={styles.gridToggleText}>
                  {minQuestionNumber}–{maxQuestionNumber}
                </Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => router.push('/results')}
              style={({ pressed }) => [
                styles.resultsBtn,
                pressed && { opacity: 0.8 },
                Platform.OS === 'web' ? { cursor: 'pointer' as any } : undefined,
              ]}
              accessibilityRole="button"
              accessibilityLabel="View Summary"
            >
              <Ionicons name="stats-chart" size={15} color={COLORS.selectedLight} />
              {!isCompact ? <Text style={styles.resultsBtnText}>Summary</Text> : null}
            </Pressable>
          </View>
        </View>

        {/* Main Responsive Content */}
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isDesktop && styles.scrollContentDesktop,
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.workspace, isDesktop && styles.workspaceDesktop]}>
            {/* Question & Explanation Column */}
            <View style={[styles.questionCol, isDesktop && styles.questionColDesktop]}>
              <QuestionCard
                question={question}
                selectedOption={selectedOption}
                submittedAttempt={existingAttempt}
                elapsedTimeMs={elapsedTimeMs}
                canSubmit={isHydrated}
                onSelectOption={setSelectedOption}
                onSubmitAnswer={handleSubmit}
                onRetryQuestion={handleRetry}
              />

              {/* Previous / Next Navigation Controls */}
              <View style={styles.prevNextBar}>
                <Pressable
                  onPress={handlePrev}
                  disabled={validNumber <= minQuestionNumber}
                  style={({ pressed }) => [
                    styles.navBtn,
                    validNumber <= minQuestionNumber && styles.navBtnDisabled,
                    pressed && validNumber > minQuestionNumber && { opacity: 0.8 },
                    Platform.OS === 'web' && validNumber > minQuestionNumber
                      ? { cursor: 'pointer' as any }
                      : undefined,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Previous Question"
                >
                  <Ionicons
                    name="chevron-back"
                    size={18}
                    color={
                      validNumber <= minQuestionNumber
                        ? COLORS.textDim
                        : COLORS.textPrimary
                    }
                  />
                  <Text
                    style={[
                      styles.navBtnText,
                      validNumber <= minQuestionNumber && styles.navBtnTextDisabled,
                    ]}
                  >
                    Previous
                  </Text>
                </Pressable>

                <Text style={styles.navCenterCounter}>
                  {validNumber} of {maxQuestionNumber}
                </Text>

                <Pressable
                  onPress={handleNext}
                  disabled={validNumber >= maxQuestionNumber}
                  style={({ pressed }) => [
                    styles.navBtn,
                    styles.navBtnNext,
                    validNumber >= maxQuestionNumber && styles.navBtnDisabled,
                    pressed && validNumber < maxQuestionNumber && { opacity: 0.85 },
                    Platform.OS === 'web' && validNumber < maxQuestionNumber
                      ? { cursor: 'pointer' as any }
                      : undefined,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Next Question"
                >
                  <Text
                    style={[
                      styles.navBtnText,
                      validNumber >= maxQuestionNumber && styles.navBtnTextDisabled,
                    ]}
                  >
                    Next
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={
                      validNumber >= maxQuestionNumber
                        ? COLORS.textDim
                        : COLORS.textPrimary
                    }
                  />
                </Pressable>
              </View>
            </View>

            {/* Desktop Persistent Sidebar Navigator */}
            {isDesktop ? (
              <View style={styles.sidebarCol}>
                <QuestionNavigator
                  currentQuestionNumber={validNumber}
                  attempts={attempts}
                  practicedQuestions={practicedQuestions}
                  onSelectQuestion={goToQuestion}
                  questions={questions}
                />
              </View>
            ) : null}
          </View>
        </ScrollView>

        {/* Mobile Modal Question Navigator */}
        <Modal
          visible={mobileNavVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setMobileNavVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Jump to Question</Text>
                <Pressable
                  onPress={() => setMobileNavVisible(false)}
                  style={styles.modalCloseBtn}
                >
                  <Ionicons name="close" size={20} color={COLORS.textPrimary} />
                </Pressable>
              </View>
              <ScrollView showsVerticalScrollIndicator={false}>
                <QuestionNavigator
                  currentQuestionNumber={validNumber}
                  attempts={attempts}
                  practicedQuestions={practicedQuestions}
                  onSelectQuestion={goToQuestion}
                  questions={questions}
                />
              </ScrollView>
            </View>
          </View>
        </Modal>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderMuted,
    backgroundColor: 'rgba(8, 12, 26, 0.9)',
    gap: SPACING.sm,
  },
  topBarCompact: {
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.md,
    rowGap: SPACING.sm,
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
  centerStatus: {
    alignItems: 'center',
  },
  centerStatusCompact: {
    flex: 1,
    minWidth: 0,
  },
  centerTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  centerSub: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  rightActionsCompact: {
    flexBasis: '100%',
    justifyContent: 'space-between',
  },
  calculatorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 31,
    paddingHorizontal: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.42)',
  },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 31,
    paddingHorizontal: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(139, 92, 246, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.4)',
  },
  chatBtnText: {
    color: COLORS.selectedLight,
    fontSize: 12,
    fontWeight: '700',
  },
  calculatorBtnText: {
    color: COLORS.cyanLight,
    fontSize: 12,
    fontWeight: '700',
  },
  gridToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.purple,
  },
  gridToggleText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '800',
  },
  resultsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.4)',
  },
  resultsBtnText: {
    color: COLORS.selectedLight,
    fontSize: 12,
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
  workspace: {
    width: '100%',
    maxWidth: 1360,
    alignSelf: 'center',
    gap: SPACING.xl,
  },
  workspaceDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  questionCol: {
    width: '100%',
    gap: SPACING.lg,
  },
  questionColDesktop: {
    flex: 1.55,
  },
  sidebarCol: {
    flex: 1,
    maxWidth: 440,
  },
  prevNextBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCardElevated,
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
  },
  navBtnNext: {
    backgroundColor: 'rgba(124, 58, 237, 0.25)',
    borderColor: 'rgba(139, 92, 246, 0.55)',
  },
  navBtnDisabled: {
    opacity: 0.45,
  },
  navBtnText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  navBtnTextDisabled: {
    color: COLORS.textDim,
  },
  navCenterCounter: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.82)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.bgSecondary,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    padding: SPACING.lg,
    maxHeight: '85%',
    borderTopWidth: 1,
    borderColor: COLORS.borderActive,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '800',
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.bgCardElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centeredError: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  errorHeadline: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
  errorSub: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 420,
  },
  fallbackBtn: {
    marginTop: SPACING.sm,
    backgroundColor: COLORS.purple,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
  },
  fallbackBtnText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
});
