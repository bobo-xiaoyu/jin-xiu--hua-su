import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import YunXiaoTuan from './YunXiaoTuan';
import { useGameStore } from '@/store/useGameStore';
import { useToastStore } from '@/store/useToastStore';

// 引导步骤（贴合游戏核心玩法）
const guideSteps = [
  { content: "哈喽！我是云小团，欢迎来到锦绣饽饽大世界～", expression: "🌟" },
  { content: "这里是胶东花饽饽非遗文化乐园，能学手艺、做饽饽、识文化～", expression: "🎨" },
  { content: "点击底部中间的「制作」按钮，开启你的匠心之旅吧！", expression: "🤲" },
  { content: "完成制作还能发布到社区，甚至提交工厂定制成真实饽饽哦～", expression: "🎁" },
];

const NewbieGuide: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const { showGuide, closeGuide, addCoin, addBlessing } = useGameStore();
  const { showToast } = useToastStore();

  // 引导完成奖励
  const handleGuideComplete = () => {
    closeGuide();
    addCoin(500);
    addBlessing(50);
    showToast('新手引导完成！获得500面粉币+50福气值', 'success');
  };

  // 下一步
  const handleNext = () => {
    if (currentStep < guideSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleGuideComplete();
    }
  };

  if (!showGuide) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[400] bg-black/70 backdrop-blur-sm flex items-center justify-center p-8"
        onClick={handleNext}
      >
        <div className="relative w-full max-w-xs flex flex-col items-center">
          {/* 云小团IP */}
          <YunXiaoTuan size="xl" className="mb-8" />

          {/* 引导气泡（修复样式，更贴合国风） */}
          <motion.div
            key={currentStep}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mt-4 bg-white rounded-[32px] p-6 shadow-2xl border-4 border-bobo-gold relative w-full"
          >
            <div className="absolute -top-4 left-6 bg-bobo-red text-white text-[10px] px-3 py-1 rounded-full font-bold">
              云小团小助手
            </div>
            <p className="text-bobo-wood font-bold leading-relaxed text-center">
              {guideSteps[currentStep].content}
            </p>
            <div className="mt-6 flex justify-between items-center">
              <span className="text-xs text-gray-400 font-medium">
                步骤 {currentStep + 1} / {guideSteps.length}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="btn-primary py-2 px-6 text-sm"
              >
                {currentStep === guideSteps.length - 1 ? "开始探索～" : "下一步"}
              </button>
            </div>
          </motion.div>

          {/* 背景装饰（国风圆圈） */}
          <div className="absolute -z-10 w-64 h-64 bg-bobo-gold/20 rounded-full blur-3xl" />
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default NewbieGuide;