# 切割组件增强功能说明

## 新增功能

### 1. 新增图案模式
在原基础上新增了4种切割图案：

- **三角形 (triangle)**: 等边三角形，需要切割3刀
- **六边形 (hexagon)**: 正六边形，需要切割6刀  
- **菱形 (diamond)**: 菱形形状，需要切割4刀
- **螺旋形 (spiral)**: 从外向内螺旋线，需要切割5刀

保留了原有的图案模式：
- **十字形 (cross)**: 2刀
- **星形 (star)**: 5刀
- **花瓣形 (flower)**: 8刀
- **自由模式 (free)**: 任意位置点击，默认3刀

### 2. 挑战模式
全新的游戏化体验，包含以下功能：

#### 计时系统
- 60秒倒计时
- 时间用完游戏结束

#### 生命值系统
- 初始3条生命
- 准确度低于50%扣除生命值
- 生命值为0游戏结束

#### 计分系统
- **高精度奖励**:
  - ≥90%: 100分
  - ≥75%: 50分  
  - ≥60%: 25分
  - 其他: 10分

#### 连击系统
- 连续准确切割累积连击数
- 3连击: 双倍分数
- 5连击: 三倍分数
- 低准确度重置连击

### 3. 图案选择器（挑战模式专用）
- 游戏开始前可自由选择切割图案
- 切换图案重置当前切割进度
- 保留总分和剩余时间

### 4. 改进的UI界面

#### 挑战模式信息面板
```
[时间] 60s   [生命值] ❤️❤️❤️(3)   [分数] 0   [连击] 3🔥
```

#### 完成界面
- 普通模式: 显示平均准确度
- 挑战模式: 显示最终分数、准确度、最高连击

## 技术实现

### 新增状态管理
```typescript
// 挑战模式状态
const [timeLeft, setTimeLeft] = useState(60);
const [lives, setLives] = useState(3);
const [score, setScore] = useState(0);
const [streak, setStreak] = useState(0);

// 图案选择
const [selectedPattern, setSelectedPattern] = useState(pattern);
```

### 动态图案逻辑
- 根据`challengeMode`参数决定使用`selectedPattern`或`pattern`
- 所有图案相关函数动态适配当前选择的图案

### 准确性计算
- 综合计算起点误差、终点误差、角度误差
- 挑战模式下根据准确度计算分数和生命值

## 使用方法

### 启用挑战模式
```tsx
<CutDoughInteraction 
  onComplete={onComplete}
  pattern="star"
  challengeMode={true}
/>
```

### 配置参数
```typescript
interface CutDoughInteractionProps {
  onComplete: () => void;
  pattern?: 'cross' | 'star' | 'flower' | 'free' | 
           'triangle' | 'hexagon' | 'spiral' | 'diamond';
  targetCuts?: number;
  challengeMode?: boolean;  // 默认为false
}
```

### 通过InteractiveStep组件使用
```tsx
<InteractiveStep 
  step={currentStep}
  onComplete={handleComplete}
  challengeMode={true}  // 传递到内部CutDoughInteraction
/>
```

## 游戏规则

1. **目标**: 在时间用完前尽可能多完成切割并获取高分
2. **策略**: 
   - 优先保证准确性（避免扣生命值）
   - 建立连击获得分数加成
   - 可根据熟练度选择不同图案难度
3. **失败条件**:
   - 时间用完
   - 生命值耗尽

## 图案难度参考

| 图案 | 刀数 | 难度 | 推荐分数目标 |
|------|------|------|------------|
| 十字形 | 2 | ★☆☆ | 200-300分 |
| 三角形 | 3 | ★★☆ | 300-500分 |
| 菱形 | 4 | ★★☆ | 400-600分 |
| 螺旋形 | 5 | ★★★ | 500-800分 |
| 星形 | 5 | ★★★ | 600-900分 |
| 六边形 | 6 | ★★★★ | 700-1000分 |
| 花瓣形 | 8 | ★★★★★ | 800-1200分 |

## 兼容性说明

- 向后兼容：默认`challengeMode={false}`，保持原有行为
- 新增图案在普通模式下也可使用
- 所有原有测试用例通过
- 构建无编译错误