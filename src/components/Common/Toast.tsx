import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Info } from 'lucide-react';
import { useToastStore } from '@/store/useToastStore';

const Toast: React.FC = () => {
  const { message, type, hideToast } = useToastStore();

  // 根据类型选择图标和颜色
  const getToastConfig = () => {
    switch (type) {
      case 'success':
        return { icon: <CheckCircle size={18} />, bg: 'bg-green-500' };
      case 'error':
        return { icon: <XCircle size={18} />, bg: 'bg-red-500' };
      case 'info':
        return { icon: <Info size={18} />, bg: 'bg-bobo-gold' };
      default:
        return { icon: <Info size={18} />, bg: 'bg-bobo-gold' };
    }
  };

  const { icon, bg } = getToastConfig();

  if (!message) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[500] flex items-center gap-2 bg-black/80 text-white px-6 py-3 rounded-full text-sm font-bold shadow-2xl"
        onClick={hideToast}
      >
        <span className={bg}>{icon}</span>
        <span>{message}</span>
      </motion.div>
    </AnimatePresence>
  );
};

export default Toast;