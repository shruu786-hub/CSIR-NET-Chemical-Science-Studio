import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { COLORS, GRADIENTS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { OverallProgressStats } from '@/types/question';

interface DashboardCardProps {
  examTitle: string;
  questionsIncluded: string;
  disclaimerNote: string;
  stats: OverallProgressStats;
  resumeQuestionNumber: number;
  onStartPractice: (questionNumber: number) => void;
  onViewResults: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function DashboardCard({
  examTitle,
  questionsIncluded,
  disclaimerNote,
  stats,
  resumeQuestionNumber,
  onStartPractice,
  onViewResults,
}: DashboardCardProps) {
  const btnScale = useSharedValue(1);
  const btnHover = useSharedValue(0);

  const animatedBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
    opacity: btnHover.value === 1 ? 0.94 : 1,
  }));

  const hasStarted = stats.answered > 0;

  return (
    <Animated.View entering={FadeInDown.duration(450)} style={styles.wrapper}>
      <LinearGradient
        colors={GRADIENTS.heroCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.heroCard, SHADOWS.card]}
      >
        {/* Decorative glowing orbs */}
        <View style={styles.orbTopRight} pointerEvents="none" />
        <View style={styles.orbBottomLeft} pointerEvents="none" />

        {/* Exam Metadata Header */}
        <View style={styles.badgeRow}>
          <View style={styles.sessionBadge}>
            <Ionicons name="flask" size={14} color={COLORS.cyanLight} />
            <Text style={styles.sessionBadgeText}>SELECTED EXAM • PRACTICE MODE</Text>
          </View>
          <View style={styles.coverageBadge}>
            <Text style={styles.coverageBadgeText}>
              Q{questionsIncluded} of {stats.totalInOriginalPaper} Available
            </Text>
          </View>
        </View>

        <Text style={styles.examTitle}>{examTitle}</Text>
        <Text style={styles.subtitle}>
          Interactive Question Bank &amp; Step-by-Step Solution Studio
        </Text>

        {/* Provenance & Scope Notice */}
        <View style={styles.noticeBox}>
          <Ionicons
            name="information-circle"
            size={18}
            color={COLORS.amberLight}
            style={styles.noticeIcon}
          />
          <View style={styles.noticeTextContainer}>
            <Text style={styles.noticeTitle}>Dataset Provenance &amp; Scope Notice</Text>
            <Text style={styles.noticeBody}>
              Includes questions 1–{stats.totalAvailable} of {stats.totalInOriginalPaper}.{' '}
              {stats.unreleasedCount > 0
                ? `${stats.unreleasedCount} questions are not included. `
                : ''}
              {disclaimerNote}
            </Text>
          </View>
        </View>

        {/* Primary Action Row */}
        <View style={styles.actionRow}>
          <AnimatedPressable
            onPress={() => onStartPractice(resumeQuestionNumber)}
            onPressIn={() => {
              btnScale.value = withSpring(0.97);
            }}
            onPressOut={() => {
              btnScale.value = withSpring(1);
            }}
            onHoverIn={() => {
              btnHover.value = 1;
            }}
            onHoverOut={() => {
              btnHover.value = 0;
            }}
            style={[styles.primaryBtnWrapper, animatedBtnStyle, SHADOWS.glowPurple]}
            accessibilityRole="button"
            accessibilityLabel={hasStarted ? 'Resume Practice' : 'Start Practice'}
          >
            <LinearGradient
              colors={GRADIENTS.primaryButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryBtn}
            >
              <Ionicons
                name={hasStarted ? 'play' : 'rocket'}
                size={18}
                color={COLORS.textPrimary}
              />
              <Text style={styles.primaryBtnText}>
                {hasStarted
                  ? `Resume Practice (Q${resumeQuestionNumber})`
                  : 'Start Practice (Q1)'}
              </Text>
            </LinearGradient>
          </AnimatedPressable>

          <Pressable
            onPress={onViewResults}
            style={({ pressed }) => [
              styles.secondaryBtn,
              pressed && { opacity: 0.8 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="View Performance Analytics"
          >
            <Ionicons name="analytics-outline" size={18} color={COLORS.cyanLight} />
            <Text style={styles.secondaryBtnText}>Analytics</Text>
          </Pressable>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SPACING.xl,
  },
  heroCard: {
    borderRadius: RADIUS.xxl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.35)',
    overflow: 'hidden',
    position: 'relative',
  },
  orbTopRight: {
    position: 'absolute',
    top: -60,
    right: -50,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
  },
  orbBottomLeft: {
    position: 'absolute',
    bottom: -70,
    left: -40,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(168, 85, 247, 0.16)',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  sessionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(6, 182, 212, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.4)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  sessionBadgeText: {
    color: COLORS.cyanLight,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  coverageBadge: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  coverageBadgeText: {
    color: COLORS.selectedLight,
    fontSize: 11,
    fontWeight: '600',
  },
  examTitle: {
    color: COLORS.textPrimary,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: SPACING.lg,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  noticeIcon: {
    marginTop: 2,
  },
  noticeTextContainer: {
    flex: 1,
  },
  noticeTitle: {
    color: COLORS.amberLight,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 2,
  },
  noticeBody: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    alignItems: 'center',
  },
  primaryBtnWrapper: {
    flex: 1,
    minWidth: 210,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
  },
  primaryBtnText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderWidth: 1,
    borderColor: COLORS.borderActive,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  secondaryBtnText: {
    color: COLORS.cyanLight,
    fontSize: 14,
    fontWeight: '700',
  },
});
