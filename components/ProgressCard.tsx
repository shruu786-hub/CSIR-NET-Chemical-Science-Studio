import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { COLORS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { OverallProgressStats } from '@/types/question';
import { formatDuration } from '@/utils/formatDuration';

interface ProgressCardProps {
  stats: OverallProgressStats;
}

export function ProgressCard({ stats }: ProgressCardProps) {
  const progressWidth = useSharedValue(stats.completionPercentage);

  useEffect(() => {
    progressWidth.value = withTiming(stats.completionPercentage, { duration: 450 });
  }, [stats.completionPercentage, progressWidth]);

  const animatedBarStyle = useAnimatedStyle(() => ({
    width: `${Math.min(100, Math.max(0, progressWidth.value))}%`,
  }));

  const metricItems = [
    {
      label: 'Available',
      value: stats.totalAvailable,
      color: COLORS.cyanLight,
      bg: 'rgba(6, 182, 212, 0.12)',
      border: 'rgba(56, 189, 248, 0.3)',
      icon: 'layers-outline' as const,
    },
    {
      label: 'Answered',
      value: stats.answered,
      color: COLORS.selectedLight,
      bg: 'rgba(139, 92, 246, 0.14)',
      border: 'rgba(167, 139, 250, 0.32)',
      icon: 'checkmark-done-outline' as const,
    },
    {
      label: 'Practiced',
      value: stats.practiced,
      color: COLORS.amberLight,
      bg: COLORS.amberBg,
      border: COLORS.amberBorder,
      icon: 'eye-outline' as const,
    },
    {
      label: 'Not Practiced',
      value: stats.notPracticed,
      color: COLORS.textSecondary,
      bg: COLORS.unansweredBg,
      border: COLORS.unansweredBorder,
      icon: 'ellipse-outline' as const,
    },
    {
      label: 'Correct',
      value: stats.correct,
      color: COLORS.correctLight,
      bg: COLORS.correctBg,
      border: COLORS.correctBorder,
      icon: 'checkmark-circle-outline' as const,
    },
    {
      label: 'Incorrect',
      value: stats.incorrect,
      color: COLORS.incorrectLight,
      bg: COLORS.incorrectBg,
      border: COLORS.incorrectBorder,
      icon: 'close-circle-outline' as const,
    },
    {
      label: 'Unanswered',
      value: stats.unanswered,
      color: COLORS.textSecondary,
      bg: COLORS.unansweredBg,
      border: COLORS.unansweredBorder,
      icon: 'hourglass-outline' as const,
    },
    {
      label: 'Avg Solve',
      value: stats.averageSolveTimeMs === null
        ? '—'
        : formatDuration(stats.averageSolveTimeMs),
      color: COLORS.cyanLight,
      bg: 'rgba(6, 182, 212, 0.12)',
      border: 'rgba(56, 189, 248, 0.3)',
      icon: 'time-outline' as const,
    },
  ];

  return (
    <Animated.View entering={FadeInDown.delay(80).duration(450)} style={[styles.card, SHADOWS.card]}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.cardTitle}>Overall Practice Progress</Text>
          <Text style={styles.cardSubtitle}>
            Saved on this device across all {stats.totalAvailable} available questions
          </Text>
        </View>
        <View style={styles.percentPill}>
          <Text style={styles.percentText}>{stats.completionPercentage.toFixed(1)}%</Text>
        </View>
      </View>

      {/* Animated Progress Bar */}
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, animatedBarStyle]} />
      </View>

      <View style={styles.subMetaRow}>
        <Text style={styles.subMetaText}>
          Completed: <Text style={styles.subMetaHighlight}>{stats.answered}/{stats.totalAvailable}</Text>
        </Text>
        <Text style={styles.subMetaText}>
          Accuracy: <Text style={styles.subMetaHighlight}>{stats.accuracyPercentage.toFixed(1)}%</Text>
        </Text>
      </View>

      {/* 5-Metric Grid */}
      <View style={styles.metricsGrid}>
        {metricItems.map((m) => (
          <View
            key={m.label}
            style={[
              styles.metricBox,
              { backgroundColor: m.bg, borderColor: m.border },
            ]}
          >
            <Ionicons name={m.icon} size={16} color={m.color} />
            <Text style={[styles.metricValue, { color: m.color }]}>{m.value}</Text>
            <Text style={styles.metricLabel}>{m.label}</Text>
          </View>
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.xl,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  cardTitle: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  cardSubtitle: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  percentPill: {
    backgroundColor: 'rgba(6, 182, 212, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.45)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  percentText: {
    color: COLORS.cyanLight,
    fontSize: 15,
    fontWeight: '800',
  },
  progressTrack: {
    height: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.15)',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.cyan,
    borderRadius: RADIUS.pill,
  },
  subMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  subMetaText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  subMetaHighlight: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  metricBox: {
    flexGrow: 1,
    flexBasis: '18%',
    minWidth: 92,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    gap: 4,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  metricLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
});
