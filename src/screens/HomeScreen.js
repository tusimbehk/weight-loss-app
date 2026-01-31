import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { AppContext } from '../../App';

export default function HomeScreen({ navigation }) {
  const { user, userProfile } = useContext(AppContext);
  const [todayStats, setTodayStats] = useState({ train: 0, meals: 0 });

  // 如果未登录，跳转到登录
  useEffect(() => {
    if (!user) {
      navigation.replace('我的');
    }
  }, [user]);

  if (!user || !userProfile) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>请先登录</Text>
      </View>
    );
  }

  const startWeight = userProfile.current_weight || 70;
  const targetWeight = userProfile.target_weight || 60;
  const currentWeight = userProfile.current_weight || startWeight;
  const lostWeight = startWeight - currentWeight;
  const totalToLose = startWeight - targetWeight;
  const progress = Math.min(100, Math.round((lostWeight / totalToLose) * 100));

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🎯 减重20斤计划</Text>
        <Text style={styles.headerSubtitle}>第 {getCurrentWeek()} 周</Text>
      </View>

      {/* 进度卡片 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>总体进度</Text>
        <View style={styles.progressRow}>
          <View style={styles.progressItem}>
            <Text style={styles.progressValue}>{currentWeight.toFixed(1)}</Text>
            <Text style={styles.progressLabel}>当前(kg)</Text>
          </View>
          <View style={styles.progressItem}>
            <Text style={styles.progressValue}>{targetWeight.toFixed(1)}</Text>
            <Text style={styles.progressLabel}>目标(kg)</Text>
          </View>
          <View style={styles.progressItem}>
            <Text style={styles.progressValue}>{progress}%</Text>
            <Text style={styles.progressLabel}>进度</Text>
          </View>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      {/* 今日数据 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>今日数据</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>0/7</Text>
            <Text style={styles.statLabel}>训练完成</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>0/5</Text>
            <Text style={styles.statLabel}>餐饮完成</Text>
          </View>
        </View>
      </View>

      {/* 快捷入口 */}
      <Text style={styles.sectionTitle}>快捷操作</Text>
      <View style={styles.quickActions}>
        <TouchableOpacity 
          style={[styles.quickBtn, { backgroundColor: '#667eea' }]}
          onPress={() => navigation.navigate('训练')}
        >
          <Text style={styles.quickBtnText}>🏃 训练打卡</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.quickBtn, { backgroundColor: '#4CAF50' }]}
          onPress={() => navigation.navigate('饮食')}
        >
          <Text style={styles.quickBtnText}>🍽️ 饮食记录</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.quickBtn, { backgroundColor: '#FF9800' }]}
          onPress={() => navigation.navigate('体重')}
        >
          <Text style={styles.quickBtnText}>📊 记录体重</Text>
        </TouchableOpacity>
      </View>

      {/* 本周训练概览 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>本周训练</Text>
        <View style={styles.weekGrid}>
          {['一', '二', '三', '四', '五', '六', '日'].map((day, index) => (
            <View key={index} style={styles.dayCell}>
              <Text style={styles.dayText}>{day}</Text>
              <View style={styles.dayCircle} />
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

function getCurrentWeek() {
  const startDate = new Date('2026-02-01');
  const today = new Date();
  const diffDays = Math.floor((today - startDate) / (1000 * 60 * 60 * 24));
  return Math.floor(diffDays / 7) + 1;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#667eea', padding: 20, paddingTop: 60 },
  headerTitle: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  headerSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 5 },
  card: { backgroundColor: 'white', margin: 15, padding: 16, borderRadius: 12 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 12 },
  progressItem: { alignItems: 'center' },
  progressValue: { fontSize: 24, fontWeight: 'bold', color: '#667eea' },
  progressLabel: { fontSize: 12, color: '#999' },
  progressBar: { height: 8, backgroundColor: '#e0e0e0', borderRadius: 4 },
  progressFill: { height: '100%', backgroundColor: '#667eea', borderRadius: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: 'bold' },
  statLabel: { fontSize: 12, color: '#999' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', margin: 15, marginBottom: 10 },
  quickActions: { flexDirection: 'row', paddingHorizontal: 15, gap: 10 },
  quickBtn: { flex: 1, padding: 15, borderRadius: 12, alignItems: 'center' },
  quickBtnText: { color: 'white', fontWeight: 'bold' },
  weekGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCell: { alignItems: 'center' },
  dayText: { fontSize: 12, color: '#999', marginBottom: 5 },
  dayCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#f5f5f5' },
});
