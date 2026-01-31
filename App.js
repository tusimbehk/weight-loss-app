import React, { useState, useEffect, createContext, useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { supabase, userService } from './services/supabase';

// 引入各页面组件
import HomeScreen from './screens/HomeScreen';
import TrainingScreen from './screens/TrainingScreen';
import MealsScreen from './screens/MealsScreen';
import WeightScreen from './screens/WeightScreen';
import ProfileScreen from './screens/ProfileScreen';

const Tab = createBottomTabNavigator();
export const AppContext = createContext();

export default function App() {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 检查登录状态
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        loadUserProfile(session.user.id);
      }
      setLoading(false);
    });

    // 监听登录状态变化
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setUserProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId) => {
    const { data } = await userService.getUser(userId);
    if (data) setUserProfile(data);
  };

  if (loading) {
    return null; // 或显示加载页面
  }

  return (
    <AppContext.Provider value={{ user, userProfile, setUserProfile, supabase }}>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
              let iconName;
              if (route.name === '首页') iconName = focused ? 'home' : 'home-outline';
              else if (route.name === '训练') iconName = focused ? 'fitness' : 'fitness-outline';
              else if (route.name === '饮食') iconName = focused ? 'restaurant' : 'restaurant-outline';
              else if (route.name === '体重') iconName = focused ? 'scale' : 'scale-outline';
              else if (route.name === '我的') iconName = focused ? 'person' : 'person-outline';
              return <Ionicons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: '#667eea',
            tabBarInactiveTintColor: 'gray',
            headerStyle: { backgroundColor: '#667eea' },
            headerTintColor: 'white',
          })}
        >
          <Tab.Screen name="首页" component={HomeScreen} />
          <Tab.Screen name="训练" component={TrainingScreen} />
          <Tab.Screen name="饮食" component={MealsScreen} />
          <Tab.Screen name="体重" component={WeightScreen} />
          <Tab.Screen name="我的" component={ProfileScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </AppContext.Provider>
  );
}
