import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

// 菊花酥扭转整形交互组件
const ChrysanthemumTwistInteraction = ({ onComplete }: { onComplete: () => void }) => {
  const { t } = useTranslation();
  const [twistCount, setTwistCount] = useState(0);
  const [currentTwisting, setCurrentTwisting] = useState<number | null>(null);
  const [twistAngles, setTwistAngles] = useState<Array<{id: number, angle: number, isTwisted: boolean, twistAngle: number}>>([]);
  const [isTwisting, setIsTwisting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showBloom, setShowBloom] = useState(false);

  const onCompleteRef = useRef(onComplete);
  const isMountedRef = useRef(true);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 保持onCompleteRef最新
  onCompleteRef.current = onComplete;

  useEffect(() => {
    console.log('🏗️ ChrysanthemumTwistInteraction组件挂载');

    // 初始化12个花瓣（马牙口）位置
    const initialPetals = Array.from({ length: 12 }).map((_, index) => ({
      id: index,
      angle: index * 30, // 30度一个花瓣
      isTwisted: false,
      twistAngle: 0 // 扭转角度，0-90度
    }));
    setTwistAngles(initialPetals);

    return () => {
      console.log('🗑️ ChrysanthemumTwistInteraction组件卸载');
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
    const completedTwists = twistAngles.filter(petal => petal.isTwisted).length;
    setTwistCount(completedTwists);

    if (completedTwists === 12 && !showSuccess) {
      console.log('🎯 所有花瓣扭转完成');
      setShowSuccess(true);
      setShowBloom(true);

      // 清除之前的超时（如果有）
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // 3秒后自动完成步骤
      timeoutRef.current = setTimeout(() => {
        console.log('🚀 ChrysanthemumTwistInteraction完成，调用onComplete');
        try {
          onCompleteRef.current();
          console.log('✅ 成功调用onComplete回调');
        } catch (error) {
          console.error('❌ 调用onComplete失败:', error);
        }
        timeoutRef.current = null;
      }, 3000);
    }

    // 清理函数：组件卸载或依赖项变化时清除超时
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [twistAngles, showSuccess]);

  // 计算进度百分比
  const progressPercentage = (twistCount / 12) * 100;

  // 开始扭转花瓣
  const startTwist = (petalId: number) => {
    if (isTwisting || currentTwisting !== null) return;

    console.log(`🌀 开始扭转花瓣 ${petalId + 1}`);
    setCurrentTwisting(petalId);
    setIsTwisting(true);
  };

  // 扭转操作（滑动或点击）
  const handleTwist = (angleDelta: number) => {
    if (currentTwisting === null || !isTwisting) return;

    setTwistAngles(prev => prev.map(petal => {
      if (petal.id === currentTwisting) {
        const newTwistAngle = Math.min(90, Math.max(0, petal.twistAngle + angleDelta));
        return {
          ...petal,
          twistAngle: newTwistAngle,
          isTwisted: newTwistAngle >= 75 // 扭转75度以上视为完成
        };
      }
      return petal;
    }));
  };

  // 完成当前花瓣扭转
  const completeCurrentTwist = () => {
    if (currentTwisting === null) return;

    console.log(`✅ 完成花瓣 ${currentTwisting + 1} 扭转`);
    setCurrentTwisting(null);
    setIsTwisting(false);
  };

  // 计算花瓣位置和形状
  const getPetalPosition = (angle: number, twistAngle: number) => {
    const radius = 28;
    const centerX = 50;
    const centerY = 50;
    const angleRad = (angle * Math.PI) / 180;

    // 基础位置（边缘）
    const baseX = centerX + radius * Math.cos(angleRad);
    const baseY = centerY + radius * Math.sin(angleRad);

    // 扭转后的位置（向外和向上）
    const twistX = baseX + twistAngle * 0.12 * Math.cos(angleRad);
    const twistY = baseY + twistAngle * 0.12 * Math.sin(angleRad) - twistAngle * 0.06;

    return {
      baseX, baseY,
      twistX, twistY,
      rotation: angle + twistAngle * 0.5 // 扭转时轻微旋转
    };
  };

  // 重置扭转功能 (暂未使用)
  // const resetTwist = (petalId: number) => {
  //   setTwistAngles(prev => prev.map(petal =>
  //     petal.id === petalId
  //       ? { ...petal, twistAngle: 0, isTwisted: false }
  //       : petal
  //   ));
  // };

  // 一键完成所有扭转
  const completeAllTwists = () => {
    if (isTwisting) return; // 如果正在扭转中，不执行

    console.log('🚀 一键完成所有花瓣扭转');
    setTwistAngles(prev => prev.map(petal => ({
      ...petal,
      twistAngle: 90,
      isTwisted: true
    })));
  };

  // 立即完成步骤（手动跳转）
  const handleImmediateComplete = () => {
    console.log('⏩ 用户点击立即进入下一步按钮');

    // 清除自动超时
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    // 立即调用完成回调
    try {
      onCompleteRef.current();
      console.log('✅ 手动跳转成功');
    } catch (error) {
      console.error('❌ 手动跳转失败:', error);
    }
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h3 style={{ color: '#5D2E0A', marginBottom: '20px' }}>
        {t('craft.chrysanthemumTwist.title')}
      </h3>
      <p style={{ color: '#7D5D3B', marginBottom: '20px' }}>
        {t('craft.chrysanthemumTwist.description')}
      </p>

      {/* 进度条 */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{
          height: '8px',
          background: '#E8C28B',
          borderRadius: '4px',
          overflow: 'hidden',
          marginBottom: '8px'
        }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 0.5 }}
            style={{
              height: '100%',
              background: 'linear-gradient(to right, #3498DB, #2980B9)',
              borderRadius: '4px'
            }}
          />
        </div>
        <div style={{ color: '#8B4513', fontSize: '14px', fontWeight: 'bold' }}>
          {t('craft.chrysanthemumTwist.progress', { count: twistCount })}
        </div>
      </div>

      {/* 一键扭转按钮 - 仅在未完成时显示 */}
      {twistCount < 12 && !isTwisting && currentTwisting === null && (
        <div style={{ marginBottom: '20px' }}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={completeAllTwists}
            style={{
              padding: '10px 20px',
              background: 'linear-gradient(to right, #3498DB, #2980B9)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '14px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(52, 152, 219, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              margin: '0 auto'
            }}
          >
            <span>⚡</span>
            {t('craft.chrysanthemumTwist.autoCompleteButton')}
            <span>⚡</span>
          </motion.button>
          <p style={{ color: '#7D5D3B', fontSize: '12px', marginTop: '8px', opacity: 0.8 }}>
            {t('craft.chrysanthemumTwist.autoCompleteHint')}
          </p>
        </div>
      )}

      {/* 交互区域 */}
      <div style={{
        position: 'relative',
        width: '300px',
        height: '300px',
        margin: '0 auto 30px',
        background: '#FDF5E6',
        borderRadius: '16px',
        border: '3px solid #E8C28B',
        overflow: 'hidden'
      }}>
        {/* 菊花中心 */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '60px',
          height: '60px',
          background: '#F1C40F',
          borderRadius: '50%',
          border: '3px solid #D35400',
          zIndex: 1,
          boxShadow: '0 0 20px rgba(241, 196, 15, 0.3)'
        }} />

        {/* 花瓣 */}
        {twistAngles.map((petal) => {
          const pos = getPetalPosition(petal.angle, petal.twistAngle);
          const isCurrent = currentTwisting === petal.id;

          return (
            <motion.div
              key={petal.id}
              whileHover={{ scale: petal.isTwisted ? 1 : 1.1 }}
              whileTap={{ scale: petal.isTwisted ? 1 : 0.9 }}
              onClick={() => !petal.isTwisted && startTwist(petal.id)}
              onMouseDown={() => !petal.isTwisted && startTwist(petal.id)}
              animate={{
                x: `${pos.twistX}%`,
                y: `${pos.twistY}%`,
                rotate: pos.rotation,
                scale: isCurrent && isTwisting ? 1.1 : 1
              }}
              transition={{ type: 'spring', stiffness: 200 }}
              style={{
                position: 'absolute',
                top: '0',
                left: '0',
                transform: 'translate(-50%, -50%)',
                width: '30px',
                height: '60px',
                background: petal.isTwisted
                  ? 'linear-gradient(to bottom, #FFD700, #FFA500)'
                  : 'linear-gradient(to bottom, #FFE4B5, #E8C28B)',
                borderRadius: '50% 50% 5px 5px',
                border: `2px solid ${petal.isTwisted ? '#D35400' : '#8B4513'}`,
                cursor: petal.isTwisted ? 'default' : 'pointer',
                zIndex: petal.isTwisted ? 3 : 2,
                transformOrigin: 'center bottom',
                boxShadow: petal.isTwisted
                  ? '0 4px 12px rgba(255, 165, 0, 0.4)'
                  : '0 2px 8px rgba(139, 69, 19, 0.3)',
                opacity: petal.isTwisted ? 1 : 0.9
              }}
            >
              {/* 花瓣纹理 */}
              <div style={{
                width: '60%',
                height: '70%',
                margin: '15% auto 0',
                background: petal.isTwisted
                  ? 'linear-gradient(to right, transparent, rgba(255, 255, 255, 0.3), transparent)'
                  : 'linear-gradient(to right, transparent, rgba(255, 255, 255, 0.2), transparent)',
                borderRadius: '50%'
              }} />

              {/* 扭转进度指示 */}
              {!petal.isTwisted && petal.twistAngle > 0 && (
                <div style={{
                  position: 'absolute',
                  bottom: '5px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '20px',
                  height: '4px',
                  background: '#27AE60',
                  borderRadius: '2px'
                }} />
              )}

              {/* 完成标记 */}
              {petal.isTwisted && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  style={{
                    position: 'absolute',
                    top: '5px',
                    right: '5px',
                    width: '12px',
                    height: '12px',
                    background: '#27AE60',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <div style={{ color: 'white', fontSize: '8px', fontWeight: 'bold' }}>✓</div>
                </motion.div>
              )}
            </motion.div>
          );
        })}

        {/* 扭转控制区域 */}
        {currentTwisting !== null && isTwisting && (
          <div
            style={{
              position: 'absolute',
              bottom: '20px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '220px',
              height: '100px',
              background: 'rgba(255, 255, 255, 0.95)',
              borderRadius: '12px',
              border: '2px solid #3498DB',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '15px',
              zIndex: 10,
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <button
                onClick={() => handleTwist(-10)}
                style={{
                  width: '40px',
                  height: '40px',
                  background: '#E74C3C',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  fontSize: '20px',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                -
              </button>

              <div style={{ textAlign: 'center', flexGrow: 1 }}>
                <div style={{ color: '#2C3E50', fontSize: '12px' }}>{t('craft.chrysanthemumTwist.twistAngle')}</div>
                <div style={{ color: '#3498DB', fontSize: '18px', fontWeight: 'bold' }}>
                  {twistAngles.find(p => p.id === currentTwisting)?.twistAngle || 0}°
                </div>
              </div>

              <button
                onClick={() => handleTwist(10)}
                style={{
                  width: '40px',
                  height: '40px',
                  background: '#27AE60',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  fontSize: '20px',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                +
              </button>
            </div>

            <button
              onClick={completeCurrentTwist}
              style={{
                padding: '8px 16px',
                background: '#3498DB',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                cursor: 'pointer',
                width: '100%',
                marginTop: '10px'
              }}
            >
              {t('craft.chrysanthemumTwist.completeTwistButton')}
            </button>
          </div>
        )}

        {/* 绽放效果 */}
        {showBloom && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '200px',
              height: '200px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255, 215, 0, 0.2) 0%, rgba(255, 165, 0, 0.1) 50%, transparent 70%)',
              zIndex: 0
            }}
          />
        )}
      </div>

      {/* 操作说明 */}
      <div style={{
        padding: '15px',
        background: 'rgba(52, 152, 219, 0.05)',
        borderRadius: '12px',
        border: '1px dashed #3498DB',
        marginBottom: '20px'
      }}>
        <h4 style={{ color: '#2980B9', marginBottom: '8px', fontSize: '16px' }}>{t('craft.chrysanthemumTwist.instructionsTitle')}</h4>
        <ul style={{ color: '#2C3E50', fontSize: '14px', margin: 0, paddingLeft: '20px', textAlign: 'left' }}>
          <li>{t('craft.chrysanthemumTwist.instruction1')}</li>
          <li>{t('craft.chrysanthemumTwist.instruction2')}</li>
          <li>{t('craft.chrysanthemumTwist.instruction3')}</li>
          <li>{t('craft.chrysanthemumTwist.instruction4')}</li>
          <li>{t('craft.chrysanthemumTwist.instruction5')}</li>
          <li>{t('craft.chrysanthemumTwist.instruction6')}</li>
        </ul>
      </div>

      {/* 成功动画 */}
      {showSuccess && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
        >
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 360, 0]
            }}
            transition={{ duration: 2 }}
            style={{
              fontSize: '80px',
              marginBottom: '20px',
              color: '#F1C40F'
            }}
          >
            🌼
          </motion.div>
          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{
              color: '#F1C40F',
              fontSize: '32px',
              marginBottom: '10px'
            }}
          >
            {t('craft.chrysanthemumTwist.completionTitle')}
          </motion.h2>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            style={{
              color: 'white',
              fontSize: '18px',
              textAlign: 'center'
            }}
          >
{t('craft.chrysanthemumTwist.completionMessage')}
          </motion.p>

          {/* 立即跳转按钮 */}
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleImmediateComplete}
            style={{
              padding: '12px 24px',
              background: 'linear-gradient(to right, #27AE60, #229954)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(39, 174, 96, 0.3)',
              marginTop: '20px'
            }}
          >
            ⏩ {t('craft.chrysanthemumTwist.skipToNextButton')}
          </motion.button>
        </motion.div>
      )}

      {/* 手动下一步按钮（备用） */}
      {twistCount === 12 && !showSuccess && (
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleImmediateComplete}
          style={{
            padding: '12px 24px',
            background: 'linear-gradient(to right, #3498DB, #2980B9)',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(52, 152, 219, 0.3)'
          }}
        >
          {t('craft.chrysanthemumTwist.nextStepButton')}
        </motion.button>
      )}
    </div>
  );
};

export default ChrysanthemumTwistInteraction;