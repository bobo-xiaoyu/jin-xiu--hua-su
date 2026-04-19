import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home/Home';
import Learn from './pages/Learn/Learn';
import Craft from './pages/Craft/Craft';
import Community from './pages/Community/Community';
import Shop from './pages/Shop';
import Profile from './pages/Profile/Profile';
import Backpack from './pages/Backpack/Backpack';
import Orders from './pages/Orders/Orders';
import Story from './pages/Story/Story';
import Task from './pages/Task';
import MessagesPage from './pages/MessagesPage';
import DecoratePage from './pages/DecoratePage';
import CollectionPage from './pages/Collection';
import LikesPage from './pages/LikesPage';
import WalletPage from './pages/WalletPage';

const router = createBrowserRouter([
  // 1. 将根路径设为登录页面，保证每个人先登录账号
  { path: '/', element: <Login /> },
  
  // 2. 登录后的主页路径改为 /home
  { path: '/home', element: <Home /> },
  
  // 3. 其他功能页面保留
  { path: '/login', element: <Login /> },
  { path: '/learn', element: <Learn /> },
  { path: '/craft', element: <Craft /> },
  { path: '/community', element: <Community /> },
  { path: '/shop', element: <Shop /> },
  { path: '/profile', element: <Profile /> },
  { path: '/backpack', element: <Backpack /> },
  { path: '/orders', element: <Orders /> },
  { path: '/story', element: <Story /> },
  { path: '/task', element: <Task /> },
  { path: '/messages', element: <MessagesPage /> },
  { path: '/decoratepage', element: <DecoratePage /> },
  { path: '/collection', element: <CollectionPage /> },
  { path: '/likespage', element: <LikesPage /> },
  { path: '/walletpage', element: <WalletPage /> },
  
  // 4. 自动重定向：如果访问了不存在的路径，统一回到首页
  { path: '*', element: <Navigate to="/home" replace /> }
]);

export default function App() {
  return <RouterProvider router={router} />;
}