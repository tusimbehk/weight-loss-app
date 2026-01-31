import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ScrollView } from 'react-native';
import { AppContext } from '../../App';
import { userService } from '../../services/supabase';

export default function ProfileScreen() {
  const { user, userProfile, setUserProfile, supabase } = useContext(AppContext);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sentCode, setSentCode] = useState(false);
  const [loading, setLoading] = useState(false);

  // 未登录状态 - 登录表单
  if (!user) {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>👤 个人中心</Text>
          <Text style={styles.headerSubtitle}>登录后同步数据</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>手机号登录</Text>
          <TextInput
            style={styles.input}
            placeholder="请输入手机号"
            placeholderTextColor="#999"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          {sentCode && (
            <TextInput
              style={styles.input}
              placeholder="请输入验证码"
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={code}
              onChangeText={setCode}
            />
          )}
          <TouchableOpacity 
            style={styles.btn}
            onPress={handleSendCode}
            disabled={loading || !phone}
          >
            <Text style={styles.btnText}>
              {loading ? '发送中...' : sentCode ? '重新发送' : '获取验证码'}
            </Text>
          </TouchableOpacity>
          {sentCode && (
            <TouchableOpacity 
              style={[styles.btn, styles.btnPrimary]}
              onPress={handleVerifyCode}
              disabled={loading || !code}
            >
              <Text style={[styles.btnText, { color: 'white' }]}>登录</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    );
  }

  // 已登录状态
  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>👤 个人中心</Text>
      </View>

      {/* 用户信息 */}
      <View style={styles.card}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{userProfile?.phone?.slice(-4) || '用户'}</Text>
          </View>
          <View style={styles.userDetail}>
            <Text style={styles.userPhone}>{user.phone || '未设置手机'}</Text>
            <Text style={styles.userStatus}>已登录</Text>
          </View>
        </View>
      </View>

      {/* 目标设置 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>目标设置</Text>
        <View style={styles.goalRow}>
          <Text>当前体重</Text>
          <TextInput
            style={styles.smallInput}
            placeholder="70"
            placeholderTextColor="#999"
            keyboardType="numeric"
            defaultValue={userProfile?.current_weight?.toString()}
            onEndEditing={async (e) => {
              const weight = parseFloat(e.nativeEvent.text);
              if (weight) {
                await userService.upsertUser({ id: user.id, current_weight: weight });
                setUserProfile({ ...userProfile, current_weight: weight });
              }
            }}
          />
          <Text>kg</Text>
        </View>
        <View style={styles.goalRow}>
          <Text>目标体重</Text>
          <TextInput
            style={styles.smallInput}
            placeholder="60"
            placeholderTextColor="#999"
            keyboardType="numeric"
            defaultValue={userProfile?.target_weight?.toString()}
            onEndEditing={async (e) => {
              const weight = parseFloat(e.nativeEvent.text);
              if (weight) {
                await userService.upsertUser({ id: user.id, target_weight: weight });
                setUserProfile({ ...userProfile, target_weight: weight });
              }
            }}
          />
          <Text>kg</Text>
        </View>
        <View style={styles.goalRow}>
          <Text>身高</Text>
          <TextInput
            style={styles.smallInput}
            placeholder="162"
            placeholderTextColor="#999"
            keyboardType="numeric"
            defaultValue={userProfile?.height?.toString()}
            onEndEditing={async (e) => {
              const height = parseFloat(e.nativeEvent.text);
              if (height) {
                await userService.upsertUser({ id: user.id, height });
                setUserProfile({ ...userProfile, height });
              }
            }}
          />
          <Text>cm</Text>
        </View>
      </View>

      {/* 统计 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>数据统计</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statLabel}>训练天数</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statLabel}>餐饮打卡</Text>
          </View>
        </View>
      </View>

      {/* 退出登录 */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>退出登录</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const handleSendCode = async () => {
  setLoading(true);
  try {
    const { error } = await supabase.auth.signInWithOtp({ phone });
    if (error) {
      Alert.alert('错误', error.message);
    } else {
      setSentCode(true);
      Alert.alert('成功', '验证码已发送');
    }
  } catch (e) {
    Alert.alert('错误', '发送失败，请重试');
  }
  setLoading(false);
};

const handleVerifyCode = async () => {
  setLoading(true);
  try {
    const { error } = await supabase.auth.verifyOtp({ phone, code });
    if (error) {
      Alert.alert('错误', '验证码错误');
    }
  } catch (e) {
    Alert.alert('错误', '验证失败');
  }
  setLoading(false);
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#667eea', padding: 20, paddingTop: 50 },
  headerTitle: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  headerSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 5 },
  card: { backgroundColor: 'white', margin: 15, padding: 16, borderRadius: 12 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 8, padding: 12, marginBottom: 12 },
  btn: { backgroundColor: '#f5f5f5', padding: 14, borderRadius: 8, alignItems: 'center', marginBottom: 8 },
  btnPrimary: { backgroundColor: '#667eea' },
  btnText: { fontWeight: 'bold' },
  userInfo: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 60, height: 60, backgroundColor: '#667eea', borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  userDetail: { marginLeft: 15 },
  userPhone: { fontSize: 18, fontWeight: 'bold' },
  userStatus: { color: '#4CAF50', fontSize: 14, marginTop: 4 },
  goalRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  smallInput: { width: 60, borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 6, padding: 8, marginHorizontal: 10, textAlign: 'center' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#667eea' },
  statLabel: { fontSize: 12, color: '#999' },
  logoutBtn: { margin: 15, padding: 14, backgroundColor: '#ff5252', borderRadius: 8, alignItems: 'center' },
  logoutText: { color: 'white', fontWeight: 'bold' },
});
