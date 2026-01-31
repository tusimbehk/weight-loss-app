import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 数据库操作函数
export const userService = {
  // 创建或更新用户
  async upsertUser(userData) {
    const { data, error } = await supabase
      .from('users')
      .upsert(userData)
      .select()
      .single();
    return { data, error };
  },
  
  // 获取用户信息
  async getUser(userId) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    return { data, error };
  },
};

export const weightService = {
  // 获取体重记录
  async getWeightLogs(userId) {
    const { data, error } = await supabase
      .from('weight_logs')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: true });
    return { data, error };
  },
  
  // 添加体重记录
  async addWeightLog(userId, weight, date) {
    const { data, error } = await supabase
      .from('weight_logs')
      .upsert({ user_id: userId, weight, date })
      .select()
      .single();
    return { data, error };
  },
};

export const trainingService = {
  // 获取训练计划
  async getTrainingPlan(week) {
    const { data, error } = await supabase
      .from('training_plans')
      .select('*')
      .eq('week', week)
      .order('day', { ascending: true });
    return { data, error };
  },
  
  // 获取用户打卡记录
  async getCheckins(userId, week) {
    const { data, error } = await supabase
      .from('train_checkins')
      .select('*')
      .eq('user_id', userId)
      .eq('week', week);
    return { data, error };
  },
  
  // 切换打卡状态
  async toggleCheckin(userId, week, day, completed) {
    const { data, error } = await supabase
      .from('train_checkins')
      .upsert({ user_id: userId, week, day, completed, date: new Date().toISOString().split('T')[0] })
      .select()
      .single();
    return { data, error };
  },
};

export const mealService = {
  // 获取饮食计划
  async getMealPlan() {
    const { data, error } = await supabase
      .from('meal_plans')
      .select('*')
      .order('meal_type', { ascending: true });
    return { data, error };
  },
  
  // 获取用户饮食打卡
  async getCheckins(userId, date) {
    const { data, error } = await supabase
      .from('meal_checkins')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date);
    return { data, error };
  },
  
  // 切换饮食打卡
  async toggleCheckin(userId, date, mealType, completed) {
    const { data, error } = await supabase
      .from('meal_checkins')
      .upsert({ user_id: userId, date, meal_type: mealType, completed })
      .select()
      .single();
    return { data, error };
  },
};
