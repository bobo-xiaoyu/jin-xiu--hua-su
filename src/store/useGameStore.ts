import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserStats, BoboProduct, Work, CartItem, Order, BackpackItem, Achievement } from '../types';

interface GameState {
  // 用户信息
  user: UserStats;
  // 背包
  backpack: BackpackItem[];
  // 购物车
  cart: CartItem[];
  // 订单
  orders: Order[];
  // 我的作品
  myWorks: Work[];
  // 成就
  achievements: Achievement[];
  // 已读知识
  readKnowledges: string[];
  // 已完成任务
  completedTasks: string[];
  // 是否显示新手引导
  showGuide: boolean;

  // 用户信息操作
  addCoin: (amount: number) => void;
  addBlessing: (amount: number) => void;
  addCoupon: (amount: number) => void;
  addExp: (amount: number) => void;
  addOrder: (order: any) => void;
  subtractCoin: (amount: number) => void;
  // 背包操作
  addToBackpack: (item: BackpackItem) => void;
  removeFromBackpack: (itemId: string) => void;
  // 购物车操作
  addToCart: (item: CartItem) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  // 订单操作
  CreateOrder: (order: any) => void;
  updateOrderStatus: (orderId: string, status: string) => void;
  // 任务操作
  completeTask: (taskId: string) => void;
  // 引导操作
  closeGuide: () => void;
}

const initialState = {
  // 用户信息（补全所有字段）
  user: {
    nickname: '游客',
    level: 1,
    title: '新手饽饽师',
    flourCoin: 0,
    blessing: 0,
    coupon: 0,
    exp: 0,
    avatar:'',
    orders: [],
    backpack: [],
  },
  backpack: [],
  cart: [],
  orders: [],
  myWorks: [],
  // 成就（补全 reward 字段）
  achievements: [
    {
      id: '1',
      name: '第一次制作',
      desc: '完成第一个饽饽制作',
      icon: 'trophy',
      unlocked: false,
      reward: 100,
    },
  ],
  readKnowledges: [],
  completedTasks: [],
  showGuide: true,
};

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      ...initialState,

      // --- 用户信息操作 ---
      addCoin: (amount) => set((state) => ({
        user: { ...state.user, flourCoin: state.user.flourCoin + amount }
      })),
      addBlessing: (amount) => set((state) => ({
        user: { ...state.user, blessing: state.user.blessing + amount }
      })),
      addCoupon: (amount) => set((state) => ({
        user: { ...state.user, coupon: state.user.coupon + amount }
      })),
      addExp: (amount) => set((state) => {
        const newExp = state.user.exp + amount;
        const newLevel = Math.floor(newExp / 1000) + 1;
        return {
          user: { ...state.user, exp: newExp, level: newLevel }
        };
      }),
      addOrder: (order:any) => set((state) => ({
        orders: [order, ...state.orders],})),
        subtractCoin: (amount) => set((state) => ({
        user: { ...state.user,
          // 保证金币不会变成负数
          flourCoin: Math.max(0, state.user.flourCoin - amount),
        },
      })),


      // --- 背包操作 ---
      addToBackpack: (item:any) => set((state) => ({
        backpack: [...state.backpack, item]
      })),
      removeFromBackpack: (itemId) => set((state) => ({
        backpack: state.backpack.filter(item => item.id !== itemId)
      })),

      // --- 购物车操作 ---
      addToCart: (item) => set((state) => ({
        cart: [...state.cart, item]
      })),
      removeFromCart: (itemId) => set((state) => ({
        cart: state.cart.filter(item => item.id !== itemId)
      })),
      clearCart: () => set(() => ({ cart: [] })),

     // --- 订单操作 ---
CreateOrder: (order) => set((state) => ({
  orders: [...state.orders, order]
})),
updateOrderStatus: (orderId, status) => set(() => ({})),
      // --- 任务操作 ---
      completeTask: (taskId) => set((state) => ({
        completedTasks: [...state.completedTasks, taskId]
      })),

      // --- 引导操作 ---
      closeGuide: () => set(() => ({ showGuide: false })),
    }),
    { name: 'jinxiu-bobo-store' }
  )
);