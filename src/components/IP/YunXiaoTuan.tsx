import React from 'react';
import { motion } from 'framer-motion';
import { cn } from "@/hooks/useCn"; // 把 hook 改成 hooks

interface YunXiaoTuanProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  dialog?: string;
  className?: string;
  animate?: boolean;
}

const YunXiaoTuan: React.FC<YunXiaoTuanProps> = ({
  size = 'md',
  dialog,
  className,
  animate = true,
}) => {
  // 尺寸映射
  const sizeMap = {
    sm: 'w-12 h-12',
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
    xl: 'w-48 h-48',
  };

  return (
    <div className={cn('relative flex flex-col items-center', className)}>
      {/* 对话气泡 */}
      {dialog && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="absolute -top-16 bg-white px-4 py-2 rounded-2xl shadow-lg border-2 border-bobo-gold text-sm font-bold text-bobo-wood z-10 whitespace-nowrap max-w-[200px] text-center"
        >
          {dialog}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-b-2 border-r-2 border-bobo-gold rotate-45" />
        </motion.div>
      )}

      {/* 云小团主体（修复面团质感，优化动效） */}
      <motion.div
        className={cn(
          'ip-container dough',
          sizeMap[size],
          animate ? 'animate-breathe' : ''
        )}
      >
        {/* 云小团SVG（优化造型，更软萌） */}
        <svg viewBox="0 0 100 100" className="w-full h-full p-2">
          <circle cx="50" cy="55" r="35" fill="#FFF" stroke="#F8B195" strokeWidth="2" />
          {/* 眼睛 */}
          <circle cx="38" cy="42" r="6" fill="#333" />
          <circle cx="62" cy="42" r="6" fill="#333" />
          <circle cx="36" cy="40" r="2" fill="#FFF" />
          <circle cx="60" cy="40" r="2" fill="#FFF" />
          {/* 嘴巴 */}
          <path d="M40 65 Q50 75 60 65" stroke="#C04851" strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* 耳朵（面团耳朵，更贴合花饽饽） */}
          <path d="M20 35 Q10 25 25 20" stroke="#FDF6E3" strokeWidth="6" fill="#FDF6E3" strokeLinecap="round" />
          <path d="M80 35 Q90 25 75 20" stroke="#FDF6E3" strokeWidth="6" fill="#FDF6E3" strokeLinecap="round" />
          {/* 腮红 */}
          <circle cx="28" cy="55" r="8" fill="#F8B195" opacity="0.5" />
          <circle cx="72" cy="55" r="8" fill="#F8B195" opacity="0.5" />
        </svg>
      </motion.div>
    </div>
  );
};

export default YunXiaoTuan;