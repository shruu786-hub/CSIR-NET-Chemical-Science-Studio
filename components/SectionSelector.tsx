import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { COLORS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { SectionProgressStats } from '@/types/question';

interface SectionSelectorProps {
  sectionsProgress: SectionProgressStats[];
  onSelectSection: (startQuestionNumber: number) => void;
}

export function SectionSelector({
  sectionsProgress,
  onSelectSection,
}: SectionSelectorProps) {
  return (
    <Animated.View entering={FadeInDown.delay(140).duration(450)} style={styles.container}>
      <View style={styles.sectionHeader}>
        <Text style={styles.heading}>Section-Wise Practice</Text>
        <Text style={styles.subheading}>Jump directly into any examination part</Text>
      </View>

      <View style={styles.cardsContainer}>
        {sectionsProgress.map((item) => {
          const { section } = item;
          return (
            <Pressable
              key={section.id}
              onPress={() => onSelectSection(section.startQuestion)}
              style={({ pressed, hovered }: any) => [
                styles.sectionCard,
                SHADOWS.card,
                hovered && styles.sectionCardHover,
                pressed && styles.sectionCardPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Practice ${section.label}`}
            >
              <View style={styles.topRow}>
                <LinearGradient
                  colors={section.gradientColors}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.pillBadge}
                >
                  <Text style={styles.pillBadgeText}>{section.shortLabel}</Text>
                </LinearGradient>

                <Text style={styles.rangeText}>
                  Q{section.startQuestion}–Q{section.endQuestion} ({section.totalQuestions} Qs)
                </Text>
              </View>

              <Text style={styles.sectionTitle}>{section.label}</Text>

              {/* Mini Progress Bar */}
              <View style={styles.miniTrack}>
                <View
                  style={[
                    styles.miniFill,
                    {
                      width: `${item.completionPercentage}%`,
                      backgroundColor: section.accentColor,
                    },
                  ]}
                />
              </View>

              <View style={styles.statsFooter}>
                <View style={styles.statChips}>
                  <Text style={styles.statText}>
                    Completed: <Text style={styles.statBold}>{item.answered}/{item.total}</Text>
                  </Text>
                  <Text style={[styles.statText, { color: COLORS.amberLight }]}>
                    Practiced: <Text style={styles.statBold}>{item.practiced}</Text>
                  </Text>
                  <Text style={[styles.statText, { color: COLORS.correctLight }]}>
                    ✓ {item.correct}
                  </Text>
                  <Text style={[styles.statText, { color: COLORS.incorrectLight }]}>
                    ✕ {item.incorrect}
                  </Text>
                </View>

                <View style={styles.goButton}>
                  <Text style={[styles.goButtonText, { color: section.accentColor }]}>
                    Practice
                  </Text>
                  <Ionicons name="arrow-forward" size={14} color={section.accentColor} />
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    marginBottom: SPACING.md,
  },
  heading: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  subheading: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  cardsContainer: {
    gap: SPACING.md,
  },
  sectionCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    ...(Platform.OS === 'web'
      ? {
          cursor: 'pointer' as any,
          transitionProperty: 'transform, border-color',
          transitionDuration: '180ms',
        }
      : {}),
  },
  sectionCardHover: {
    borderColor: COLORS.borderActive,
    transform: [{ translateY: -2 }],
  },
  sectionCardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  pillBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  pillBadgeText: {
    color: COLORS.textPrimary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  rangeText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  miniTrack: {
    height: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  miniFill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
  statsFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.md,
  },
  statText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  statBold: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  goButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  goButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
