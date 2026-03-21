// src/data/mockData.ts
export interface Post {
  id: number;
  author: string;
  content: string;
  likes: number;
  comments: number;
}

export interface Task {
  id: string;
  name: string;
  reward: number;
}

export const COMMUNITY_POSTS: Post[] = [
  { id: 1, author: '饽饽大师', content: '今天做了胶东花饽饽，太好看啦！', likes: 120, comments: 23 },
  { id: 2, author: '新手小厨', content: '第一次尝试，味道还不错～', likes: 45, comments: 8 },
  { id: 3, author: '非遗传承人', content: '传统手艺需要大家一起传承！', likes: 320, comments: 56 },
];

export const TASKS: Task[] = [
  { id: 'sign-in', name: '每日签到', reward: 100 },
  { id: 'craft', name: '制作饽饽', reward: 200 },
];