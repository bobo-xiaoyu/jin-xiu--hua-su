import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

// 酥层折叠交互组件 - 兰花酥专属
const LayerFoldInteraction = ({ onComplete }: { onComplete: () => void }) => {
  const { t } = useTranslation();
  const [foldCount, setFoldCount] = useState(0); // 当前折叠次数（0-3）
  const [isFolding, setIsFolding] = useState(false); // 是否正在折叠动画中
  const [isTransitioning, setIsTransitioning] = useState(false); // 是否正在跳转到下一步
  const [layersVisible, setLayersVisible] = useState(0); // 可见层次数量
  const [doughTransform, setDoughTransform] = useState({
    scale: 1,
    rotate: 0,
    x: 0,
    y: 0
  });
  const [progress, setProgress] = useState(0); // 进度0-100
  const [particles, setParticles] = useState<Array<{id: number, x: number, y: number, vx: number, vy: number, life: number}>>([]);
  const [showLayersAnimation, setShowLayersAnimation] = useState(false); // 显示层次展开动画
  const [buttonText, setButtonText] = useState(t('craft.layerFold.buttonInitial')); // 按钮文字

  const onCompleteRef = useRef(onComplete);
  const isMountedRef = useRef(true);
  const particleIdRef = useRef(0);

  // 保持onCompleteRef最新
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // 粒子系统效果
  useEffect(() => {
    if (particles.length === 0) return;

    const interval = setInterval(() => {
      setParticles(prev => {
        const updated = prev.map(p => ({
          ...p,
          x: p.x + p.vx * 1.5,
          y: p.y + p.vy * 1.5,
          life: p.life - 0.05
        })).filter(p => p.life > 0);
        return updated;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [particles.length]);

  // 更新进度条
  useEffect(() => {
    const newProgress = (foldCount / 3) * 100;
    setProgress(newProgress);

    // 更新按钮文字
    if (foldCount < 3) {
      setButtonText(t('craft.layerFold.buttonProgress', { current: foldCount + 1, total: 3 }));
    } else {
      setButtonText(t('craft.layerFold.buttonCompleted'));
    }
  }, [foldCount, t]);

  // 折叠动画序列：擀平→对折→擀平
  const foldAnimation = async () => {
    if (isFolding || foldCount >= 3) return;

    setIsFolding(true);
    const currentFold = foldCount + 1;

    // 生成面粉粒子效果
    const newParticles = Array.from({ length: 12 }).map(() => ({
      id: particleIdRef.current++,
      x: 50 + (Math.random() - 0.5) * 30,
      y: 50 + (Math.random() - 0.5) * 30,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6 - 2,
      life: 0.8 + Math.random() * 0.4
    }));
    setParticles(prev => [...prev, ...newParticles]);

    // 动画步骤1：擀平（面团展开）
    setDoughTransform({ scale: 1.2, rotate: 0, x: 0, y: 0 });
    await new Promise(resolve => setTimeout(resolve, 300));

    // 动画步骤2：对折（面团对折）
    setDoughTransform({ scale: 0.8, rotate: 180, x: 10, y: -10 });
    await new Promise(resolve => setTimeout(resolve, 400));

    // 动画步骤3：再次擀平（面团展开）
    setDoughTransform({ scale: 1.1, rotate: 0, x: 0, y: 0 });
    await new Promise(resolve => setTimeout(resolve, 300));

    // 动画步骤4：恢复原状，增加层次
    setDoughTransform({ scale: 1, rotate: 0, x: 0, y: 0 });

    // 显示层次展开动画
    setShowLayersAnimation(true);
    setLayersVisible(prev => prev + 2); // 每次折叠增加2个可见层次

    // 更新折叠计数
    const newFoldCount = currentFold;
    setFoldCount(newFoldCount);

    // 隐藏层次动画
    setTimeout(() => setShowLayersAnimation(false), 800);

    setIsFolding(false);

    // 如果完成3次折叠，自动进入下一步
    if (newFoldCount >= 3) {
      setTimeout(() => {
        if (isMountedRef.current) {
          setIsTransitioning(true);
          setTimeout(() => {
            if (isMountedRef.current && onCompleteRef.current) {
              onCompleteRef.current();
            }
          }, 1000);
        }
      }, 1500);
    }
  };

  // 面团样式 - 根据折叠次数显示不同层次
  const getDoughStyle = () => {
    const baseColor = '#FFF8DC'; // 米白面坯
    const oilColor = '#F4D03F'; // 微黄油酥

    // 根据可见层次数量创建渐变
    const layerCount = Math.max(1, Math.min(16, layersVisible));

    if (layerCount > 1) {
      const layers = [];
      for (let i = 0; i < layerCount; i++) {
        const progress = i / (layerCount - 1);
        const color = i % 2 === 0 ? baseColor : oilColor;
        const radius = 30 + progress * 40;
        layers.push(`radial-gradient(circle at ${30 + i * 5}% ${30 + i * 3}%,
          ${color} ${radius - 3}%, transparent ${radius}%)`);
      }
      return { background: layers.join(', ') };
    }

    return { background: `radial-gradient(circle at 30% 30%, ${baseColor} 20%, ${oilColor} 80%)` };
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      {/* 标题和说明 */}
      <h3 style={{ color: '#5D2E0A', marginBottom: '15px' }}>{t('craft.layerFold.title')}</h3>
      <p style={{ color: '#7D5D3B', marginBottom: '20px', fontSize: '14px' }}>
        {t('craft.layerFold.description')}
      </p>

      {/* 顶部简笔动态插画区域 */}
      <div style={{
        height: '80px',
        background: 'linear-gradient(135deg, #FFF8E1, #FFE4B5)',
        borderRadius: '12px',
        border: '2px solid #F4D03F',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* 简笔插画：面团从厚片→折叠→擀平→酥层变多 */}
        <motion.div
          animate={{
            scale: [1, 0.7, 1.2, 1],
            rotate: [0, 90, 0, 0],
            x: [-20, 20, -20, 0]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            repeatType: 'reverse'
          }}
          style={{
            width: '40px',
            height: '40px',
            background: '#FFF8DC',
            borderRadius: '50%',
            border: '2px solid #F4D03F',
            marginRight: '10px',
            position: 'relative',
            zIndex: 2
          }}
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 0.8, 1],
            rotate: [0, 0, 180, 0],
            x: [0, 10, -10, 0]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            repeatType: 'reverse',
            delay: 0.5
          }}
          style={{
            width: '40px',
            height: '40px',
            background: 'repeating-linear-gradient(45deg, #FFF8DC, #FFF8DC 5px, #F4D03F 5px, #F4D03F 10px)',
            borderRadius: '30%',
            border: '2px solid #F4D03F',
            marginRight: '10px',
            position: 'relative',
            zIndex: 2
          }}
        />
        <motion.div
          animate={{
            scale: [1, 1.5, 1, 1.2],
            rotate: [0, 0, 0, 0],
            x: [0, 0, 0, 0]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            repeatType: 'reverse',
            delay: 1
          }}
          style={{
            width: '40px',
            height: '40px',
            background: 'repeating-radial-gradient(circle, #FFF8DC, #FFF8DC 3px, #F4D03F 3px, #F4D03F 6px)',
            borderRadius: '20%',
            border: '2px solid #F4D03F',
            position: 'relative',
            zIndex: 2
          }}
        />

        {/* 流动背景 */}
        <div style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          background: 'linear-gradient(90deg, transparent, rgba(244, 208, 63, 0.1), transparent)',
          animation: 'flow 3s infinite linear'
        }} />

        <style>{`
          @keyframes flow {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
        `}</style>
      </div>

      {/* 状态反馈区 */}
      <div style={{
        background: 'linear-gradient(135deg, #FFF8E1, #FFE4B5)',
        borderRadius: '12px',
        border: '2px solid #E8C28B',
        padding: '15px',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '15px'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          background: '#FFE4B5',
          borderRadius: '50%',
          border: '2px solid #8B4513',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px'
        }}>
          🥟
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ color: '#5D2E0A', fontWeight: 'bold', marginBottom: '5px' }}>
            {t('craft.layerFold.statusTitle')}
          </div>
          <div style={{ color: '#7D5D3B', fontSize: '14px' }}>
            {t('craft.layerFold.statusDescription')}
          </div>
        </div>
      </div>

      {/* 面团可视化区域 */}
      <div style={{ position: 'relative', height: '200px', marginBottom: '25px' }}>
        {/* 面团 */}
        <motion.div
          animate={doughTransform}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          style={{
            width: '120px',
            height: '120px',
            borderRadius: '30%',
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            border: '3px solid #8B4513',
            ...getDoughStyle(),
            boxShadow: '0 6px 20px rgba(139, 69, 19, 0.3)',
            zIndex: 1
          }}
        >
          {/* 层次纹理 */}
          {layersVisible > 0 && (
            <div style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              background: `repeating-radial-gradient(circle at 50% 50%,
                transparent 0px,
                rgba(244, 208, 63, ${0.1 + layersVisible * 0.02}) ${2 + layersVisible}px,
                transparent ${4 + layersVisible * 2}px,
                rgba(255, 253, 220, ${0.05 + layersVisible * 0.01}) ${6 + layersVisible * 2}px,
                transparent ${10 + layersVisible * 2}px)`,
              borderRadius: 'inherit',
              pointerEvents: 'none'
            }} />
          )}

          {/* 层次展开动画 */}
          {showLayersAnimation && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{
                opacity: [0.3, 0.6, 0.3],
                scale: [1, 1.2, 1]
              }}
              transition={{ duration: 0.8 }}
              style={{
                position: 'absolute',
                width: '120%',
                height: '120%',
                left: '-10%',
                top: '-10%',
                background: `radial-gradient(circle,
                  transparent 30%,
                  rgba(244, 208, 63, 0.2) 50%,
                  rgba(255, 253, 220, 0.1) 70%,
                  transparent 100%)`,
                borderRadius: 'inherit',
                pointerEvents: 'none',
                zIndex: -1,
                filter: 'blur(2px)'
              }}
            />
          )}
        </motion.div>

        {/* 面粉粒子效果 */}
        <div style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 10
        }}>
          {particles.map(particle => (
            <motion.div
              key={particle.id}
              initial={{ opacity: 1, scale: 1 }}
              animate={{ opacity: particle.life, scale: particle.life }}
              style={{
                position: 'absolute',
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                width: '6px',
                height: '6px',
                background: 'radial-gradient(circle, #FFFFFF 30%, #F5F5F5 70%)',
                borderRadius: '50%',
                transform: 'translate(-50%, -50%)',
                filter: 'blur(1px)',
                boxShadow: '0 0 4px #FFFFFF'
              }}
            />
          ))}
        </div>
      </div>

      {/* 进度条 */}
      <div style={{ marginBottom: '25px' }}>
        <div style={{
          width: '100%',
          height: '20px',
          background: '#E8C28B',
          borderRadius: '10px',
          overflow: 'hidden',
          marginBottom: '10px',
          border: '2px solid #8B4513'
        }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', stiffness: 100 }}
            style={{
              height: '100%',
              background: `linear-gradient(to right,
                ${progress > 80 ? '#9B59B6' : progress > 50 ? '#8E44AD' : '#7D3C98'},
                ${progress > 80 ? '#8E44AD' : progress > 50 ? '#9B59B6' : '#8E44AD'})`,
              borderRadius: '10px',
              boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.3)'
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ color: '#8B4513', fontWeight: 'bold', fontSize: '16px' }}>
            {t('craft.layerFold.progressLabel', { count: foldCount })}/{foldCount}/3
          </div>
          <div style={{ color: '#7D5D3B', fontSize: '14px' }}>
            {foldCount < 3 ? t('craft.layerFold.foldsRemaining', { count: 3 - foldCount }) : t('craft.layerFold.completed')}
          </div>
        </div>
      </div>

      {/* 折叠完成提示 */}
      {foldCount >= 3 && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          style={{
            color: '#27AE60',
            fontWeight: 'bold',
            padding: '15px',
            background: 'rgba(39, 174, 96, 0.1)',
            borderRadius: '12px',
            border: '2px solid #27AE60',
            marginBottom: '20px',
            textAlign: 'center'
          }}
        >
          {t('craft.layerFold.completionMessage')}
        </motion.div>
      )}

      {/* 核心互动按钮 */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        whileHover={{ scale: foldCount < 3 && !isFolding ? 1.05 : 1 }}
        onClick={foldAnimation}
        disabled={isFolding || foldCount >= 3}
        style={{
          padding: '15px 40px',
          background: isFolding
            ? 'linear-gradient(to bottom, #95A5A6, #7F8C8D)'
            : foldCount >= 3
            ? 'linear-gradient(to bottom, #27AE60, #2ECC71)'
            : 'linear-gradient(to bottom, #9B59B6, #8E44AD, #9B59B6)',
          color: 'white',
          border: 'none',
          borderRadius: '15px',
          fontWeight: 'bold',
          fontSize: '18px',
          cursor: foldCount < 3 && !isFolding ? 'pointer' : 'not-allowed',
          borderBottom: '4px solid #6C3483',
          textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
          transition: 'all 0.2s',
          opacity: isFolding ? 0.7 : 1,
          width: '100%',
          marginBottom: '15px'
        }}
      >
        {isFolding ? t('craft.layerFold.foldingInProgress') : buttonText}
      </motion.button>

      {/* 自动跳转提示 */}
      {foldCount >= 3 && !isTransitioning && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            color: '#7D5D3B',
            fontSize: '14px',
            textAlign: 'center',
            marginBottom: '20px'
          }}
        >
          {t('craft.layerFold.autoProceed')}
        </motion.div>
      )}

      {/* 手动下一步按钮（备用） */}
      {foldCount >= 3 && !isTransitioning && (
        <motion.button
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.05 }}
          onClick={() => {
            if (isMountedRef.current && onCompleteRef.current) {
              setIsTransitioning(true);
              onCompleteRef.current();
            }
          }}
          style={{
            padding: '12px 30px',
            background: 'linear-gradient(to bottom, #27AE60, #2ECC71)',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontWeight: 'bold',
            fontSize: '16px',
            cursor: 'pointer',
            boxShadow: '0 4px 0 #219653, 0 6px 15px rgba(39, 174, 96, 0.3)',
            marginTop: '10px',
            transition: 'all 0.2s'
          }}
        >
          {t('craft.layerFold.manualProceed')}
        </motion.button>
      )}

      {/* 底部说明文字 */}
      <div style={{
        color: '#7D5D3B',
        fontSize: '13px',
        lineHeight: '1.5',
        background: 'rgba(139, 69, 19, 0.05)',
        padding: '12px',
        borderRadius: '10px',
        border: '1px dashed #8B4513',
        marginTop: '20px'
      }}>
        <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#5D2E0A' }}>
          {t('craft.layerFold.traditionalTitle')}
        </div>
        <div>{t('craft.layerFold.bullet1')}</div>
        <div>{t('craft.layerFold.bullet2')}</div>
        <div>{t('craft.layerFold.bullet3')}</div>
      </div>
    </div>
  );
};

export default LayerFoldInteraction;