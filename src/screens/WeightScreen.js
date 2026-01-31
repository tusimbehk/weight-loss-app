import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { AppContext } from '../../App';
import { weightService } from '../../services/supabase';

export default function WeightScreen() {
  const { user, userProfile, setUserProfile } = useContext(AppContext);
  const [weightInput, setWeightInput] = useState('');
  const [history, setHistory] = useState([]);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (user) {
      loadWeightHistory();
      if (userProfile?.current_weight) {
        setWeightInput(userProfile.current_weight.toString());
      }
    }
  }, [user]);

  const loadWeightHistory = async () => {
    const { data } = await weightService.getWeightLogs(user.id);
    if (data) setHistory(data.slice(-7)); // 最近7条
  };

  const saveWeight = async () => {
    const weight = parseFloat(weightInput);
    if (!weight || weight < 40 || weight > 150) return;

    await weightService.addWeightLog(user.id, weight, today);
    
    // 更新用户当前体重
    const { supabase } = await import('../../App');
    await supabase.from('users').update({ current_weight: weight }).eq('id', user.id);
    
    setUserProfile({ ...userProfile, current_weight: weight });
    loadWeightHistory();
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📊 体重追踪</Text>
        <Text style={styles.headerSubtitle}>每日记录 · 自动计算BMI</Text>
      </View>

      {/* 今日体重 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>今日体重</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="70.0"
            placeholderTextColor="#999"
            keyboardType="numeric"
            value={weightInput}
            onChangeText={setWeightInput}
          />
          <Text style={styles.unit}>kg</Text>
          <TouchableOpacity style={styles.saveBtn} onPress={saveWeight}>
            <Text style={styles.saveBtnText}>保存</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* BMI 计算 */}
      {userProfile?.height && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>BMI 数据</Text>
          <View style={styles.bmiRow}>
            <View style={styles.bmiItem}>
              <Text style={styles.bmiValue}>
                {userProfile.height && weightInput 
                  ? (weightInput / Math.pow(userProfile.height / 100, 2)).toFixed(1) 
                  : '-'}
              </Text>
              <Text style={styles.bmiLabel}>BMI指数</Text>
            </View>
            <View style={styles.bmiItem}>
              <Text style={styles.bmiValue}>
                {userProfile.height ? (userProfile.height / 100).toFixed(2) + 'm' : '-'}
              </Text>
              <Text style={styles.bmiLabel}>身高</Text>
            </View>
            <View style={styles.bmiItem}>
              <Text style={styles.bmiValue}>{userProfile.target_weight}kg</Text>
              <Text style={styles.bmiLabel}>目标</Text>
            </View>
          </View>
        </View>
      )}

      {/* 历史记录 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>历史记录</Text>
        {history.length === 0 ? (
          <Text style={styles.emptyText}>暂无记录，开始打卡吧！</Text>
        ) : (
          history.slice().reverse().map((item, index) => (
            <View key={index} style={styles.historyItem}>
              <Text style={styles.historyDate}>{item.date}</Text>
              <Text style={styles.historyWeight}>{item.weight} kg</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#FF9800', padding: 20, paddingTop: 50 },
  headerTitle: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  headerSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 5 },
  card: { backgroundColor: 'white', margin: 15, padding: 16, borderRadius: 12 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, fontSize: 32, fontWeight: 'bold', textAlign: 'center', padding: 10 },
  unit: { fontSize: 20, color: '#999', marginRight: 15 },
  saveBtn: { backgroundColor: '#667eea', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  saveBtnText: { color: 'white', fontWeight: 'bold' },
  bmiRow: { flexDirection: 'row', justifyContent: 'space-around' },
  bmiItem: { alignItems: 'center' },
  bmiValue: { fontSize: 24, fontWeight: 'bold', color: '#FF9800' },
  bmiLabel: { fontSize: 12, color: '#999', marginTop: 4 },
  historyItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  historyDate: { color: '#999' },
  historyWeight: { fontWeight: 'bold', fontSize: 16 },
  emptyText: { color: '#999', textAlign: 'center', padding: 20 },
});
