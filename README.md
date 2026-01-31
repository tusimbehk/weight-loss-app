# 🏃 减重20斤打卡 App

React Native + Supabase 开发的减重打卡应用，支持 iOS 和 Android。

## 功能

- ✅ 8周爬楼机训练计划打卡
- ✅ 每日饮食记录（5餐核对）
- ✅ 体重追踪 + BMI计算
- ✅ 数据云端同步（手机电脑互通）
- ✅ 手机号验证码登录

## 快速开始

### 1. 环境准备

```bash
# 安装依赖
npm install

# 启动开发服务器
npx expo start
```

### 2. 配置 Supabase

1. 访问 [Supabase.com](https://supabase.com) 注册账号
2. 创建新项目
3. 复制 `Settings -> API -> URL` 和 `anon key`
4. 创建 `.env` 文件：

```bash
cp .env.example .env
```

5. 在 `.env` 中填入：

```
EXPO_PUBLIC_SUPABASE_URL=https://你的项目.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=你的anon-key
```

6. 在 Supabase 控制台执行 `supabase-schema.sql` 创建数据库表

### 3. 运行 App

```bash
# 启动开发服务器
npx expo start

# 在 iOS 模拟器运行
npx expo start --ios

# 在 Android 模拟器运行
npx expo start --android
```

## 部署到手机

### iOS (TestFlight / App Store)

```bash
# 构建生产版本
eas build --platform ios

# 提交到 App Store
eas submit --platform ios
```

### Android (Play Store)

```bash
# 构建生产版本
eas build --platform android

# 提交到 Play Store
eas submit --platform android
```

## 项目结构

```
weight-loss-app/
├── App.js                    # 主入口
├── src/
│   ├── screens/
│   │   ├── HomeScreen.js     # 首页
│   │   ├── TrainingScreen.js # 训练打卡
│   │   ├── MealsScreen.js    # 饮食记录
│   │   ├── WeightScreen.js   # 体重追踪
│   │   └── ProfileScreen.js  # 个人中心
│   └── services/
│       └── supabase.js       # Supabase 服务
├── supabase-schema.sql       # 数据库 schema
├── eas.json                  # Expo 部署配置
└── .env.example              # 环境变量示例
```

## 技术栈

- **前端**: React Native + Expo
- **后端**: Supabase (PostgreSQL + Auth)
- **部署**: EAS Build

## License

MIT
