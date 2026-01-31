import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { AppContext } from '../../App';
import { mealService } from '../../services/supabase';

const mealIcons = ['🌅', '🌞', '🍪', '🌙', '💪'];
const mealNames = ['早餐', '午餐', '下午加餐', '晚餐', '训练后'];

export default function MealsScreen() {
  const { user } = useContext(AppContext);
  const [mealPlan, setMealPlan] = useState([]);
  const [checkins, setCheckins] = useState({});
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (user) loadMealData();
  }, [user]);

  const loadMealData = async () => {
    const { data: planData } = await mealService.getMealPlan();
    if (planData) setMealPlan(planData);

    const { data: checkinData } = await mealService.getCheckins(user.id, today);
    if (checkinData) {
      const checkinMap = {};
      checkinData.forEach(c => { checkinMap[c.meal_type] = c.completed; });
      setCheckins(checkinMap);
    }
  };

  const toggleMeal = async (mealType) => {
    const completed = !checkins[mealType];
    await mealService.toggleCheckin(user.id, today, mealType, completed);
    setCheckins({ ...checkins, [mealType]: completed });
  };

  // 计算今日数据
  const todayCal = mealPlan.reduce((sum, meal, idx) => 
    checkins[idx + 1] ? sum + (meal.calories || 0) : sum, 0);
  const todayProtein = mealPlan.reduce((sum, meal, idx) => 
    checkins[idx + 1] ? sum + (meal.protein || 0) : sum, 0);
  const mealsDone = Object.values(checkins).filter(Boolean).length;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🍽️ 饮食记录</Text>
        <Text style={styles.headerSubtitle}>{today}</Text>
      </View>

      {/* 今日统计 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>今日摄入 {todayCal}/1800 kcal</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${Math.min(100, (todayCal / 1800) * 100)}%` }]} />
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{todayProtein}g</Text>
            <Text style={styles.statLabel}>蛋白质</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{mealsDone}/5</Text>
            <Text style={styles.statLabel}>餐次完成</Text>
          </View>
        </View>
      </View>

      {/* 餐食列表 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>今日饮食</Text>
        {mealPlan.map((meal, index) => (
          <TouchableOpacity 
            key={index} 
            style={styles.mealItem}
            onPress={() => toggleMeal(index + 1)}
          >
            <View style={[styles.mealIcon, { backgroundColor: ['#FFF3E0', '#E8F5E9', '#FCE4EC', '#E3F2FD', '#F3E5F5'][index] }]}>
              <Text style={styles.mealIconText}>{mealIcons[index]}</Text>
            </View>
            <View style={styles.mealInfo}>
              <Text style={styles.mealName}>{mealNames[index]}</Text>
              <Text style={styles.mealDesc}>{meal.description}</Text>
              <Text style={styles.mealCal}>{meal.calories}kcal · 蛋白{meal.protein}g</Text>
            </View>
            <View style={[styles.checkCircle, checkins[index + 1] && styles.checkCircleDone]}>
              {checkins[index + 1] && <Text style={styles.checkIcon}>✓</Text>}
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#4CAF50', padding: 20, paddingTop: 50 },
  headerTitle: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  headerSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 5 },
  card: { backgroundColor: 'white', margin: 15, padding: 16, borderRadius: 12 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  progressBar: { height: 8, backgroundColor: '#e0e0e0', borderRadius: 4, marginBottom: 12 },
  progressFill: { height: '100%', backgroundColor: '#4CAF50', borderRadius: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: 'bold' },
  statLabel: { fontSize: 12, color: '#999' },
  mealItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  mealIcon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  mealIconText: { fontSize: 20 },
  mealInfo: { flex: 1, marginLeft: 12 },
  mealName: { fontSize: 15, fontWeight: 'bold' },
  mealDesc: { fontSize: 12, color: '#666', marginTop: 2 },
  mealCal: { fontSize: 12, color: '#999', marginTop: 2 },
  checkCircle: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: '#ddd' },
  checkCircleDone: { backgroundColor: '#4CAF50', borderColor: '#4CAF50' },
  checkIcon: { color: 'white', fontSize: 16, textAlign: 'center' },
});
