import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { AppContext } from '../../App';
import { trainingService } from '../../services/supabase';

export default function TrainingScreen() {
  const { user } = useContext(AppContext);
  const [currentWeek, setCurrentWeek] = useState(1);
  const [plan, setPlan] = useState([]);
  const [checkins, setCheckins] = useState({});

  useEffect(() => {
    if (user) loadTrainingData();
  }, [user, currentWeek]);

  const loadTrainingData = async () => {
    // 获取训练计划
    const { data: planData } = await trainingService.getTrainingPlan(currentWeek);
    if (planData) setPlan(planData);

    // 获取打卡记录
    const { data: checkinData } = await trainingService.getCheckins(user.id, currentWeek);
    if (checkinData) {
      const checkinMap = {};
      checkinData.forEach(c => { checkinMap[c.day] = c.completed; });
      setCheckins(checkinMap);
    } else {
      setCheckins({});
    }
  };

  const toggleDay = async (day) => {
    const completed = !checkins[day];
    await trainingService.toggleCheckin(user.id, currentWeek, day, completed);
    setCheckins({ ...checkins, [day]: completed });
  };

  const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  return (
    <ScrollView style={styles.container}>
      {/* Week Selector */}
      <View style={styles.weekSelector}>
        <TouchableOpacity 
          style={styles.weekBtn}
          onPress={() => setCurrentWeek(Math.max(1, currentWeek - 1))}
        >
          <Text style={styles.weekBtnText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.weekTitle}>第 {currentWeek} 周</Text>
        <TouchableOpacity 
          style={styles.weekBtn}
          onPress={() => setCurrentWeek(Math.min(8, currentWeek + 1))}
        >
          <Text style={styles.weekBtnText}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Progress */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          本周进度 {Object.values(checkins).filter(Boolean).length}/7
        </Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { 
            width: `${(Object.values(checkins).filter(Boolean).length / 7) * 100}%` 
          }]} />
        </View>
      </View>

      {/* Training List */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>训练计划</Text>
        {plan.map((item, index) => (
          <TouchableOpacity 
            key={index} 
            style={styles.trainingItem}
            onPress={() => toggleDay(item.day)}
          >
            <View style={styles.trainingLeft}>
              <View style={[styles.dayBadge, item.training_type === '休息' && styles.restBadge]}>
                <Text style={styles.dayBadgeText}>{item.day}</Text>
              </View>
              <View style={styles.trainingInfo}>
                <Text style={styles.trainingName}>{item.name}</Text>
                <Text style={styles.trainingDesc}>{item.description}</Text>
              </View>
            </View>
            <View style={[
              styles.checkCircle,
              checkins[item.day] && styles.checkCircleDone
            ]}>
              {checkins[item.day] && <Text style={styles.checkIcon}>✓</Text>}
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  weekSelector: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
  },
  weekBtn: { width: 40, height: 40, backgroundColor: '#f5f5f5', borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  weekBtnText: { fontSize: 24, color: '#667eea' },
  weekTitle: { fontSize: 20, fontWeight: 'bold' },
  card: { backgroundColor: 'white', margin: 15, padding: 16, borderRadius: 12 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  progressBar: { height: 8, backgroundColor: '#e0e0e0', borderRadius: 4 },
  progressFill: { height: '100%', backgroundColor: '#4CAF50', borderRadius: 4 },
  trainingItem: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: '#f9f9f9', borderRadius: 8, marginBottom: 8 },
  trainingLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  dayBadge: { width: 28, height: 28, backgroundColor: '#667eea', borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  restBadge: { backgroundColor: '#999' },
  dayBadgeText: { color: 'white', fontSize: 14, fontWeight: 'bold' },
  trainingInfo: { marginLeft: 12 },
  trainingName: { fontSize: 14, fontWeight: 'bold' },
  trainingDesc: { fontSize: 12, color: '#999' },
  checkCircle: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: '#ddd' },
  checkCircleDone: { backgroundColor: '#4CAF50', borderColor: '#4CAF50' },
  checkIcon: { color: 'white', fontSize: 16, textAlign: 'center' },
});
