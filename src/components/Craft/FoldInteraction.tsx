import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

// 花瓣翻折交互组件
const FoldInteraction = ({ onComplete }: { onComplete: () => void }) => {
  const { t } = useTranslation();
  const [foldedPetals, setFoldedPetals] = useState(0);
  const [petalAngles, setPetalAngles] = useState<number[]>(Array(6).fill(0)); // 6个花瓣的角度
  const [isFolding, setIsFolding] = useState(false);
  const [currentPetal, setCurrentPetal] = useState<number | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const onCompleteRef = useRef(onComplete);
  const isMountedRef = useRef(true);

  // 保持onCompleteRef最新
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    return () => {
      console.log('🗑️ FoldInteraction组件卸载');
      isMountedRef.current = false;
    };
  }, []);

  const targetFolds = 6; // 兰花酥有6个花瓣需要翻折

  // 处理花瓣翻折
  const handlePetalFold = (petalIndex: number) => {
    if (isFolding || foldedPetals >= targetFolds || petalAngles[petalIndex] >= 90) return;

    console.log('🎯 开始翻折花瓣:', petalIndex);
    setIsFolding(true);
    setCurrentPetal(petalIndex);

    // 更新花瓣角度
    setPetalAngles(prev => {
      const newAngles = [...prev];
      newAngles[petalIndex] = 90; // 翻折到90度
      return newAngles;
    });

    // 增加翻折计数
    setFoldedPetals(prev => {
      const newCount = prev + 1;

      // 检查是否所有花瓣都翻折完成
      if (newCount >= targetFolds) {
        console.log('🎯 所有花瓣翻折完成');
        // 显示完成状态，稍后调用onComplete
        setTimeout(() => {
          if (!isMountedRef.current) return;
          console.log('🚀 翻折完成，准备调用onComplete');
          setIsTransitioning(true);
          setTimeout(() => {
            if (!isMountedRef.current) return;
            try {
              onCompleteRef.current();
              console.log('✅ onComplete调用成功');
            } catch (error) {
              console.error('❌ 调用onComplete失败:', error);
            }
          }, 500);
        }, 1000);
      }

      return newCount;
    });

    // 重置状态
    setTimeout(() => {
      setIsFolding(false);
      setCurrentPetal(null);
    }, 500);
  };

  // 获取花瓣位置（六边形排列）
  const getPetalPosition = (index: number) => {
    const radius = 40; // 距离中心点的距离
    const angle = (index * 60 * Math.PI) / 180; // 60度间隔
    const centerX = 50; // 中心点X (百分比)
    const centerY = 50; // 中心点Y (百分比)

    return {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
      rotation: (index * 60) + 90 // 花瓣初始方向
    };
  };

  // 计算整体进度百分比
  const progressPercentage = (foldedPetals / targetFolds) * 100;

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h3 style={{ color: '#5D2E0A', marginBottom: '20px' }}>{t('craft.foldInteraction.title')}</h3>
      <p style={{ color: '#7D5D3B', marginBottom: '20px' }}>
        {t('craft.foldInteraction.description', { targetFolds })}
      </p>

      {/* 花酥可视化 */}
      <div style={{
        position: 'relative',
        width: '250px',
        height: '250px',
        margin: '0 auto 20px',
        background: '#FFE4B5',
        borderRadius: '50%',
        border: '3px solid #8B4513',
        overflow: 'hidden',
        boxShadow: '0 8px 20px rgba(139, 69, 19, 0.2)'
      }}>
        {/* 花蕊 */}
        <div style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: '40px',
          height: '40px',
          background: '#F39C12',
          borderRadius: '50%',
          border: '2px solid #D35400',
          zIndex: 2
        }}>
          <div style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            background: 'radial-gradient(circle, #F1C40F 30%, #F39C12 70%)',
            borderRadius: '50%'
          }} />
        </div>

        {/* 花瓣 */}
        {Array.from({ length: 6 }).map((_, index) => {
          const position = getPetalPosition(index);
          const isFolded = petalAngles[index] >= 90;

          return (
            <motion.div
              key={index}
              whileTap={{ scale: 0.9 }}
              onClick={() => handlePetalFold(index)}
              animate={{
                x: `${position.x}%`,
                y: `${position.y}%`,
                rotate: position.rotation + petalAngles[index],
                scale: currentPetal === index ? 0.95 : 1,
                opacity: isFolded ? 0.8 : 1
              }}
              transition={{
                type: 'spring',
                stiffness: 200,
                damping: 15
              }}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                transform: `translate(-50%, -50%)`,
                width: '50px',
                height: '80px',
                background: isFolded
                  ? 'linear-gradient(to bottom, #E74C3C, #C0392B)'
                  : 'linear-gradient(to bottom, #E84393, #D63031)',
                borderRadius: '50% 50% 40% 40%',
                cursor: isFolded ? 'default' : 'pointer',
                transformOrigin: 'center 20px',
                zIndex: isFolded ? 1 : 3,
                filter: isFolded ? 'brightness(0.9)' : 'brightness(1)',
                boxShadow: isFolded
                  ? '0 4px 8px rgba(0,0,0,0.2)'
                  : '0 6px 12px rgba(0,0,0,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {isFolded ? (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  style={{
                    fontSize: '20px',
                    color: '#F1C40F'
                  }}
                >
                  ✓
                </motion.div>
              ) : (
                <motion.div
                  animate={{
                    scale: [1, 1.1, 1]
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity
                  }}
                  style={{
                    width: '10px',
                    height: '10px',
                    background: 'rgba(255, 255, 255, 0.7)',
                    borderRadius: '50%'
                  }}
                />
              )}
            </motion.div>
          );
        })}

        {/* 翻折指导线 */}
        {foldedPetals < targetFolds && (
          <div style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 4
          }}>
            {petalAngles.map((angle, index) => {
              if (angle >= 90) return null; // 已翻折的不显示
              const position = getPetalPosition(index);
              return (
                <motion.div
                  key={index}
                  animate={{
                    opacity: [0.3, 0.7, 0.3],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity
                  }}
                  style={{
                    position: 'absolute',
                    left: `${position.x}%`,
                    top: `${position.y}%`,
                    transform: 'translate(-50%, -50%)',
                    width: '60px',
                    height: '60px',
                    border: '2px dashed #27AE60',
                    borderRadius: '50%',
                    pointerEvents: 'none'
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* 进度条 */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{
          width: '100%',
          height: '20px',
          background: '#E8C28B',
          borderRadius: '10px',
          overflow: 'hidden',
          marginBottom: '10px'
        }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 0.5 }}
            style={{
              height: '100%',
              background: 'linear-gradient(to right, #9B59B6, #8E44AD)',
              borderRadius: '10px'
            }}
          />
        </div>
        <div style={{ color: '#8B4513', fontWeight: 'bold' }}>
          {t('craft.foldInteraction.progress', { foldedPetals, targetFolds })}
        </div>
        <div style={{ color: '#7D5D3B', fontSize: '14px', marginTop: '5px' }}>
          {foldedPetals < targetFolds
            ? t('craft.foldInteraction.instruction')
            : t('craft.foldInteraction.completionMessage')}
        </div>
      </div>

      {/* 完成状态 */}
      {foldedPetals >= targetFolds && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          style={{
            color: '#27AE60',
            fontWeight: 'bold',
            padding: '15px',
            background: 'rgba(39, 174, 96, 0.15)',
            borderRadius: '12px',
            marginTop: '20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '15px',
            border: '2px solid #27AE60',
            boxShadow: '0 4px 15px rgba(39, 174, 96, 0.2)'
          }}
        >
          {/* 庆祝动画 */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            style={{
              fontSize: '40px',
              marginBottom: '5px'
            }}
          >
            🌸
          </motion.div>

          <div style={{ fontSize: '16px', textAlign: 'center' }}>
            {t('craft.foldInteraction.successMessage')}
          </div>

          {/* 自动跳转提示 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            style={{
              fontSize: '14px',
              color: '#7D5D3B',
              textAlign: 'center'
            }}
          >
            {t('craft.foldInteraction.autoProceed')}
          </motion.div>
        </motion.div>
      )}

      {/* 手动下一步按钮（备用） */}
      {foldedPetals >= targetFolds && !isTransitioning && (
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            if (!isMountedRef.current) return;
            console.log('🎯 手动点击"进行下一步"按钮（翻折）');
            setIsTransitioning(true);
            try {
              onCompleteRef.current();
              console.log('✅ onComplete调用成功');
            } catch (error) {
              console.error('❌ 调用onComplete失败:', error);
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
            marginTop: '15px',
            transition: 'all 0.2s',
            opacity: isTransitioning ? 0.7 : 1
          }}
          whileHover={{ scale: 1.05 }}
          disabled={isTransitioning}
        >
          {isTransitioning ? t('common.processing') : t('common.nextStep')}
        </motion.button>
      )}

      {/* 操作提示 */}
      <div style={{
        color: '#7D5D3B',
        fontSize: '12px',
        marginTop: '15px',
        lineHeight: '1.4',
        background: 'rgba(139, 69, 19, 0.05)',
        padding: '10px',
        borderRadius: '8px',
        border: '1px dashed #8B4513'
      }}>
        <div style={{ fontWeight: 'bold', marginBottom: '3px' }}>{t('craft.foldInteraction.tipsTitle')}</div>
        <div>• {t('craft.foldInteraction.tip1')}</div>
        <div>• {t('craft.foldInteraction.tip2')}</div>
        <div>• {t('craft.foldInteraction.tip3')}</div>
        <div>• {t('craft.foldInteraction.tip4')}</div>
      </div>
    </div>
  );
};

export default FoldInteraction;