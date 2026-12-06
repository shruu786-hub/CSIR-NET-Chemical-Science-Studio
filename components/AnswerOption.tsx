import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { QuestionOption } from '@/types/question';
import { FormattedText } from './FormattedText';

export type OptionVisualState =
  | 'default'
  | 'selected'
  | 'correct'
  | 'incorrect'
  | 'disabled';

interface AnswerOptionProps {
  option: QuestionOption;
  visualState: OptionVisualState;
  disabled: boolean;
  onSelect: (optionNumber: number) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function AnswerOption({
  option,
  visualState,
  disabled,
  onSelect,
}: AnswerOptionProps) {
  const scale = useSharedValue(1);
  const shakeX = useSharedValue(0);
  const hovered = useSharedValue(0);

  useEffect(() => {
    if (visualState === 'selected') {
      scale.value = withSequence(
        withSpring(1.015, { damping: 14, stiffness: 260 }),
        withSpring(1, { damping: 16, stiffness: 220 })
      );
    } else if (visualState === 'correct') {
      scale.value = withSequence(
        withSpring(1.02, { damping: 12, stiffness: 280 }),
        withSpring(1, { damping: 15, stiffness: 220 })
      );
    } else if (visualState === 'incorrect') {
      shakeX.value = withSequence(
        withTiming(-6, { duration: 55 }),
        withTiming(6, { duration: 55 }),
        withTiming(-4, { duration: 55 }),
        withTiming(4, { duration: 55 }),
        withTiming(0, { duration: 55 })
      );
    }
  }, [visualState, scale, shakeX]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateX: shakeX.value },
      { translateY: hovered.value === 1 && !disabled ? -1.5 : 0 },
    ],
  }));

  const getPalette = () => {
    switch (visualState) {
      case 'correct':
        return {
          bg: COLORS.correctBg,
          border: COLORS.correctBorder,
          badgeBg: COLORS.correct,
          badgeText: '#041E14',
          textColor: COLORS.textPrimary,
          icon: 'checkmark-circle' as const,
          iconColor: COLORS.correctLight,
          tag: 'Correct Answer',
        };
      case 'incorrect':
        return {
          bg: COLORS.incorrectBg,
          border: COLORS.incorrectBorder,
          badgeBg: COLORS.incorrect,
          badgeText: '#FFFFFF',
          textColor: COLORS.textPrimary,
          icon: 'close-circle' as const,
          iconColor: COLORS.incorrectLight,
          tag: 'Your Choice',
        };
      case 'selected':
        return {
          bg: COLORS.selectedBg,
          border: COLORS.selectedBorder,
          badgeBg: COLORS.selected,
          badgeText: '#FFFFFF',
          textColor: COLORS.textPrimary,
          icon: 'radio-button-on' as const,
          iconColor: COLORS.selectedLight,
          tag: 'Selected',
        };
      case 'disabled':
        return {
          bg: 'rgba(15, 23, 42, 0.45)',
          border: COLORS.borderMuted,
          badgeBg: COLORS.unanswered,
          badgeText: COLORS.textMuted,
          textColor: COLORS.textMuted,
          icon: null,
          iconColor: COLORS.textMuted,
          tag: null,
        };
      default:
        return {
          bg: COLORS.bgCardElevated,
          border: COLORS.borderMuted,
          badgeBg: 'rgba(51, 65, 85, 0.8)',
          badgeText: COLORS.textSecondary,
          textColor: COLORS.textPrimary,
          icon: 'radio-button-off' as const,
          iconColor: COLORS.textDim,
          tag: null,
        };
    }
  };

  const palette = getPalette();
  const letter = OPTION_LETTERS[option.option - 1] ?? String(option.option);

  return (
    <AnimatedPressable
      onPress={() => !disabled && onSelect(option.option)}
      disabled={disabled}
      onHoverIn={() => {
        hovered.value = 1;
      }}
      onHoverOut={() => {
        hovered.value = 0;
      }}
      style={[
        styles.container,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
        animatedContainerStyle,
        Platform.OS === 'web' && !disabled ? { cursor: 'pointer' as any } : undefined,
      ]}
      accessibilityRole="radio"
      accessibilityState={{
        selected: visualState === 'selected' || visualState === 'correct',
        disabled,
      }}
      accessibilityLabel={`Option ${option.option}: ${option.text}`}
    >
      <View style={[styles.indexBadge, { backgroundColor: palette.badgeBg }]}>
        <Text style={[styles.indexBadgeText, { color: palette.badgeText }]}>
          {option.option}
        </Text>
      </View>

      <View style={styles.textWrapper}>
        <View style={styles.metaLine}>
          <Text style={styles.optionCode}>Option ({letter})</Text>
          {palette.tag ? (
            <View
              style={[
                styles.statusTag,
                { borderColor: palette.border, backgroundColor: 'rgba(8, 12, 26, 0.45)' },
              ]}
            >
              <Text style={[styles.statusTagText, { color: palette.iconColor }]}>
                {palette.tag}
              </Text>
            </View>
          ) : null}
        </View>
        <FormattedText
          text={option.text}
          html={option.html}
          style={[styles.optionText, { color: palette.textColor }]}
          baseFontSize={15}
        />
      </View>

      {palette.icon ? (
        <Ionicons
          name={palette.icon}
          size={22}
          color={palette.iconColor}
          style={styles.trailingIcon}
        />
      ) : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  indexBadge: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexBadgeText: {
    fontSize: 14,
    fontWeight: '800',
  },
  textWrapper: {
    flex: 1,
    gap: 4,
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  optionCode: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  statusTagText: {
    fontSize: 10,
    fontWeight: '700',
  },
  optionText: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500',
  },
  trailingIcon: {
    marginLeft: 4,
  },
});
