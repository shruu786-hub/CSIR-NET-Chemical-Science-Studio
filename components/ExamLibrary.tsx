import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { COLORS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { ExamCatalogEntry, ExamSession } from '@/types/exam';
import { EXAM_CATALOG } from '@/utils/examCatalog';

interface ExamLibraryProps {
  selectedExamId: string;
  onSelectExam: (exam: ExamCatalogEntry) => void;
}

const SESSION_FILTERS: Array<'All sessions' | ExamSession> = [
  'All sessions',
  'June',
  'December',
  'November',
  'September',
];

export function ExamLibrary({ selectedExamId, onSelectExam }: ExamLibraryProps) {
  const [selectedYear, setSelectedYear] = useState<number | 'All'>('All');
  const [selectedSession, setSelectedSession] =
    useState<'All sessions' | ExamSession>('All sessions');

  const years = useMemo(
    () => ['All' as const, ...Array.from(new Set(EXAM_CATALOG.map((exam) => exam.year))).sort((a, b) => b - a)],
    []
  );
  const exams = useMemo(
    () =>
      EXAM_CATALOG.filter(
        (exam) =>
          (selectedYear === 'All' || exam.year === selectedYear) &&
          (selectedSession === 'All sessions' || exam.session === selectedSession)
      ),
    [selectedSession, selectedYear]
  );

  return (
    <View style={[styles.panel, SHADOWS.card]}>
      <View style={styles.headingRow}>
        <View style={styles.headingText}>
          <Text style={styles.title}>Exam Library</Text>
          <Text style={styles.subtitle}>
            Choose an exam session • June 2013–December 2025
          </Text>
        </View>
        <View style={styles.countPill}>
          <Text style={styles.countText}>{exams.length} exams</Text>
        </View>
      </View>

      <Text style={styles.filterLabel}>Year</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {years.map((year) => {
          const isActive = selectedYear === year;
          return (
            <Pressable
              key={year}
              onPress={() => setSelectedYear(year)}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
            >
              <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                {year}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.filterLabel}>Session</Text>
      <View style={styles.sessionFilters}>
        {SESSION_FILTERS.map((session) => {
          const isActive = selectedSession === session;
          return (
            <Pressable
              key={session}
              onPress={() => setSelectedSession(session)}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
            >
              <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                {session}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.examGrid}>
        {exams.map((exam) => {
          const selected = exam.id === selectedExamId;
          const hasRealQuestions =
            exam.id === '2025-june' || exam.id === '2024-dec';
          return (
            <Pressable
              key={exam.id}
              onPress={() => onSelectExam(exam)}
              style={({ pressed }) => [
                styles.examCard,
                selected && styles.examCardSelected,
                pressed && styles.examCardPressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`Start practice for ${exam.title}${exam.shift ? ` ${exam.shift}` : ''}`}
            >
              <View style={styles.examCardTop}>
                <View style={styles.examIcon}>
                  <Ionicons
                    name={hasRealQuestions ? 'library' : 'flask'}
                    size={17}
                    color={hasRealQuestions ? COLORS.cyanLight : COLORS.selectedLight}
                  />
                </View>
                <View style={styles.examTitleWrap}>
                  <Text style={styles.examTitle}>{exam.title}</Text>
                  {exam.shift ? <Text style={styles.examShift}>{exam.shift}</Text> : null}
                </View>
                <Ionicons
                  name={selected ? 'checkmark-circle' : 'arrow-forward-circle-outline'}
                  size={21}
                  color={selected ? COLORS.cyanLight : COLORS.textMuted}
                />
              </View>

              <View style={styles.examFooter}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: hasRealQuestions ? COLORS.correct : COLORS.amber },
                  ]}
                />
                <Text
                  style={[
                    styles.examStatus,
                    { color: hasRealQuestions ? COLORS.correctLight : COLORS.amberLight },
                  ]}
                >
                  {exam.id === '2025-june'
                    ? 'June 2025 question bank'
                    : exam.id === '2024-dec'
                      ? 'December 2024 question bank'
                      : 'Sample questions'}
                </Text>
                <Text style={styles.startText}>Practice now</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.disclaimer}>
        June 2025 and December 2024 use their actual question datasets. Other historical
        sessions currently reuse clearly labeled sample questions.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xxl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.xl,
    gap: SPACING.sm,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  headingText: {
    flex: 1,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 3,
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(6, 182, 212, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  countText: {
    color: COLORS.cyanLight,
    fontSize: 11,
    fontWeight: '800',
  },
  filterLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    marginTop: SPACING.xs,
  },
  filterRow: {
    gap: SPACING.xs,
    paddingRight: SPACING.sm,
  },
  sessionFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
  },
  filterChipActive: {
    borderColor: COLORS.selectedBorder,
    backgroundColor: COLORS.selectedBg,
  },
  filterText: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  filterTextActive: {
    color: COLORS.textPrimary,
  },
  examGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  examCard: {
    flexGrow: 1,
    flexBasis: '47%',
    minWidth: 220,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  examCardSelected: {
    borderColor: COLORS.cyanLight,
    backgroundColor: 'rgba(6, 182, 212, 0.08)',
  },
  examCardPressed: {
    opacity: 0.78,
  },
  examCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  examIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bgCardElevated,
  },
  examTitleWrap: {
    flex: 1,
  },
  examTitle: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  examShift: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
  },
  examFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  examStatus: {
    flex: 1,
    fontSize: 10,
    fontWeight: '700',
  },
  startText: {
    color: COLORS.cyanLight,
    fontSize: 10,
    fontWeight: '800',
  },
  disclaimer: {
    color: COLORS.textMuted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: SPACING.xs,
  },
});
