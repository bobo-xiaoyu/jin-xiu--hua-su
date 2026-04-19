import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

// 菊花酥切割交互组件 - 剪马牙口
const ChrysanthemumCutInteraction = ({ onComplete }: { onComplete: () => void }) => {
  const { t } = useTranslation();
  const [cutCount, setCutCount] = useState(0);
  const [scissorsPosition, setScissorsPosition] = useState({ x: 50, y: 50 });
  const [isCutting, setIsCutting] = useState(false);
  const [cuts, setCuts] = useState<Array<{id: number, angle: number, isCut: boolean}>>([]);
  const [doughRotation, setDoughRotation] = useState(0);
  const [showGuide, setShowGuide] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);

  const onCompleteRef = useRef(onComplete);
  const isMountedRef = useRef(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 保持onCompleteRef最新
  onCompleteRef.current = onComplete;

  useEffect(() => {
    console.log('🏗️ ChrysanthemumCutInteraction组件挂载');

    // 初始化12个切口位置（均匀分布在圆周上）
    const initialCuts = Array.from({ length: 12 }).map((_, index) => ({
      id: index,
      angle: index * 30, // 30度一个切口
      isCut: false
    }));
    setCuts(initialCuts);

    return () => {
      console.log('🗑️ ChrysanthemumCutInteraction组件卸载');
      isMountedRef.current = false;
      // 清除超时
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);

  // 自动完成检查
  useEffect(() => {
    const completedCuts = cuts.filter(cut => cut.isCut).length;
    setCutCount(completedCuts);

    if (completedCuts === 12 && !showSuccess) {
      console.log('🎯 所有马牙口切割完成');
      setShowSuccess(true);

      // 清除之前的超时（如果有）
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // 2秒后自动完成步骤
      timeoutRef.current = setTimeout(() => {
        console.log('🚀 ChrysanthemumCutInteraction完成，调用onComplete');
        try {
          onCompleteRef.current();
          console.log('✅ 成功调用onComplete回调');
        } catch (error) {
          console.error('❌ 调用onComplete失败:', error);
        }
        timeoutRef.current = null;
      }, 2000);
    }

    // 清理函数：组件卸载或依赖项变化时清除超时
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [cuts, showSuccess]);

  // 计算进度百分比
  const progressPercentage = (cutCount / 12) * 100;

  // 处理切割操作
  const handleCut = (cutId: number) => {
    console.log(`🖱️ handleCut被调用，cutId: ${cutId}, isCutting: ${isCutting}`);
    if (isCutting) {
      console.log(`⏳ 正在切割中，跳过此次点击`);
      return;
    }

    const cut = cuts.find(c => c.id === cutId);
    console.log(`🔍 查找切口 cutId: ${cutId}, 找到:`, cut);
    if (!cut || cut.isCut) {
      console.log(`❌ 切口不存在或已切割，cut:`, cut);
      return;
    }

    console.log(`✂️ 切割马牙口 ${cutId + 1}`);
    setIsCutting(true);

    // 更新切割状态
    setCuts(prev => prev.map(c =>
      c.id === cutId ? { ...c, isCut: true } : c
    ));

    // 移动剪刀到切割位置
    const angleRad = (cut.angle * Math.PI) / 180;
    const radius = 25; // 与getCutPosition保持一致
    const centerX = 50;
    const centerY = 50;
    const x = centerX + radius * Math.cos(angleRad);
    const y = centerY + radius * Math.sin(angleRad);

    setScissorsPosition({ x, y });

    // 旋转面团，显示下一个未切割的位置
    const nextUncut = cuts.find(c => !c.isCut && c.id !== cutId);
    if (nextUncut) {
      setDoughRotation(nextUncut.angle);
    }

    // 重置切割状态
    setTimeout(() => {
      setIsCutting(false);
      setShowGuide(false);
    }, 500);
  };

  // 计算切口位置
  const getCutPosition = (angle: number) => {
    const radius = 25; // 调整为面团半径百分比（面团直径180px，容器320px，半径≈25%）
    const centerX = 50;
    const centerY = 50;
    const angleRad = (angle * Math.PI) / 180;
    return {
      x: centerX + radius * Math.cos(angleRad),
      y: centerY + radius * Math.sin(angleRad)
    };
  };

  return (
    <div style={{ textAlign: 'center', padding: '25px 20px' }}>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: '25px' }}
      >
        <h3 style={{
          color: '#5D2E0A',
          marginBottom: '10px',
          fontSize: '22px',
          fontWeight: 'bold',
          textShadow: '1px 1px 2px rgba(139, 69, 19, 0.2)',
          background: 'linear-gradient(135deg, #C0392B, #E74C3C)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          display: 'inline-block',
          padding: '0 10px'
        }}>
          ✂️ {t('craft.chrysanthemumCut.title')}
        </h3>
        <p style={{
          color: '#7D5D3B',
          marginBottom: '0',
          fontSize: '15px',
          lineHeight: '1.5',
          maxWidth: '90%',
          margin: '0 auto',
          background: 'rgba(255, 253, 231, 0.7)',
          padding: '12px 18px',
          borderRadius: '12px',
          border: '1px solid #E8C28B',
          boxShadow: '0 2px 8px rgba(139, 69, 19, 0.1)'
        }}>
{t('craft.chrysanthemumCut.description')}
        </p>
      </motion.div>

      {/* 进度条 */}
      <div style={{ marginBottom: '25px', padding: '0 10px' }}>
        <div style={{
          height: '12px',
          background: 'linear-gradient(to right, #FDF5E6, #E8C28B)',
          borderRadius: '8px',
          overflow: 'hidden',
          marginBottom: '10px',
          border: '2px solid #8B4513',
          boxShadow: 'inset 0 2px 4px rgba(139, 69, 19, 0.2)'
        }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 0.8, type: 'spring' }}
            style={{
              height: '100%',
              background: 'linear-gradient(90deg, #27AE60, #2ECC71, #27AE60)',
              borderRadius: '8px',
              backgroundSize: '200% 100%',
              animation: 'shimmer 2s infinite linear'
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ color: '#5D2E0A', fontSize: '15px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#C0392B' }}>✂️</span>
            <span>{t('craft.chrysanthemumCut.progress', { count: cutCount })}</span>
          </div>
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{
              color: '#27AE60',
              fontSize: '14px',
              fontWeight: 'bold',
              background: 'rgba(39, 174, 96, 0.1)',
              padding: '4px 10px',
              borderRadius: '12px',
              border: '1px solid #27AE60'
            }}
          >
            {progressPercentage.toFixed(0)}% {t('craft.chrysanthemumCut.percentageComplete')}
          </motion.div>
        </div>
      </div>

      {/* 交互区域 */}
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        style={{
          position: 'relative',
          width: '320px',
          height: '320px',
          margin: '0 auto 35px',
          background: 'linear-gradient(135deg, #FDF5E6, #FFF8E1)',
          borderRadius: '20px',
          border: '4px solid #8B4513',
          overflow: 'hidden',
          boxShadow: '0 10px 30px rgba(139, 69, 19, 0.2), inset 0 0 20px rgba(255, 255, 255, 0.5)'
        }}
      >
        {/* 面团 */}
        <motion.div
          animate={{ rotate: doughRotation }}
          transition={{ duration: 0.5, type: 'spring' }}
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '180px',
            height: '180px',
            background: 'radial-gradient(circle at 30% 30%, #FFE4B5, #F5DEB3)',
            borderRadius: '50%',
            border: '4px solid #8B4513',
            boxShadow: 'inset 0 0 30px rgba(139, 69, 19, 0.3), 0 5px 15px rgba(139, 69, 19, 0.3)',
            overflow: 'hidden',
            pointerEvents: 'none'
          }}
        >
          {/* 面团纹理 */}
          <div style={{
            position: 'absolute',
            top: '10%',
            left: '20%',
            width: '40px',
            height: '40px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            filter: 'blur(2px)'
          }} />
          <div style={{
            position: 'absolute',
            bottom: '15%',
            right: '25%',
            width: '30px',
            height: '30px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            filter: 'blur(2px)'
          }} />

          {/* 馅料中心 */}
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '70px',
              height: '70px',
              background: 'radial-gradient(circle, #C0392B, #A93226)',
              borderRadius: '50%',
              border: '3px solid #78281F',
              boxShadow: 'inset 0 0 15px rgba(120, 40, 31, 0.5), 0 3px 10px rgba(120, 40, 31, 0.3)'
            }}
          >
            {/* 馅料纹理 */}
            <div style={{
              position: 'absolute',
              top: '20%',
              left: '20%',
              width: '15px',
              height: '15px',
              background: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '50%',
              filter: 'blur(1px)'
            }} />
          </motion.div>
        </motion.div>

        {/* 剪刀 */}
        <motion.div
          animate={{
            x: `${scissorsPosition.x}%`,
            y: `${scissorsPosition.y}%`,
            rotate: isCutting ? [0, 10, -10, 0] : 0
          }}
          transition={{ duration: 0.3 }}
          style={{
            position: 'absolute',
            top: '0',
            left: '0',
            transform: 'translate(-50%, -50%)',
            fontSize: '32px',
            color: '#7D5D3B',
            zIndex: 9, // 降低z-index，确保在切口标记下方
            filter: isCutting ? 'drop-shadow(0 0 12px #FF6B6B)' : 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
            pointerEvents: 'none' // 防止剪刀阻挡点击
          }}
        >
          ✂️
        </motion.div>

        {/* 切口标记 */}
        {cuts.map((cut) => {
          const pos = getCutPosition(cut.angle);
          return (
            <motion.div
              key={cut.id}
              whileHover={{ scale: 1.3, boxShadow: '0 0 20px rgba(231, 76, 60, 0.8)' }}
              whileTap={{ scale: 0.85 }}
              onClick={(e) => {
                console.log(`🎯 切口标记 ${cut.id} 被点击，isCut: ${cut.isCut}`, e);
                if (!cut.isCut) {
                  console.log(`✅ 调用 handleCut(${cut.id})`);
                  handleCut(cut.id);
                } else {
                  console.log(`⛔ 已切割，忽略点击`);
                }
              }}
              animate={{
                scale: cut.isCut ? 0 : 1,
                opacity: cut.isCut ? 0 : 1,
                boxShadow: cut.isCut
                  ? '0 0 15px rgba(39, 174, 96, 0.7)'
                  : ['0 0 12px rgba(231, 76, 60, 0.6)', '0 0 20px rgba(231, 76, 60, 0.9)', '0 0 12px rgba(231, 76, 60, 0.6)']
              }}
              style={{
                position: 'absolute',
                top: `${pos.y}%`,
                left: `${pos.x}%`,
                transform: 'translate(-50%, -50%)',
                width: '48px',
                height: '48px',
                background: cut.isCut
                  ? 'radial-gradient(circle, #27AE60, #229954)'
                  : 'radial-gradient(circle, #E74C3C, #C0392B)',
                borderRadius: '50%',
                border: `3px solid ${cut.isCut ? '#27AE60' : '#E74C3C'}`,
                cursor: cut.isCut ? 'default' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 20, // 提高z-index确保在所有元素上方
                boxShadow: cut.isCut
                  ? '0 0 15px rgba(39, 174, 96, 0.7), inset 0 0 8px rgba(255, 255, 255, 0.3)'
                  : '0 0 12px rgba(231, 76, 60, 0.6), inset 0 0 8px rgba(255, 255, 255, 0.2)',
                transition: 'all 0.2s ease'
              }}
              transition={{
                scale: { duration: 0.3 },
                opacity: { duration: 0.3 },
                boxShadow: {
                  duration: 1.5,
                  repeat: Infinity,
                  repeatType: 'reverse',
                  ease: 'easeInOut'
                }
              }}
            >
              {/* 未切割时的剪刀图标提示 */}
              {!cut.isCut && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  style={{
                    color: 'white',
                    fontSize: '20px',
                    fontWeight: 'bold',
                    textShadow: '0 1px 2px rgba(0,0,0,0.5)'
                  }}
                >
                  ✂️
                </motion.div>
              )}
              {cut.isCut && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  style={{
                    color: 'white',
                    fontSize: '24px',
                    fontWeight: 'bold',
                    textShadow: '0 1px 2px rgba(0,0,0,0.5)'
                  }}
                >
                  ✓
                </motion.div>
              )}
            </motion.div>
          );
        })}

        {/* 切割线（已切割的部分） */}
        {cuts.filter(cut => cut.isCut).map((cut) => {
          const innerRadius = 12; // 切口内端（靠近中心）
          const outerRadius = 25; // 切口外端（边缘）
          const angleRad = (cut.angle * Math.PI) / 180;

          const innerX = 50 + innerRadius * Math.cos(angleRad);
          const innerY = 50 + innerRadius * Math.sin(angleRad);
          const outerX = 50 + outerRadius * Math.cos(angleRad);
          const outerY = 50 + outerRadius * Math.sin(angleRad);

          return (
            <motion.div
              key={`line-${cut.id}`}
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: `${Math.sqrt(Math.pow(outerX - innerX, 2) + Math.pow(outerY - innerY, 2))}%` }}
              transition={{ duration: 0.5, delay: 0.1 }}
              style={{
                position: 'absolute',
                top: '0',
                left: '0',
                width: '100%',
                height: '100%',
                pointerEvents: 'none'
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: `${innerY}%`,
                  left: `${innerX}%`,
                  width: '100%',
                  height: '5px',
                  background: 'linear-gradient(90deg, #8B4513, #A0522D, #8B4513)',
                  transform: `translate(0, -50%) rotate(${cut.angle}deg)`,
                  transformOrigin: '0 50%',
                  borderRadius: '3px',
                  opacity: 0.9,
                  boxShadow: '0 1px 3px rgba(139, 69, 19, 0.5)'
                }}
              />
              {/* 切割线高光效果 */}
              <div
                style={{
                  position: 'absolute',
                  top: `${innerY}%`,
                  left: `${innerX}%`,
                  width: '100%',
                  height: '2px',
                  background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent)',
                  transform: `translate(0, -50%) rotate(${cut.angle}deg)`,
                  transformOrigin: '0 50%',
                  borderRadius: '1px',
                  opacity: 0.6
                }}
              />
            </motion.div>
          );
        })}

        {/* 引导提示 */}
        {showGuide && cutCount === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -120%)',
              background: 'linear-gradient(135deg, #C0392B, #E74C3C)',
              color: '#FFE4B5',
              padding: '12px 20px',
              borderRadius: '16px',
              fontSize: '16px',
              fontWeight: 'bold',
              whiteSpace: 'nowrap',
              zIndex: 25,
              boxShadow: '0 6px 20px rgba(192, 57, 43, 0.4)',
              border: '2px solid #F1C40F',
              textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                style={{ fontSize: '20px' }}
              >
                ✨
              </motion.div>
              <span>{t('craft.chrysanthemumCut.guideText')}</span>
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
                style={{ fontSize: '20px' }}
              >
                👆
              </motion.div>
            </div>
            <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '4px', textAlign: 'center' }}>
              {t('craft.chrysanthemumCut.guideHint')}
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* 操作说明 */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        style={{
          padding: '20px',
          background: 'linear-gradient(135deg, rgba(255, 253, 231, 0.9), rgba(255, 248, 225, 0.8))',
          borderRadius: '16px',
          border: '2px solid #8B4513',
          marginBottom: '25px',
          boxShadow: '0 5px 15px rgba(139, 69, 19, 0.15)'
        }}
      >
        <h4 style={{
          color: '#5D2E0A',
          marginBottom: '12px',
          fontSize: '18px',
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{
            background: '#C0392B',
            color: '#FFE4B5',
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px'
          }}>📋</span>
          {t('craft.chrysanthemumCut.instructionsTitle')}
        </h4>
        <ul style={{
          color: '#5D2E0A',
          fontSize: '15px',
          margin: 0,
          paddingLeft: '0',
          textAlign: 'left',
          listStyle: 'none',
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px'
        }}>
          {[
            { icon: '✂️', text: t('craft.chrysanthemumCut.instruction1') },
            { icon: '📏', text: t('craft.chrysanthemumCut.instruction2') },
            { icon: '🔪', text: t('craft.chrysanthemumCut.instruction3') },
            { icon: '⚠️', text: t('craft.chrysanthemumCut.instruction4') }
          ].map((item, index) => (
            <motion.li
              key={index}
              whileHover={{ scale: 1.02, x: 5 }}
              style={{
                padding: '12px',
                background: 'white',
                borderRadius: '12px',
                borderLeft: '4px solid #C0392B',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                boxShadow: '0 2px 8px rgba(139, 69, 19, 0.1)'
              }}
            >
              <span style={{ fontSize: '18px' }}>{item.icon}</span>
              <span>{item.text}</span>
            </motion.li>
          ))}
        </ul>
      </motion.div>

      {/* 成功动画 */}
      {showSuccess && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at center, rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0.9))',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000
          }}
        >
          {/* 背景粒子效果 */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: `
              radial-gradient(circle at 20% 30%, rgba(241, 196, 15, 0.1) 2px, transparent 2px),
              radial-gradient(circle at 60% 10%, rgba(231, 76, 60, 0.1) 2px, transparent 2px),
              radial-gradient(circle at 80% 70%, rgba(39, 174, 96, 0.1) 2px, transparent 2px),
              radial-gradient(circle at 40% 80%, rgba(52, 152, 219, 0.1) 2px, transparent 2px)
            `,
            backgroundSize: '200px 200px',
            opacity: 0.5
          }} />

          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              rotate: [0, 360, 0]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{
              fontSize: '100px',
              marginBottom: '25px',
              color: '#F1C40F',
              filter: 'drop-shadow(0 0 20px rgba(241, 196, 15, 0.7))',
              zIndex: 1
            }}
          >
            ✂️
          </motion.div>

          <motion.h2
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            style={{
              color: '#F1C40F',
              fontSize: '36px',
              marginBottom: '15px',
              fontWeight: 'bold',
              textShadow: '0 2px 10px rgba(241, 196, 15, 0.5)',
              zIndex: 1
            }}
          >
            {t('craft.chrysanthemumCut.completionTitle')}
          </motion.h2>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            style={{
              color: 'white',
              fontSize: '20px',
              textAlign: 'center',
              marginBottom: '30px',
              lineHeight: '1.6',
              maxWidth: '80%',
              background: 'rgba(255, 255, 255, 0.1)',
              padding: '15px 25px',
              borderRadius: '15px',
              backdropFilter: 'blur(5px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              zIndex: 1
            }}
          >
            <span style={{ color: '#27AE60', fontWeight: 'bold' }}>{t('craft.chrysanthemumCut.twelveCuts')}</span> {t('craft.chrysanthemumCut.completionMessage1')}<br/>
            {t('craft.chrysanthemumCut.completionMessage2')}<span style={{ color: '#F1C40F', fontWeight: 'bold' }}>{t('craft.chrysanthemumCut.nextStepName')}</span>
          </motion.p>

          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.6, type: 'spring' }}
            style={{
              padding: '15px 40px',
              background: 'linear-gradient(135deg, #27AE60, #2ECC71)',
              color: 'white',
              border: 'none',
              borderRadius: '50px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 10px 20px rgba(39, 174, 96, 0.4)',
              zIndex: 1
            }}
            whileHover={{ scale: 1.05, boxShadow: '0 15px 25px rgba(39, 174, 96, 0.6)' }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              try {
                onCompleteRef.current();
              } catch (error) {
                console.error('❌ 成功动画中调用onComplete失败:', error);
              }
            }}
          >
            {t('craft.chrysanthemumCut.continueButton')}
          </motion.div>

          {/* 飘落的剪刀动画 */}
          {Array.from({ length: 5 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: -100, x: Math.random() * 100 - 50, opacity: 0, rotate: 0 }}
              animate={{
                y: '100vh',
                opacity: [0, 1, 0],
                rotate: 360
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                delay: i * 0.2,
                repeat: Infinity,
                repeatDelay: 2
              }}
              style={{
                position: 'absolute',
                fontSize: '24px',
                color: 'rgba(255, 255, 255, 0.3)',
                zIndex: 0
              }}
            >
              ✂️
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* 手动下一步按钮（备用） */}
      {cutCount === 12 && !showSuccess && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ marginTop: '20px' }}
        >
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: '0 8px 20px rgba(231, 76, 60, 0.4)' }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setShowSuccess(true);
              setTimeout(() => {
                try {
                  onCompleteRef.current();
                } catch (error) {
                  console.error('❌ 手动调用onComplete失败:', error);
                }
              }, 500);
            }}
            style={{
              padding: '15px 30px',
              background: 'linear-gradient(135deg, #E74C3C, #C0392B)',
              color: '#FFE4B5',
              border: 'none',
              borderRadius: '50px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 6px 15px rgba(231, 76, 60, 0.3)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <span style={{ position: 'relative', zIndex: 1 }}>
              {t('craft.chrysanthemumCut.finishButton')}
            </span>
            <motion.div
              style={{
                position: 'absolute',
                top: 0,
                left: '-100%',
                width: '100%',
                height: '100%',
                background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
                transform: 'skewX(-20deg)'
              }}
              animate={{ left: ['-100%', '200%'] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
            />
          </motion.button>
          <p style={{
            color: '#7D5D3B',
            fontSize: '14px',
            marginTop: '10px',
            opacity: 0.8
          }}>
            {t('craft.chrysanthemumCut.manualHint')}
          </p>
        </motion.div>
      )}

      {/* CSS动画 */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes pulse-glow {
          0% { box-shadow: 0 0 10px rgba(231, 76, 60, 0.6); }
          50% { box-shadow: 0 0 20px rgba(231, 76, 60, 0.9); }
          100% { box-shadow: 0 0 10px rgba(231, 76, 60, 0.6); }
        }
      `}</style>
    </div>
  );
};

export default ChrysanthemumCutInteraction;