import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

// 包馅交互组件
const FillInteraction = ({ onComplete, isLanhua = false }: { onComplete: () => void; isLanhua?: boolean }) => {
  const { t } = useTranslation();
  const [fillCount, setFillCount] = useState(0);
  const [step, setStep] = useState<'take' | 'place' | 'shape'>('take'); // 当前步骤：取馅、放馅、造型
  const [doughColor, setDoughColor] = useState(isLanhua ? '#FFF8DC' : '#FFE4B5');
  const [fillingColor, setFillingColor] = useState(isLanhua ? '#E57373' : '#C0392B');
  const [isAnimating, setIsAnimating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  // 兰花酥专属状态
  const [lanhuaShapeStep, setLanhuaShapeStep] = useState(0); // 兰花造型步骤 0-6
  const [lanhuaScore, setLanhuaScore] = useState(0); // 兰花造型美感评分 0-100
  const [showLanhuaBloom, setShowLanhuaBloom] = useState(false); // 显示兰花绽放效果

  const onCompleteRef = useRef(onComplete);
  const isMountedRef = useRef(true);

  // 保持onCompleteRef最新 - 同步更新
  onCompleteRef.current = onComplete;
  console.log('🔄 FillInteraction同步更新onCompleteRef');

  useEffect(() => {
    console.log('🏗️ FillInteraction组件挂载');
    return () => {
      console.log('🗑️ FillInteraction组件卸载');
      isMountedRef.current = false;
    };
  }, []);

  const targetFillCount = 5; // 需要包馅5次

  // 处理取馅操作
  const handleTakeFilling = () => {
    if (isAnimating || step !== 'take' || fillCount >= targetFillCount) return;

    console.log('🥄 取馅操作');
    setIsAnimating(true);
    setFillingColor('#EF5350'); // 馅料被取走时颜色变化

    setTimeout(() => {
      setStep('place');
      setFillingColor(isLanhua ? '#E57373' : '#C0392B');
      setIsAnimating(false);
    }, 300);
  };

  // 处理放馅操作
  const handlePlaceFilling = () => {
    if (isAnimating || step !== 'place' || fillCount >= targetFillCount) return;

    console.log('🥟 放馅操作');
    setIsAnimating(true);
    setDoughColor(isLanhua ? '#F5F5DC' : '#FFDAB9'); // 面皮颜色变化表示包馅

    setTimeout(() => {
      setFillCount(prev => {
        const newCount = prev + 1;

        // 根据包馅次数改变状态
        if (newCount >= targetFillCount) {
          console.log('🎯 FillInteraction完成，显示下一步按钮');
          setShowSuccess(true);
          setStep('shape');
        } else {
          setStep('take'); // 回到取馅步骤
        }

        return newCount;
      });

      setDoughColor(isLanhua ? '#FFF8DC' : '#FFE4B5');
      setIsAnimating(false);
    }, 300);
  };

  // 处理造型操作（完成后的额外交互）
  const handleShape = () => {
    if (fillCount < targetFillCount) return;

    console.log('🎨 造型操作');
    setIsAnimating(true);

    if (isLanhua) {
      // 兰花酥造型：捏合6个花瓣
      if (lanhuaShapeStep < 6) {
        // 模拟捏合一个花瓣，增加分数
        const petalScore = Math.floor(Math.random() * 20 + 10); // 10-30分
        const newScore = Math.min(100, lanhuaScore + petalScore);
        setLanhuaScore(newScore);

        console.log(`🌸 兰花酥捏合花瓣 ${lanhuaShapeStep + 1}/6，得分: ${petalScore}，总分: ${newScore}`);

        setLanhuaShapeStep(prev => {
          const newStep = prev + 1;

          if (newStep >= 6) {
            // 6个花瓣都捏合完成，显示绽放效果
            console.log('🎉 兰花造型完成！显示绽放效果');
            setTimeout(() => {
              setShowLanhuaBloom(true);
            }, 500);
          }
          return newStep;
        });
      }
    }

    setTimeout(() => {
      setIsAnimating(false);
    }, 300);
  };

  // 处理下一步跳转
  const handleNextStep = () => {
    if (fillCount < targetFillCount) return;

    console.log('🚀 手动点击"进行下一步"按钮');
    try {
      onCompleteRef.current();
      console.log('✅ 成功调用onComplete回调');
    } catch (error) {
      console.error('❌ 调用onComplete失败:', error);
    }
  };

  // 计算进度百分比
  const progressPercentage = (fillCount / targetFillCount) * 100;

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h3 style={{ color: '#5D2E0A', marginBottom: '20px' }}>
        {isLanhua ? t('craft.fillInteraction.titleLanhua') : t('craft.fillInteraction.title')}
      </h3>
      <p style={{ color: '#7D5D3B', marginBottom: '20px' }}>
        {isLanhua
          ? t('craft.fillInteraction.descriptionLanhua', { count: targetFillCount })
          : t('craft.fillInteraction.description', { count: targetFillCount })}
      </p>

      {/* 交互区域 */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '40px',
        marginBottom: '30px',
        flexWrap: 'wrap'
      }}>
        {/* 馅料 */}
        <motion.div
          whileTap={{ scale: 0.9 }}
          onClick={handleTakeFilling}
          animate={{
            scale: isAnimating && step === 'take' ? 0.95 : 1,
            y: step === 'take' ? [0, -5, 0] : 0
          }}
          transition={{ duration: 0.3 }}
          style={{
            width: '100px',
            height: '100px',
            background: fillingColor,
            borderRadius: '50%',
            cursor: step === 'take' ? 'pointer' : 'not-allowed',
            border: '3px solid #8B4513',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 15px rgba(192, 57, 43, 0.3)',
            opacity: step === 'take' ? 1 : 0.6,
            position: 'relative'
          }}
        >
          {/* 馅料纹理 */}
          <div style={{
            width: '70%',
            height: '70%',
            background: isLanhua
              ? 'radial-gradient(circle, rgba(239, 83, 80, 0.8) 0%, rgba(229, 115, 115, 0.9) 100%)'
              : 'radial-gradient(circle, rgba(231, 76, 60, 0.8) 0%, rgba(192, 57, 43, 0.9) 100%)',
            borderRadius: '50%',
            border: isLanhua ? '2px solid #D32F2F' : '2px solid #A93226'
          }} />

          {/* 取馅提示 */}
          {step === 'take' && fillCount < targetFillCount && (
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0.7, 1, 0.7]
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{
                position: 'absolute',
                top: '-30px',
                left: '50%',
                transform: 'translateX(-50%)',
                color: '#E57373',
                fontWeight: 'bold',
                fontSize: '14px',
                whiteSpace: 'nowrap'
              }}
            >
              {t('craft.fillInteraction.takeFillingHint')}
            </motion.div>
          )}

          {/* 完成标记 */}
          {fillCount >= targetFillCount && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              style={{
                position: 'absolute',
                fontSize: '30px',
                color: '#27AE60'
              }}
            >
              ✓
            </motion.div>
          )}
        </motion.div>

        {/* 箭头指示 */}
        <motion.div
          animate={{
            opacity: step === 'place' ? 1 : 0.3,
            scale: step === 'place' ? [1, 1.1, 1] : 1
          }}
          transition={{ duration: 1.5, repeat: step === 'place' ? Infinity : 0 }}
          style={{
            fontSize: '30px',
            color: step === 'place' ? '#F39C12' : '#BDC3C7'
          }}
        >
          →
        </motion.div>

        {/* 面皮 */}
        <motion.div
          whileTap={{ scale: 0.9 }}
          onClick={handlePlaceFilling}
          animate={{
            scale: isAnimating && step === 'place' ? 0.95 : 1,
            backgroundColor: doughColor,
            rotate: step === 'place' ? [0, -5, 5, 0] : 0
          }}
          transition={{ duration: 0.3 }}
          style={{
            width: '120px',
            height: '120px',
            background: doughColor,
            borderRadius: '30%',
            cursor: step === 'place' ? 'pointer' : 'not-allowed',
            border: '3px solid #8B4513',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 15px rgba(139, 69, 19, 0.3)',
            opacity: step === 'place' ? 1 : 0.6,
            position: 'relative'
          }}
        >
          {/* 面皮纹理 */}
          <div style={{
            width: '80%',
            height: '80%',
            background: isLanhua
              ? 'radial-gradient(circle, rgba(255, 248, 220, 0.9) 0%, rgba(245, 245, 220, 0.9) 100%)'
              : 'radial-gradient(circle, rgba(255, 228, 181, 0.9) 0%, rgba(255, 218, 185, 0.9) 100%)',
            borderRadius: '20%',
            border: '2px dashed #8B4513'
          }} />

          {/* 包馅提示 */}
          {step === 'place' && fillCount < targetFillCount && (
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0.7, 1, 0.7]
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{
                position: 'absolute',
                top: '-30px',
                left: '50%',
                transform: 'translateX(-50%)',
                color: '#8B4513',
                fontWeight: 'bold',
                fontSize: '14px',
                whiteSpace: 'nowrap'
              }}
            >
              {t('craft.fillInteraction.placeFillingHint')}
            </motion.div>
          )}

          {/* 包馅计数显示 */}
          <div style={{
            position: 'absolute',
            bottom: '-25px',
            left: '50%',
            transform: 'translateX(-50%)',
            color: '#8B4513',
            fontWeight: 'bold',
            fontSize: '14px'
          }}>
            {t('craft.fillInteraction.filledCount', { filled: fillCount, target: targetFillCount })}
          </div>
        </motion.div>

        {/* 造型箭头 */}
        {fillCount >= targetFillCount && (
          <>
            {isLanhua && lanhuaShapeStep > 0 && lanhuaShapeStep < 6 && (
              <div style={{
                position: 'absolute',
                top: '-40px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(155, 89, 182, 0.1)',
                padding: '8px 15px',
                borderRadius: '8px',
                border: '1px solid #9B59B6',
                color: '#9B59B6',
                fontWeight: 'bold',
                fontSize: '12px',
                whiteSpace: 'nowrap'
              }}>
                🌸 {t('craft.fillInteraction.lanhuaShapeProgress', { step: lanhuaShapeStep })}
              </div>
            )}

            <motion.div
              animate={{
                opacity: [0.5, 1, 0.5]
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{
                fontSize: '30px',
                color: '#27AE60'
              }}
            >
              →
            </motion.div>

            {/* 造型按钮 */}
            <motion.div
              whileTap={{ scale: 0.9 }}
              onClick={handleShape}
              animate={{
                scale: isAnimating ? 0.95 : 1,
                y: [0, -3, 0]
              }}
              transition={{ duration: 1, repeat: Infinity }}
              style={{
                width: '100px',
                height: '100px',
                background: 'linear-gradient(135deg, #27AE60, #2ECC71)',
                borderRadius: '50%',
                cursor: 'pointer',
                border: '3px solid #219653',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 15px rgba(39, 174, 96, 0.3)',
                position: 'relative'
              }}
            >
              <div style={{
                fontSize: '40px',
                color: 'white'
              }}>
                🌸
              </div>

              <div style={{
                position: 'absolute',
                bottom: '-25px',
                left: '50%',
                transform: 'translateX(-50%)',
                color: '#27AE60',
                fontWeight: 'bold',
                fontSize: '12px',
                whiteSpace: 'nowrap'
              }}>
                {t('craft.fillInteraction.shapeHint')}
              </div>
            </motion.div>
          </>
        )}
      </div>

      {/* 兰花绽放效果 */}
      {isLanhua && showLanhuaBloom && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{
            opacity: [0, 0.8, 0.4, 0.8, 0.3],
            scale: [0.5, 1.2, 0.9, 1.1, 1]
          }}
          transition={{ duration: 2, times: [0, 0.3, 0.6, 0.8, 1] }}
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '200px',
            height: '200px',
            pointerEvents: 'none',
            zIndex: 100
          }}
        >
          {/* 兰花花瓣 */}
          {Array.from({ length: 6 }).map((_, i) => {
            const angle = (i * 60) * (Math.PI / 180);
            const radius = 70;
            const x = 50 + Math.cos(angle) * radius;
            const y = 50 + Math.sin(angle) * radius;

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: 1,
                  scale: [0, 1.2, 1],
                  rotate: [angle + Math.PI/2, angle + Math.PI/2 + 0.2, angle + Math.PI/2]
                }}
                transition={{ duration: 1.2, delay: i * 0.1 }}
                style={{
                  position: 'absolute',
                  left: `${x}%`,
                  top: `${y}%`,
                  width: '40px',
                  height: '60px',
                  background: `linear-gradient(to bottom, #9B59B6, #E1BEE7)`,
                  borderRadius: '50%',
                  transformOrigin: '50% 0%',
                  filter: 'drop-shadow(0 4px 8px rgba(155, 89, 182, 0.5))'
                }}
              />
            );
          })}

          {/* 花蕊 */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.5, 1] }}
            transition={{ duration: 1, delay: 0.8 }}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: '30px',
              height: '30px',
              background: 'radial-gradient(circle, #F4D03F, #F1C40F)',
              borderRadius: '50%',
              boxShadow: '0 0 20px rgba(244, 208, 63, 0.8)'
            }}
          />
        </motion.div>
      )}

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
            transition={{ duration: 0.3 }}
            style={{
              height: '100%',
              background: isLanhua
                ? 'linear-gradient(to right, #E57373, #EF5350)'
                : 'linear-gradient(to right, #C0392B, #E74C3C)',
              borderRadius: '10px'
            }}
          />
        </div>
        <div style={{ color: '#8B4513', fontWeight: 'bold' }}>
          {t('craft.fillInteraction.progressLabel')} {fillCount}/{targetFillCount}次
        </div>
        <div style={{ color: '#7D5D3B', fontSize: '14px', marginTop: '5px' }}>
          {t('craft.fillInteraction.currentStepLabel')} {
            fillCount >= targetFillCount ? t('craft.fillInteraction.stepShape') :
            step === 'take' ? t('craft.fillInteraction.stepTake') : t('craft.fillInteraction.stepPlace')
          }
        </div>
      </div>

      {/* 成功完成状态 */}
      {showSuccess && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            color: '#27AE60',
            fontWeight: 'bold',
            padding: '15px',
            background: 'rgba(39, 174, 96, 0.1)',
            borderRadius: '12px',
            marginTop: '20px',
            border: '2px solid #27AE60'
          }}
        >
          <div style={{ fontSize: '18px', marginBottom: '10px' }}>
            ✓ {t('craft.fillInteraction.successMessage')}{isLanhua && lanhuaShapeStep >= 6 ? t('craft.fillInteraction.lanhuaPerfect') : t('craft.fillInteraction.shapeBeautiful')}
          </div>
          {isLanhua && lanhuaShapeStep >= 6 && (
            <div style={{
              fontSize: '14px',
              color: '#9B59B6',
              marginBottom: '10px',
              padding: '8px',
              background: 'rgba(155, 89, 182, 0.1)',
              borderRadius: '8px',
              border: '1px solid #9B59B6'
            }}>
              🌸 {t('craft.fillInteraction.lanhuaScore')} {lanhuaScore}/100
            </div>
          )}
          <div style={{ fontSize: '14px', color: '#7D5D3B', marginBottom: '15px' }}>
            {isLanhua && lanhuaShapeStep >= 6
              ? t('craft.fillInteraction.lanhuaElegant')
              : t('craft.fillInteraction.nextStepGeneric')}
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleNextStep}
            animate={{
              scale: [1, 1.08, 1],
              boxShadow: [
                '0 4px 0 #219653, 0 0 0 rgba(39, 174, 96, 0.3)',
                '0 4px 0 #219653, 0 0 20px rgba(39, 174, 96, 0.7)',
                '0 4px 0 #219653, 0 0 0 rgba(39, 174, 96, 0.3)'
              ]
            }}
            transition={{
              scale: {
                duration: 1.5,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut'
              },
              boxShadow: {
                duration: 1.5,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut'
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
              borderBottom: '4px solid #219653',
              textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
              transition: 'all 0.2s'
            }}
            whileHover={{ scale: 1.05 }}
          >
            {t('craft.fillInteraction.nextStepButton')}
          </motion.button>
        </motion.div>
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
        <div style={{ fontWeight: 'bold', marginBottom: '3px' }}>{t('craft.fillInteraction.tipsTitle')}</div>
        {isLanhua ? (
          <>
            <div>• {t('craft.fillInteraction.lanhuaTip1')}</div>
            <div>• {t('craft.fillInteraction.lanhuaTip2')}</div>
            <div>• {t('craft.fillInteraction.lanhuaTip3')}</div>
            <div>• {t('craft.fillInteraction.lanhuaTip4')}</div>
            <div>• {t('craft.fillInteraction.lanhuaTip5')}</div>
          </>
        ) : (
          <>
            <div>• {t('craft.fillInteraction.tip1')}</div>
            <div>• {t('craft.fillInteraction.tip2')}</div>
            <div>• {t('craft.fillInteraction.tip3')}</div>
            <div>• {t('craft.fillInteraction.tip4')}</div>
          </>
        )}
      </div>
    </div>
  );
};

export default FillInteraction;