import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PlusCircle, Users, ShoppingBag, User } from 'lucide-react';
import { cn } from '@/hooks/useCn';

const navItems = [
  { path: '/craft', icon: <PlusCircle />, label: '制作', isMain: true },
  { path: '/community', icon: <Users />, label: '社区' },
  { path: '/shop', icon: <ShoppingBag />, label: '商城' },
  { path: '/profile', icon: <User />, label: '我的' },
];

const BottomNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-bobo-gold/20 px-6 py-3 flex justify-between items-center">
      {navItems.map((item) => (
        <button
          key={item.path}
          onClick={() => navigate(item.path)}
          className={cn(
            'flex flex-col items-center gap-1 transition-all duration-300',
            currentPath === item.path ? 'text-bobo-red' : 'text-gray-400',
            item.isMain ? 'relative -top-6' : ''
          )}
        >
          {item.isMain ? (
            <div className="w-14 h-14 bg-bobo-red rounded-full flex items-center justify-center shadow-lg">
              {item.icon}
            </div>
          ) : (
            item.icon
          )}
          {!item.isMain && (
            <span className="text-[10px] font-bold">{item.label}</span>
          )}
        </button>
      ))}
    </nav>
  );
};

export default BottomNav;