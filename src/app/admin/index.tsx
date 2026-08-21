import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Shadows, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { NoteVisibility, ProductCategory, YogaCategory } from '@/types';

export default function AdminScreen() {
  const router = useRouter();
  const {
    products,
    addProduct,
    deleteProduct,
    orders,
    updateOrderStatus,
    classes,
    addClass,
    deleteClass,
    revenueTotal,
    user,
    wellnessCase,
    addWellnessAssessment,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'classes' | 'cases'>('overview');

  // Product Form Modal State
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<ProductCategory>('Mats');
  const [pPrice, setPPrice] = useState('1999');
  const [pStock, setPStock] = useState('20');
  const [pDesc, setPDesc] = useState('');

  // Class Form Modal State
  const [showAddClass, setShowAddClass] = useState(false);
  const [cTitle, setCTitle] = useState('');
  const [cType, setCType] = useState<'Group' | '1-on-1'>('Group');
  const [cCategory, setCCategory] = useState<YogaCategory>('Vinyasa');
  const [cTime, setCTime] = useState('08:00 AM - 09:00 AM');
  const [cSeats, setCSeats] = useState('15');

  // Therapist Assessment Modal State
  const [showLogAssessment, setShowLogAssessment] = useState(false);
  const [asmType, setAsmType] = useState<'Initial' | 'Follow-up'>('Follow-up');
  const [weightVal, setWeightVal] = useState('71.5');
  const [flexVal, setFlexVal] = useState('64');
  const [stressVal, setStressVal] = useState('4');
  const [energyVal, setEnergyVal] = useState('8');
  const [sleepVal, setSleepVal] = useState('8');
  const [obsVal, setObsVal] = useState('Client lumbar flexibility increased by 3cm. Posture alignment steady.');
  const [recomVal, setRecomVal] = useState('Maintain current daily Vinyasa practice + 10 mins meditation.');
  const [visibilityVal, setVisibilityVal] = useState<NoteVisibility>('UserAndTherapist');

  const handleCreateProduct = async () => {
    if (!pName.trim()) return;
    await addProduct({
      name: pName.trim(),
      category: pCategory,
      price: parseFloat(pPrice) || 999,
      stock: parseInt(pStock, 10) || 10,
      inStock: true,
      description: pDesc.trim() || 'Studio official equipment',
      imageUrl: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&q=80&w=600',
      rating: 5.0,
    });
    setShowAddProduct(false);
    setPName('');
    setPDesc('');
  };

  const handleCreateClass = async () => {
    if (!cTitle.trim()) return;
    await addClass({
      title: cTitle.trim(),
      classType: cType,
      category: cCategory,
      instructorId: 'inst-1',
      instructorName: 'Aarav Mehta',
      instructorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
      date: '2026-08-25',
      displayDate: 'Aug 25, 08:00 AM',
      time: cTime,
      durationMinutes: 60,
      level: 'All Levels',
      availableSeats: parseInt(cSeats, 10) || 15,
      totalSeats: parseInt(cSeats, 10) || 15,
      location: 'Astra Yoga Studio Shala 1',
      description: 'Scheduled studio session created by admin.',
      imageUrl: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=800',
      priceDisplay: cType === 'Group' ? 'Free with Group Plan' : '1-on-1 Plan',
    });
    setShowAddClass(false);
    setCTitle('');
  };

  const handleSaveAssessment = async () => {
    await addWellnessAssessment(
      [
        { name: 'Weight', value: parseFloat(weightVal) || 72, unit: 'kg', recordedBy: 'Priya Sharma' },
        { name: 'Flexibility', value: parseFloat(flexVal) || 60, unit: 'score (1-100)', recordedBy: 'Priya Sharma' },
      ],
      {
        stress: parseInt(stressVal, 10) || 5,
        energy: parseInt(energyVal, 10) || 7,
        sleepQuality: parseInt(sleepVal, 10) || 8,
        mood: 8,
        overallWellbeing: 8,
      },
      {
        therapistId: 'inst-1',
        therapistName: 'Priya Sharma',
        observations: obsVal,
        recommendations: recomVal,
        followUpPlan: 'Next review in 30 days',
        visibility: visibilityVal,
      },
      asmType
    );
    setShowLogAssessment(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Admin Top Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color={Palette.deepCharcoal} />
          </Pressable>
          <View>
            <Text style={styles.title}>Studio & Therapy Portal</Text>
            <Text style={styles.subtitle}>Owner & Therapist Operations</Text>
          </View>
        </View>

        <View style={styles.adminBadge}>
          <Ionicons name="shield-checkmark" size={14} color={Palette.pureWhite} />
          <Text style={styles.adminBadgeText}>ADMIN / THERAPIST</Text>
        </View>
      </View>

      {/* Admin Tab Switcher */}
      <View style={styles.tabBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
          <Pressable
            style={[styles.tabItem, activeTab === 'overview' && styles.activeTabItem]}
            onPress={() => setActiveTab('overview')}>
            <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>
              Overview
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tabItem, activeTab === 'cases' && styles.activeTabItem]}
            onPress={() => setActiveTab('cases')}>
            <Text style={[styles.tabText, activeTab === 'cases' && styles.activeTabText]}>
              Therapy Cases
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tabItem, activeTab === 'products' && styles.activeTabItem]}
            onPress={() => setActiveTab('products')}>
            <Text style={[styles.tabText, activeTab === 'products' && styles.activeTabText]}>
              Products ({products.length})
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tabItem, activeTab === 'orders' && styles.activeTabItem]}
            onPress={() => setActiveTab('orders')}>
            <Text style={[styles.tabText, activeTab === 'orders' && styles.activeTabText]}>
              Orders ({orders.length})
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tabItem, activeTab === 'classes' && styles.activeTabItem]}
            onPress={() => setActiveTab('classes')}>
            <Text style={[styles.tabText, activeTab === 'classes' && styles.activeTabText]}>
              Classes ({classes.length})
            </Text>
          </Pressable>
        </ScrollView>
      </View>

      {/* Main Content Area */}
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <View style={styles.sectionGap}>
            <Text style={styles.sectionTitle}>Studio & Clinical Performance</Text>

            {/* Revenue Grid Cards */}
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Ionicons name="cash-outline" size={24} color={Palette.earthyTerracotta} />
                <Text style={styles.statLabel}>Total Revenue</Text>
                <Text style={styles.statValue}>₹{revenueTotal.toLocaleString('en-IN')}</Text>
                <Text style={styles.statSub}>Memberships + Shop</Text>
              </View>

              <View style={styles.statCard}>
                <Ionicons name="people-outline" size={24} color={Palette.mutedSage} />
                <Text style={styles.statLabel}>Active Members</Text>
                <Text style={styles.statValue}>142</Text>
                <Text style={styles.statSub}>Single Studio Members</Text>
              </View>

              <View style={styles.statCard}>
                <Ionicons name="heart-outline" size={24} color={Palette.mutedSage} />
                <Text style={styles.statLabel}>Active Wellness Cases</Text>
                <Text style={styles.statValue}>18</Text>
                <Text style={styles.statSub}>Client Therapy Plans</Text>
              </View>

              <View style={styles.statCard}>
                <Ionicons name="flower-outline" size={24} color={Palette.mutedSage} />
                <Text style={styles.statLabel}>Scheduled Classes</Text>
                <Text style={styles.statValue}>{classes.length}</Text>
                <Text style={styles.statSub}>Group & 1-on-1</Text>
              </View>
            </View>
          </View>
        )}

        {/* THERAPY CASES TAB */}
        {activeTab === 'cases' && (
          <View style={styles.sectionGap}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Client Wellness Cases</Text>
              <Pressable style={styles.addBtn} onPress={() => setShowLogAssessment(true)}>
                <Ionicons name="add" size={16} color={Palette.pureWhite} />
                <Text style={styles.addBtnText}>Log Assessment</Text>
              </Pressable>
            </View>

            {wellnessCase ? (
              <View style={styles.adminCard}>
                <View style={styles.adminMeta}>
                  <Text style={styles.adminCategory}>CASE #{wellnessCase.id} • ACTIVE</Text>
                  <Text style={styles.adminTitle}>Client: {user.name} ({user.email})</Text>
                  <Text style={styles.adminSub}>
                    Therapist: {wellnessCase.therapistName} • Started: {wellnessCase.startDate}
                  </Text>
                  <Text style={styles.adminPrice}>
                    Recorded Assessments: {wellnessCase.assessments.length}
                  </Text>
                </View>

                <Pressable
                  style={[styles.statusPill, { marginTop: Spacing.two, backgroundColor: Palette.mutedSage, alignSelf: 'flex-start' }]}
                  onPress={() => setShowLogAssessment(true)}>
                  <Text style={[styles.statusPillText, { color: Palette.pureWhite }]}>
                    + Add New Assessment
                  </Text>
                </Pressable>
              </View>
            ) : (
              <Text style={styles.adminSub}>No wellness case currently active.</Text>
            )}
          </View>
        )}

        {/* PRODUCTS MANAGEMENT TAB */}
        {activeTab === 'products' && (
          <View style={styles.sectionGap}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Studio Inventory</Text>
              <Pressable style={styles.addBtn} onPress={() => setShowAddProduct(true)}>
                <Ionicons name="add" size={16} color={Palette.pureWhite} />
                <Text style={styles.addBtnText}>Add Product</Text>
              </Pressable>
            </View>

            {products.map((item) => (
              <View key={item.id} style={styles.adminCard}>
                <View style={styles.adminCardRow}>
                  <View style={styles.adminMeta}>
                    <Text style={styles.adminCategory}>{item.category}</Text>
                    <Text style={styles.adminTitle}>{item.name}</Text>
                    <Text style={styles.adminPrice}>
                      ₹{item.price.toLocaleString('en-IN')} • Stock: {item.stock} pcs
                    </Text>
                  </View>

                  <Pressable
                    onPress={() =>
                      Alert.alert('Delete Product', `Delete ${item.name}?`, [
                        { text: 'Cancel' },
                        { text: 'Delete', style: 'destructive', onPress: () => deleteProduct(item.id) },
                      ])
                    }>
                    <Ionicons name="trash-outline" size={20} color={Palette.earthyTerracotta} />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ORDERS FULFILLMENT TAB */}
        {activeTab === 'orders' && (
          <View style={styles.sectionGap}>
            <Text style={styles.sectionTitle}>Customer Store Orders</Text>

            {orders.map((ord) => (
              <View key={ord.id} style={styles.adminCard}>
                <View style={styles.adminCardRow}>
                  <View style={styles.adminMeta}>
                    <Text style={styles.adminTitle}>Order #{ord.id}</Text>
                    <Text style={styles.adminSub}>{ord.date} • {ord.items.length} items</Text>
                    <Text style={styles.adminPrice}>
                      ₹{ord.totalAmount.toLocaleString('en-IN')} • {ord.paymentMethod}
                    </Text>
                  </View>

                  <View style={styles.statusGroup}>
                    <Text style={styles.statusCurrent}>Status: {ord.status}</Text>
                    <View style={styles.statusActionRow}>
                      <Pressable
                        style={styles.statusPill}
                        onPress={() => updateOrderStatus(ord.id, 'Shipped')}>
                        <Text style={styles.statusPillText}>Mark Shipped</Text>
                      </Pressable>
                      <Pressable
                        style={[styles.statusPill, { backgroundColor: Palette.sageLight }]}
                        onPress={() => updateOrderStatus(ord.id, 'Delivered')}>
                        <Text style={[styles.statusPillText, { color: Palette.mutedSage }]}>
                          Delivered
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* CLASSES SCHEDULE TAB */}
        {activeTab === 'classes' && (
          <View style={styles.sectionGap}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Class Schedules</Text>
              <Pressable style={styles.addBtn} onPress={() => setShowAddClass(true)}>
                <Ionicons name="add" size={16} color={Palette.pureWhite} />
                <Text style={styles.addBtnText}>Schedule Class</Text>
              </Pressable>
            </View>

            {classes.map((cls) => (
              <View key={cls.id} style={styles.adminCard}>
                <View style={styles.adminCardRow}>
                  <View style={styles.adminMeta}>
                    <Text style={styles.adminCategory}>
                      {cls.classType.toUpperCase()} • {cls.category}
                    </Text>
                    <Text style={styles.adminTitle}>{cls.title}</Text>
                    <Text style={styles.adminSub}>
                      {cls.displayDate} • Instructor: {cls.instructorName}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() =>
                      Alert.alert('Delete Class', `Delete ${cls.title}?`, [
                        { text: 'Cancel' },
                        { text: 'Delete', style: 'destructive', onPress: () => deleteClass(cls.id) },
                      ])
                    }>
                    <Ionicons name="trash-outline" size={20} color={Palette.earthyTerracotta} />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Log Therapist Assessment Modal */}
      <Modal visible={showLogAssessment} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeading}>Record Client Assessment</Text>
            
            <Text style={styles.fieldLabel}>Client: {user.name} ({user.email})</Text>

            <TextInput
              style={styles.input}
              placeholder="Weight in kg (e.g. 71.5)"
              keyboardType="decimal-pad"
              value={weightVal}
              onChangeText={setWeightVal}
            />

            <TextInput
              style={styles.input}
              placeholder="Flexibility Score (1 - 100)"
              keyboardType="number-pad"
              value={flexVal}
              onChangeText={setFlexVal}
            />

            <TextInput
              style={styles.input}
              placeholder="Stress Level (1 - 10)"
              keyboardType="number-pad"
              value={stressVal}
              onChangeText={setStressVal}
            />

            <TextInput
              style={styles.input}
              placeholder="Energy Level (1 - 10)"
              keyboardType="number-pad"
              value={energyVal}
              onChangeText={setEnergyVal}
            />

            <TextInput
              style={styles.input}
              placeholder="Therapist Observations"
              multiline
              value={obsVal}
              onChangeText={setObsVal}
            />

            <TextInput
              style={styles.input}
              placeholder="Therapist Recommendations"
              multiline
              value={recomVal}
              onChangeText={setRecomVal}
            />

            <View style={styles.modalActionRow}>
              <Pressable style={styles.cancelModalBtn} onPress={() => setShowLogAssessment(false)}>
                <Text style={styles.cancelModalText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveModalBtn} onPress={handleSaveAssessment}>
                <Text style={styles.saveModalText}>Save to Client Timeline</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Product Modal */}
      <Modal visible={showAddProduct} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeading}>Add New Product</Text>
            <TextInput
              style={styles.input}
              placeholder="Product Name"
              value={pName}
              onChangeText={setPName}
            />
            <TextInput
              style={styles.input}
              placeholder="Price in ₹"
              keyboardType="number-pad"
              value={pPrice}
              onChangeText={setPPrice}
            />
            <TextInput
              style={styles.input}
              placeholder="Initial Stock Quantity"
              keyboardType="number-pad"
              value={pStock}
              onChangeText={setPStock}
            />
            <TextInput
              style={styles.input}
              placeholder="Description"
              value={pDesc}
              onChangeText={setPDesc}
            />

            <View style={styles.modalActionRow}>
              <Pressable style={styles.cancelModalBtn} onPress={() => setShowAddProduct(false)}>
                <Text style={styles.cancelModalText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveModalBtn} onPress={handleCreateProduct}>
                <Text style={styles.saveModalText}>Add Product</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Class Modal */}
      <Modal visible={showAddClass} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeading}>Schedule New Class</Text>
            <TextInput
              style={styles.input}
              placeholder="Class Title"
              value={cTitle}
              onChangeText={setCTitle}
            />
            <TextInput
              style={styles.input}
              placeholder="Time Slot (e.g. 08:00 AM - 09:00 AM)"
              value={cTime}
              onChangeText={setCTime}
            />
            <TextInput
              style={styles.input}
              placeholder="Total Seats"
              keyboardType="number-pad"
              value={cSeats}
              onChangeText={setCSeats}
            />

            <View style={styles.modalActionRow}>
              <Pressable style={styles.cancelModalBtn} onPress={() => setShowAddClass(false)}>
                <Text style={styles.cancelModalText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveModalBtn} onPress={handleCreateClass}>
                <Text style={styles.saveModalText}>Create Class</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.warmIvory,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.pureWhite,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  subtitle: {
    fontSize: 12,
    color: Palette.charcoalMuted,
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  adminBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.pureWhite,
    letterSpacing: 0.5,
  },
  tabBar: {
    marginBottom: Spacing.two,
  },
  tabScroll: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
  },
  tabItem: {
    backgroundColor: Palette.softBeige,
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  activeTabItem: {
    backgroundColor: Palette.mutedSage,
    borderColor: Palette.mutedSage,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  activeTabText: {
    color: Palette.pureWhite,
  },
  content: {
    padding: Spacing.four,
    paddingBottom: Spacing.six,
  },
  sectionGap: {
    gap: Spacing.three,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  statCard: {
    width: '48%',
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    gap: 4,
    ...Shadows,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.charcoalMuted,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  statSub: {
    fontSize: 10,
    color: Palette.charcoalLight,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
  adminCard: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    ...Shadows,
  },
  adminCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  adminMeta: {
    flex: 1,
    gap: 2,
  },
  adminCategory: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.earthyTerracotta,
    letterSpacing: 0.5,
  },
  adminTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  adminPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.mutedSage,
  },
  adminSub: {
    fontSize: 12,
    color: Palette.charcoalMuted,
  },
  statusGroup: {
    alignItems: 'flex-end',
    gap: 4,
  },
  statusCurrent: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  statusActionRow: {
    flexDirection: 'row',
    gap: 6,
  },
  statusPill: {
    backgroundColor: Palette.goldLight,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.amberGold,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  modalContent: {
    backgroundColor: Palette.warmIvory,
    borderRadius: BorderRadius.xl,
    padding: Spacing.four,
    gap: Spacing.three,
    maxHeight: '90%',
    ...Shadows,
  },
  modalHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.deepCharcoal,
  },
  input: {
    backgroundColor: Palette.pureWhite,
    borderWidth: 1,
    borderColor: Palette.borderSand,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 14,
    color: Palette.deepCharcoal,
  },
  modalActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  cancelModalBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
  },
  cancelModalText: {
    fontSize: 14,
    color: Palette.charcoalMuted,
    fontWeight: '600',
  },
  saveModalBtn: {
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.four,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
  },
  saveModalText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
});
