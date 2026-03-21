// 锦绣饽饽小游戏 - 完整类型定义
export interface UserStats {
  nickname: string;
  level: number;
  title: string;
  flourCoin: number;
  blessing: number;
  coupon: number;
  exp: number;
  avatar: string;
  orders: any[];
  backpack: any[];
}

export interface BoboProduct {
  id: string;
  name: string;
  price: number;
  image: string;
  desc: string;
  type: string;
}

export interface Work {
  id: string;
  name: string;
  image: string;
  createTime: string;
  status: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

// src/types/index.ts
export interface Order {
  id: number;
  orderNo: string; // 补这个！
  status: 'pending' | 'paid' | 'shipping' | 'completed';
  items: { id: number; name: string; count: number; price: number }[];
  totalPrice: number;
}

export interface BackpackItem {
  id: string;
  name: string;
  image: string;
  count: number;
  type: string;
  icon:any;
  desc:any;
}

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  icon: string;
  unlocked: boolean;
  reward: number;
}

// 基础页面类型
export type PageProps = {
  title?: string;
};