import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { PhysicalMeasurement, WellnessAssessment } from '@/types';

export default function WellnessScreen() {
  const router = useRouter();
  const { wellnessCase, setIsAdminMode, user } = useApp();

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CHARTS' | 'TIMELINE'>('OVERVIEW');
  const [selectedMetric, setSelectedMetric] = useState<'Weight' | 'Flexibility' | 'Stress' | 'Energy'>('Weight');
  const [timeRange, setTimeRange] = useState<'1M' | '3M' | '6M' | '1Y' | 'ALL'>('ALL');
  const [selectedAssessment, setSelectedAssessment] = useState<WellnessAssessment | null>(null);

  if (!wellnessCase || wellnessCase.assessments.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-dislike-outline" size={48} color={Palette.charcoalLight} />
          <Text style={styles.emptyTitle}>No Wellness Case Recorded Yet</Text>
          <Text style={styles.emptySub}>
            Your therapist will record your initial physical, posture, and mental wellness assessment during your first 1-on-1 or studio session.
          </Text>
          <Pressable style={styles.therapistBtn} onPress={() => setIsAdminMode(true)}>
            <Ionicons name="key-outline" size={16} color={Palette.pureWhite} />
            <Text style={styles.therapistBtnText}>Switch to Therapist Mode to Log Assessment</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const assessments = wellnessCase.assessments;
  const initialAsm = assessments[0];
  const latestAsm = assessments[assessments.length - 1];

  // Helper getters
  const getMeasurementVal = (asm: WellnessAssessment, metricName: string): number => {
    const found = asm.measurements.find((m) => m.name === metricName);
    if (found) return found.value;
    if (metricName === 'Stress') return asm.checkIn.stress;
    if (metricName === 'Energy') return asm.checkIn.energy;
    return 0;
  };

  const initialWeight = getMeasurementVal(initialAsm, 'Weight');
  const latestWeight = getMeasurementVal(latestAsm, 'Weight');
  const weightDiff = (latestWeight - initialWeight).toFixed(1);

  const initialFlex = getMeasurementVal(initialAsm, 'Flexibility');
  const latestFlex = getMeasurementVal(latestAsm, 'Flexibility');

  const initialStress = initialAsm.checkIn.stress;
  const latestStress = latestAsm.checkIn.stress;

  const initialEnergy = initialAsm.checkIn.energy;
  const latestEnergy = latestAsm.checkIn.energy;

  // Chart dataset for selected metric
  const chartData = assessments.map((asm) => {
    let val = 0;
    if (selectedMetric === 'Weight') val = getMeasurementVal(asm, 'Weight');
    else if (selectedMetric === 'Flexibility') val = getMeasurementVal(asm, 'Flexibility');
    else if (selectedMetric === 'Stress') val = asm.checkIn.stress;
    else if (selectedMetric === 'Energy') val = asm.checkIn.energy;
    return {
      date: asm.date.split('-').slice(1).join('/'),
      val,
    };
  });

  const maxVal = Math.max(...chartData.map((d) => d.val), 10);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header Title & Security Notice */}
        <View style={styles.header}>
          <View>
            <View style={styles.securityTagRow}>
              <Ionicons name="lock-closed" size={12} color={Palette.mutedSage} />
              <Text style={styles.securityTagText}>ENCRYPTED PRIVATE HEALTH RECORD</Text>
            </View>
            <Text style={styles.title}>My Wellness Journey</Text>
          </View>

          <Pressable onPress={() => setIsAdminMode(true)} style={styles.therapistIconBadge}>
            <Ionicons name="clipboard-outline" size={18} color={Palette.mutedSage} />
          </Pressable>
        </View>

        {/* Therapist Case Card */}
        <View style={styles.caseCard}>
          <View style={styles.therapistHeader}>
            <Image source={{ uri: wellnessCase.therapistAvatar }} style={styles.therapistAvatar} />
            <View style={styles.therapistDetails}>
              <Text style={styles.therapistName}>{wellnessCase.therapistName}</Text>
              <Text style={styles.therapistRole}>{wellnessCase.therapistRole}</Text>
              <Text style={styles.caseDate}>Case Started: {wellnessCase.startDate}</Text>
            </View>
          </View>

          <View style={styles.goalsBox}>
            <Text style={styles.goalsTitle}>THERAPY GOALS</Text>
            {wellnessCase.mainGoals.map((goal, idx) => (
              <View key={idx} style={styles.goalRow}>
                <Ionicons name="checkmark-circle" size={14} color={Palette.mutedSage} />
                <Text style={styles.goalText}>{goal}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Sub Navigation Bar */}
        <View style={styles.navBar}>
          <Pressable
            style={[styles.navBtn, activeTab === 'OVERVIEW' && styles.activeNavBtn]}
            onPress={() => setActiveTab('OVERVIEW')}>
            <Text style={[styles.navText, activeTab === 'OVERVIEW' && styles.activeNavText]}>
              Overview
            </Text>
          </Pressable>

          <Pressable
            style={[styles.navBtn, activeTab === 'CHARTS' && styles.activeNavBtn]}
            onPress={() => setActiveTab('CHARTS')}>
            <Text style={[styles.navText, activeTab === 'CHARTS' && styles.activeNavText]}>
              Progress Charts
            </Text>
          </Pressable>

          <Pressable
            style={[styles.navBtn, activeTab === 'TIMELINE' && styles.activeNavBtn]}
            onPress={() => setActiveTab('TIMELINE')}>
            <Text style={[styles.navText, activeTab === 'TIMELINE' && styles.activeNavText]}>
              Timeline ({assessments.length})
            </Text>
          </Pressable>
        </View>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'OVERVIEW' && (
          <View style={styles.tabContent}>
            {/* Key Metrics Grid */}
            <Text style={styles.sectionHeader}>CURRENT PROGRESS</Text>
            <View style={styles.metricsGrid}>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Weight</Text>
                <Text style={styles.metricVal}>{latestWeight} kg</Text>
                <View style={styles.diffBadge}>
                  <Ionicons name="arrow-down" size={12} color={Palette.mutedSage} />
                  <Text style={styles.diffText}>{Math.abs(Number(weightDiff))} kg since start</Text>
                </View>
              </View>

              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Flexibility Score</Text>
                <Text style={styles.metricVal}>{latestFlex} / 100</Text>
                <View style={styles.diffBadge}>
                  <Ionicons name="arrow-up" size={12} color={Palette.mutedSage} />
                  <Text style={styles.diffText}>+{latestFlex - initialFlex} points gain</Text>
                </View>
              </View>

              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Stress Level</Text>
                <Text style={styles.metricVal}>{latestStress} / 10</Text>
                <View style={styles.diffBadge}>
                  <Ionicons name="arrow-down" size={12} color={Palette.mutedSage} />
                  <Text style={styles.diffText}>{initialStress - latestStress} pts reduced</Text>
                </View>
              </View>

              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Energy Level</Text>
                <Text style={styles.metricVal}>{latestEnergy} / 10</Text>
                <View style={styles.diffBadge}>
                  <Ionicons name="arrow-up" size={12} color={Palette.mutedSage} />
                  <Text style={styles.diffText}>+{latestEnergy - initialEnergy} pts boost</Text>
                </View>
              </View>
            </View>

            {/* "WHERE I STARTED" VS "NOW" CARD */}
            <View style={styles.comparisonCard}>
              <View style={styles.compHeader}>
                <Ionicons name="compass-outline" size={20} color={Palette.mutedSage} />
                <Text style={styles.compTitle}>Where I Started vs Now</Text>
              </View>

              <View style={styles.compTable}>
                <View style={styles.compTableRowHeader}>
                  <Text style={[styles.compCol, styles.colMetric]}>METRIC</Text>
                  <Text style={[styles.compCol, styles.colVal]}>START ({initialAsm.date})</Text>
                  <Text style={[styles.compCol, styles.colVal]}>NOW ({latestAsm.date})</Text>
                </View>

                <View style={styles.compTableRow}>
                  <Text style={[styles.compCol, styles.colMetric]}>Weight</Text>
                  <Text style={[styles.compCol, styles.colVal]}>{initialWeight} kg</Text>
                  <Text style={[styles.compCol, styles.colVal, styles.highlightVal]}>
                    {latestWeight} kg
                  </Text>
                </View>

                <View style={styles.compTableRow}>
                  <Text style={[styles.compCol, styles.colMetric]}>Flexibility</Text>
                  <Text style={[styles.compCol, styles.colVal]}>{initialFlex}</Text>
                  <Text style={[styles.compCol, styles.colVal, styles.highlightVal]}>
                    {latestFlex}
                  </Text>
                </View>

                <View style={styles.compTableRow}>
                  <Text style={[styles.compCol, styles.colMetric]}>Energy</Text>
                  <Text style={[styles.compCol, styles.colVal]}>{initialEnergy}/10</Text>
                  <Text style={[styles.compCol, styles.colVal, styles.highlightVal]}>
                    {latestEnergy}/10
                  </Text>
                </View>

                <View style={styles.compTableRow}>
                  <Text style={[styles.compCol, styles.colMetric]}>Stress</Text>
                  <Text style={[styles.compCol, styles.colVal]}>{initialStress}/10</Text>
                  <Text style={[styles.compCol, styles.colVal, styles.highlightVal]}>
                    {latestStress}/10
                  </Text>
                </View>

                <View style={styles.compTableRow}>
                  <Text style={[styles.compCol, styles.colMetric]}>Sleep Depth</Text>
                  <Text style={[styles.compCol, styles.colVal]}>{initialAsm.checkIn.sleepQuality}/10</Text>
                  <Text style={[styles.compCol, styles.colVal, styles.highlightVal]}>
                    {latestAsm.checkIn.sleepQuality}/10
                  </Text>
                </View>
              </View>

              <Pressable style={styles.historyBtn} onPress={() => setActiveTab('TIMELINE')}>
                <Text style={styles.historyBtnText}>View Full Assessment History</Text>
                <Ionicons name="arrow-forward" size={14} color={Palette.mutedSage} />
              </Pressable>
            </View>

            {/* Latest Therapist Observation */}
            {latestAsm.therapistNote && (
              <View style={styles.noteCard}>
                <View style={styles.noteHeader}>
                  <Ionicons name="chatbox-ellipses-outline" size={18} color={Palette.mutedSage} />
                  <Text style={styles.noteTitle}>Latest Therapist Notes ({latestAsm.date})</Text>
                </View>
                <Text style={styles.noteBody}>"{latestAsm.therapistNote.observations}"</Text>
                <Text style={styles.recommendationText}>
                  <Text style={styles.bold}>Recommendation:</Text> {latestAsm.therapistNote.recommendations}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* TAB 2: PROGRESS CHARTS */}
        {activeTab === 'CHARTS' && (
          <View style={styles.tabContent}>
            {/* Metric Selector Pills */}
            <View style={styles.pillSelectorRow}>
              {(['Weight', 'Flexibility', 'Stress', 'Energy'] as const).map((m) => (
                <Pressable
                  key={m}
                  style={[styles.metricPill, selectedMetric === m && styles.selectedMetricPill]}
                  onPress={() => setSelectedMetric(m)}>
                  <Text style={[styles.metricPillText, selectedMetric === m && styles.selectedMetricPillText]}>
                    {m}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Date Filter Range */}
            <View style={styles.timeRangeRow}>
              {(['1M', '3M', '6M', '1Y', 'ALL'] as const).map((t) => (
                <Pressable
                  key={t}
                  style={[styles.timeBtn, timeRange === t && styles.activeTimeBtn]}
                  onPress={() => setTimeRange(t)}>
                  <Text style={[styles.timeText, timeRange === t && styles.activeTimeText]}>
                    {t}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Chart Visualizer */}
            <View style={styles.chartContainer}>
              <Text style={styles.chartHeaderTitle}>
                {selectedMetric} Trend ({assessments.length} Record Entries)
              </Text>

              <View style={styles.barsArea}>
                {chartData.map((dataPoint, idx) => {
                  const barHeightPercent = Math.min(100, Math.max(15, (dataPoint.val / maxVal) * 100));
                  return (
                    <View key={idx} style={styles.barCol}>
                      <Text style={styles.barValText}>{dataPoint.val}</Text>
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, { height: `${barHeightPercent}%` }]} />
                      </View>
                      <Text style={styles.barDateText}>{dataPoint.date}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        )}

        {/* TAB 3: TIMELINE & HISTORY */}
        {activeTab === 'TIMELINE' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionHeader}>PERMANENT ASSESSMENT TIMELINE</Text>

            <View style={styles.timelineList}>
              {assessments.map((asm, idx) => (
                <Pressable
                  key={asm.id}
                  style={styles.timelineItem}
                  onPress={() => setSelectedAssessment(asm)}>
                  <View style={styles.timelineNodeContainer}>
                    <View style={styles.nodeCircle}>
                      <Text style={styles.nodeNum}>{idx + 1}</Text>
                    </View>
                    {idx < assessments.length - 1 && <View style={styles.timelineLine} />}
                  </View>

                  <View style={styles.timelineCard}>
                    <View style={styles.timelineCardHeader}>
                      <View style={styles.typeBadge}>
                        <Text style={styles.typeBadgeText}>{asm.type} Assessment</Text>
                      </View>
                      <Text style={styles.timelineDate}>{asm.date}</Text>
                    </View>

                    <Text style={styles.timelineTherapist}>Therapist: {asm.therapistName}</Text>

                    <View style={styles.timelineSummaryRow}>
                      <Text style={styles.timelineSummaryText}>
                        Weight: {getMeasurementVal(asm, 'Weight')}kg • Stress: {asm.checkIn.stress}/10 • Flexibility: {getMeasurementVal(asm, 'Flexibility')}
                      </Text>
                      <Ionicons name="chevron-forward" size={16} color={Palette.mutedSage} />
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Data Retention Notice */}
        <View style={styles.retentionNoticeBox}>
          <Ionicons name="shield-checkmark-outline" size={18} color={Palette.mutedSage} />
          <Text style={styles.retentionText}>
            Your health records & wellness assessments are stored permanently according to our privacy policy, even if your studio membership pass expires.
          </Text>
        </View>
      </ScrollView>

      {/* Detailed Assessment Modal */}
      {selectedAssessment && (
        <Modal
          visible={!!selectedAssessment}
          transparent
          animationType="slide"
          onRequestClose={() => setSelectedAssessment(null)}>
          <View style={styles.modalBackdrop}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View style={{ gap: 2 }}>
                  <Text style={styles.modalTitle}>{selectedAssessment.type} Assessment Details</Text>
                  <Text style={styles.modalDate}>Date: {selectedAssessment.date} • Therapist: {selectedAssessment.therapistName}</Text>
                </View>
                <Pressable onPress={() => setSelectedAssessment(null)}>
                  <Ionicons name="close-circle" size={24} color={Palette.charcoalMuted} />
                </Pressable>
              </View>

              <ScrollView contentContainerStyle={styles.modalScroll} showsVerticalScrollIndicator={false}>
                {/* Physical Measurements */}
                <Text style={styles.modalSectionTitle}>PHYSICAL MEASUREMENTS</Text>
                <View style={styles.measurementGrid}>
                  {selectedAssessment.measurements.map((m) => (
                    <View key={m.id} style={styles.mItemCard}>
                      <Text style={styles.mName}>{m.name}</Text>
                      <Text style={styles.mVal}>{m.value} {m.unit}</Text>
                    </View>
                  ))}
                </View>

                {/* Mental Check-In */}
                <Text style={styles.modalSectionTitle}>MENTAL & EMOTIONAL WELLNESS</Text>
                <View style={styles.checkInBox}>
                  <View style={styles.checkInRow}>
                    <Text style={styles.checkInLabel}>Stress Level</Text>
                    <Text style={styles.checkInVal}>{selectedAssessment.checkIn.stress} / 10</Text>
                  </View>
                  <View style={styles.checkInRow}>
                    <Text style={styles.checkInLabel}>Energy Level</Text>
                    <Text style={styles.checkInVal}>{selectedAssessment.checkIn.energy} / 10</Text>
                  </View>
                  <View style={styles.checkInRow}>
                    <Text style={styles.checkInLabel}>Sleep Quality</Text>
                    <Text style={styles.checkInVal}>{selectedAssessment.checkIn.sleepQuality} / 10</Text>
                  </View>
                  <View style={styles.checkInRow}>
                    <Text style={styles.checkInLabel}>Mood & Well-being</Text>
                    <Text style={styles.checkInVal}>{selectedAssessment.checkIn.mood} / 10</Text>
                  </View>
                </View>

                {/* Therapist Notes */}
                {selectedAssessment.therapistNote && (
                  <>
                    <Text style={styles.modalSectionTitle}>THERAPIST ASSESSMENT & ADVICE</Text>
                    <View style={styles.modalNoteCard}>
                      <Text style={styles.obsLabel}>Observations:</Text>
                      <Text style={styles.obsBody}>{selectedAssessment.therapistNote.observations}</Text>

                      <Text style={[styles.obsLabel, { marginTop: 8 }]}>Recommendations:</Text>
                      <Text style={styles.obsBody}>{selectedAssessment.therapistNote.recommendations}</Text>
                    </View>
                  </>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.warmIvory,
  },
  scrollContent: {
    padding: Spacing.four,
    gap: Spacing.four,
    paddingBottom: Spacing.six,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  securityTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  securityTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.mutedSage,
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  therapistIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.softBeige,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  caseCard: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    gap: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    ...Shadows,
  },
  therapistHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  therapistAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: Palette.mutedSage,
  },
  therapistDetails: {
    gap: 2,
  },
  therapistName: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  therapistRole: {
    fontSize: 12,
    color: Palette.mutedSage,
    fontWeight: '600',
  },
  caseDate: {
    fontSize: 11,
    color: Palette.charcoalLight,
  },
  goalsBox: {
    backgroundColor: Palette.softBeige,
    padding: Spacing.three,
    borderRadius: BorderRadius.lg,
    gap: 6,
  },
  goalsTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.deepCharcoal,
    letterSpacing: 0.8,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  goalText: {
    fontSize: 12,
    color: Palette.deepCharcoal,
  },
  navBar: {
    flexDirection: 'row',
    backgroundColor: Palette.softBeige,
    borderRadius: BorderRadius.full,
    padding: 3,
  },
  navBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: BorderRadius.full,
  },
  activeNavBtn: {
    backgroundColor: Palette.pureWhite,
    ...Shadows,
  },
  navText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.charcoalMuted,
  },
  activeNavText: {
    color: Palette.deepCharcoal,
  },
  tabContent: {
    gap: Spacing.four,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.mutedSage,
    letterSpacing: 1.2,
    marginLeft: 4,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  metricCard: {
    width: '48%',
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    gap: 4,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    ...Shadows,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.charcoalMuted,
    textTransform: 'uppercase',
  },
  metricVal: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  diffBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 2,
  },
  diffText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.mutedSage,
  },
  comparisonCard: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    gap: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    ...Shadows,
  },
  compHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  compTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  compTable: {
    gap: 8,
  },
  compTableRowHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Palette.borderSand,
    paddingBottom: 6,
  },
  compTableRow: {
    flexDirection: 'row',
    paddingVertical: 4,
  },
  compCol: {
    fontSize: 12,
    color: Palette.charcoalMuted,
  },
  colMetric: {
    flex: 1.5,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  colVal: {
    flex: 1,
    textAlign: 'center',
  },
  highlightVal: {
    fontWeight: '800',
    color: Palette.mutedSage,
  },
  historyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Palette.borderSand,
  },
  historyBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.mutedSage,
  },
  noteCard: {
    backgroundColor: Palette.softBeige,
    borderRadius: BorderRadius.lg,
    padding: Spacing.four,
    gap: Spacing.two,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  noteTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  noteBody: {
    fontSize: 13,
    fontStyle: 'italic',
    color: Palette.deepCharcoal,
    lineHeight: 18,
  },
  recommendationText: {
    fontSize: 12,
    color: Palette.charcoalMuted,
    lineHeight: 17,
  },
  bold: {
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  pillSelectorRow: {
    flexDirection: 'row',
    gap: 8,
  },
  metricPill: {
    backgroundColor: Palette.pureWhite,
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  selectedMetricPill: {
    backgroundColor: Palette.mutedSage,
    borderColor: Palette.mutedSage,
  },
  metricPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  selectedMetricPillText: {
    color: Palette.pureWhite,
  },
  timeRangeRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  timeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  activeTimeBtn: {
    backgroundColor: Palette.mutedSage,
  },
  timeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.charcoalMuted,
  },
  activeTimeText: {
    color: Palette.pureWhite,
  },
  chartContainer: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    gap: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    ...Shadows,
  },
  chartHeaderTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Palette.deepCharcoal,
    textAlign: 'center',
  },
  barsArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 180,
    paddingTop: Spacing.two,
  },
  barCol: {
    alignItems: 'center',
    gap: 6,
    height: '100%',
    justifyContent: 'flex-end',
  },
  barValText: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  barTrack: {
    width: 24,
    height: 120,
    backgroundColor: Palette.softBeige,
    borderRadius: BorderRadius.md,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    backgroundColor: Palette.mutedSage,
    borderRadius: BorderRadius.md,
    width: '100%',
  },
  barDateText: {
    fontSize: 10,
    color: Palette.charcoalMuted,
  },
  timelineList: {
    gap: 0,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  timelineNodeContainer: {
    alignItems: 'center',
    width: 32,
  },
  nodeCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.mutedSage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeNum: {
    fontSize: 12,
    fontWeight: '800',
    color: Palette.pureWhite,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: Palette.borderSand,
    marginVertical: 4,
  },
  timelineCard: {
    flex: 1,
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    gap: 4,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    marginBottom: Spacing.three,
    ...Shadows,
  },
  timelineCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typeBadge: {
    backgroundColor: Palette.softBeige,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  timelineDate: {
    fontSize: 11,
    color: Palette.charcoalLight,
  },
  timelineTherapist: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  timelineSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  timelineSummaryText: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  retentionNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Palette.softBeige,
    padding: Spacing.three,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  retentionText: {
    flex: 1,
    fontSize: 11,
    color: Palette.charcoalMuted,
    lineHeight: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.five,
    gap: Spacing.three,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  emptySub: {
    fontSize: 13,
    color: Palette.charcoalMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  therapistBtn: {
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: Spacing.two,
  },
  therapistBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Palette.warmIvory,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.four,
    maxHeight: '85%',
    gap: Spacing.three,
    ...Shadows,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  modalDate: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  modalScroll: {
    gap: Spacing.three,
    paddingBottom: Spacing.four,
  },
  modalSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.mutedSage,
    letterSpacing: 0.8,
    marginTop: Spacing.one,
  },
  measurementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  mItemCard: {
    width: '48%',
    backgroundColor: Palette.pureWhite,
    padding: Spacing.three,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    gap: 2,
  },
  mName: {
    fontSize: 11,
    color: Palette.charcoalMuted,
  },
  mVal: {
    fontSize: 14,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  checkInBox: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.md,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    gap: 6,
  },
  checkInRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  checkInLabel: {
    fontSize: 12,
    color: Palette.charcoalMuted,
  },
  checkInVal: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  modalNoteCard: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.md,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  obsLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.mutedSage,
  },
  obsBody: {
    fontSize: 12,
    color: Palette.deepCharcoal,
    lineHeight: 17,
  },
});
