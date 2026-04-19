import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

// 刷蛋液烘烤交互组件 - 菊花酥专属
const EggWashBakeInteraction = ({ onComplete }: { onComplete: () => void }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState<'eggWash' | 'preheat' | 'baking' | 'complete'>('eggWash');
  const [eggWashProgress, setEggWashProgress] = useState(0);
  const [brushPosition, setBrushPosition] = useState({ x: 50, y: 50 });
  const [brushAngle, setBrushAngle] = useState(0);
  const [currentTemp, setCurrentTemp] = useState(25);
  const [bakeTime, setBakeTime] = useState(0);
  const [flowerColor, setFlowerColor] = useState('#FFE4B5');
  const [isBrushing, setIsBrushing] = useState(false);
  const [isBaking, setIsBaking] = useState(false);
  const [petalGloss, setPetalGloss] = useState<number[]>(Array(12).fill(0));

  const onCompleteRef = useRef(onComplete);
  const isMountedRef = useRef(true);

  // 保持onCompleteRef最新
  onCompleteRef.current = onComplete;

  useEffect(() => {
    console.log('🏗️ EggWashBakeInteraction组件挂载');
    return () => {
      console.log('🗑️ EggWashBakeInteraction组件卸载');
      isMountedRef.current = false;
    };
  }, []);

  // 烘烤计时器
  useEffect(() => {
    if (step !== 'baking' || !isBaking) return;

    const targetTime = 25 * 60; // 25分钟转换为秒（模拟用）
    const targetTemp = 175;

    const interval = setInterval(() => {
      setBakeTime(prev => {
        const newTime = prev + 3; // 每次增加3秒，加快烘烤进度
        const progress = newTime / targetTime;

        // 温度逐渐升高
        if (currentTemp < targetTemp) {
          setCurrentTemp(prevTemp => Math.min(prevTemp + 1, targetTemp));
        }

        // 颜色变化：浅黄 -> 金黄 -> 深金黄
        if (progress > 0.8) {
          setFlowerColor('#D35400'); // 深棕色
        } else if (progress > 0.5) {
          setFlowerColor('#F39C12'); // 金黄色
        } else if (progress > 0.2) {
          setFlowerColor('#F7DC6F'); // 浅黄色
        }

        if (newTime >= targetTime) {
          clearInterval(interval);
          setIsBaking(false);
          setStep('complete');

          // 2秒后自动完成
          setTimeout(() => {
            if (isMountedRef.current) {
              console.log('🚀 EggWashBakeInteraction完成，调用onComplete');
              try {
                onCompleteRef.current();
              } catch (error) {
                console.error('❌ 调用onComplete失败:', error);
              }
            }
          }, 2000);
        }

        return newTime;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [step, isBaking, currentTemp]);

  // 处理刷蛋液操作
  const handleBrush = (clientX: number, clientY: number) => {
    if (step !== 'eggWash' || isBrushing) return;

    setIsBrushing(true);

    // 模拟刷子移动
    const container = document.querySelector('.flower-container');
    if (container) {
      const rect = container.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;

      setBrushPosition({ x, y });
      setBrushAngle(prev => prev + 10);

      // 更新刷蛋液进度
      setEggWashProgress(prev => {
        const newProgress = Math.min(100, prev + 10); // 每次点击增加10%进度

        // 更新花瓣光泽度（每次点击随机更新1-2个花瓣）
        setPetalGloss(prevGloss => {
          const newGloss = [...prevGloss];
          const petalsToUpdate = Math.random() > 0.5 ? 1 : 2; // 随机更新1或2个花瓣
          for (let i = 0; i < petalsToUpdate; i++) {
            const randomPetal = Math.floor(Math.random() * 12);
            newGloss[randomPetal] = Math.min(100, newGloss[randomPetal] + 15);
          }
          return newGloss;
        });

        // 刷蛋液完成
        if (newProgress >= 100) {
          setTimeout(() => {
            setStep('preheat');
          }, 500);
        }

        return newProgress;
      });
    }

    setTimeout(() => setIsBrushing(false), 100);
  };

  // 开始预热烤箱
  const startPreheat = () => {
    if (step !== 'preheat') return;

    console.log('🔥 开始预热烤箱');
    setStep('baking');

    // 模拟预热（加快速度）
    const preheatInterval = setInterval(() => {
      setCurrentTemp(prev => {
        const newTemp = prev + 5;
        if (newTemp >= 175) {
          clearInterval(preheatInterval);
          setIsBaking(true);
          return 175;
        }
        return newTemp;
      });
    }, 100); // 间隔缩短为100ms，预热速度加倍
  };

  // 计算花瓣位置
  const getPetalPosition = (index: number) => {
    const angle = (index * 30) * (Math.PI / 180);
    const radius = 28;
    const centerX = 50;
    const centerY = 50;

    return {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
      rotation: index * 30
    };
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h3 style={{ color: '#5D2E0A', marginBottom: '20px' }}>
        {step === 'eggWash' ? t('craft.eggWashBake.title.eggWash') :
         step === 'preheat' ? t('craft.eggWashBake.title.preheat') :
         step === 'baking' ? t('craft.eggWashBake.title.baking') : t('craft.eggWashBake.title.complete')}
      </h3>

      {/* 进度指示 */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap'
        }}>
          <div style={{
            padding: '8px 16px',
            background: step === 'eggWash' ? '#3498DB' : '#BDC3C7',
            color: 'white',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 'bold'
          }}>
            {t('craft.eggWashBake.step1.label')} {step === 'eggWash' && `(${eggWashProgress.toFixed(0)}%)`}
          </div>
          <div style={{ color: '#7D5D3B' }}>→</div>
          <div style={{
            padding: '8px 16px',
            background: step === 'preheat' ? '#F39C12' :
                       step === 'baking' || step === 'complete' ? '#F39C12' : '#BDC3C7',
            color: 'white',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 'bold'
          }}>
            {t('craft.eggWashBake.step2.label')}
          </div>
          <div style={{ color: '#7D5D3B' }}>→</div>
          <div style={{
            padding: '8px 16px',
            background: step === 'baking' ? '#E74C3C' :
                       step === 'complete' ? '#27AE60' : '#BDC3C7',
            color: 'white',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 'bold'
          }}>
            {t('craft.eggWashBake.step3.label')} {step === 'baking' && `(${((bakeTime / (25 * 60)) * 100).toFixed(0)}%)`}
          </div>
        </div>
      </div>

      {/* 交互区域 */}
      <div style={{
        position: 'relative',
        width: '320px',
        height: '320px',
        margin: '0 auto 30px',
        background: '#FDF5E6',
        borderRadius: '16px',
        border: '3px solid #E8C28B',
        overflow: 'hidden',
        cursor: step === 'eggWash' ? 'pointer' : 'default'
      }}
      className="flower-container"
      onClick={(e) => step === 'eggWash' && handleBrush(e.clientX, e.clientY)}
      onMouseMove={(e) => {
        if (step === 'eggWash' && isBrushing) {
          handleBrush(e.clientX, e.clientY);
        }
      }}
      onMouseDown={() => step === 'eggWash' && setIsBrushing(true)}
      onMouseUp={() => setIsBrushing(false)}
      >
        {/* 菊花造型 */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '250px',
          height: '250px'
        }}>
          {/* 菊花中心 */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '60px',
            height: '60px',
            background: step === 'complete' ? '#D35400' : '#F1C40F',
            borderRadius: '50%',
            border: '3px solid #D35400',
            zIndex: 1,
            boxShadow: '0 0 20px rgba(241, 196, 15, 0.3)'
          }} />

          {/* 花瓣 */}
          {Array.from({ length: 12 }).map((_, index) => {
            const pos = getPetalPosition(index);
            const gloss = petalGloss[index];

            return (
              <motion.div
                key={index}
                animate={{
                  x: `${pos.x}%`,
                  y: `${pos.y}%`,
                  rotate: pos.rotation,
                  scale: step === 'complete' ? 1.05 : 1,
                  backgroundColor: flowerColor
                }}
                transition={{ type: 'spring', stiffness: 200 }}
                style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  transform: 'translate(-50%, -50%)',
                  width: '30px',
                  height: '60px',
                  background: `linear-gradient(to bottom, ${flowerColor}, ${flowerColor})`,
                  borderRadius: '50% 50% 5px 5px',
                  border: `2px solid ${step === 'complete' ? '#D35400' : '#8B4513'}`,
                  zIndex: 2,
                  transformOrigin: 'center bottom',
                  boxShadow: step === 'complete'
                    ? '0 4px 12px rgba(255, 165, 0, 0.4)'
                    : '0 2px 8px rgba(139, 69, 19, 0.3)',
                  // 蛋液光泽效果
                  backgroundImage: gloss > 0
                    ? `linear-gradient(to bottom,
                        ${flowerColor} 0%,
                        rgba(255, 255, 255, ${gloss/200}) 30%,
                        ${flowerColor} 70%)`
                    : undefined
                }}
              >
                {/* 烘烤后的纹理 */}
                {step === 'complete' && (
                  <div style={{
                    width: '60%',
                    height: '70%',
                    margin: '15% auto 0',
                    background: 'linear-gradient(to right, transparent, rgba(255, 255, 255, 0.2), transparent)',
                    borderRadius: '50%'
                  }} />
                )}
              </motion.div>
            );
          })}

          {/* 刷子 */}
          {step === 'eggWash' && (
            <motion.div
              animate={{
                x: `${brushPosition.x}%`,
                y: `${brushPosition.y}%`,
                rotate: brushAngle
              }}
              transition={{ type: 'spring', stiffness: 300 }}
              style={{
                position: 'absolute',
                top: '0',
                left: '0',
                transform: 'translate(-50%, -50%)',
                width: '40px',
                height: '80px',
                zIndex: 10,
                pointerEvents: 'none'
              }}
            >
              {/* 刷柄 */}
              <div style={{
                width: '8px',
                height: '60px',
                background: '#8B4513',
                borderRadius: '4px',
                position: 'absolute',
                top: '0',
                left: '50%',
                transform: 'translateX(-50%)'
              }} />
              {/* 刷毛 */}
              <div style={{
                width: '25px',
                height: '25px',
                background: '#F1C40F',
                borderRadius: '5px',
                position: 'absolute',
                bottom: '0',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                padding: '3px'
              }}>
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} style={{
                    width: '4px',
                    height: '10px',
                    background: '#FFD700',
                    margin: '1px',
                    borderRadius: '1px'
                  }} />
                ))}
              </div>

              {/* 蛋液滴落效果 */}
              {isBrushing && (
                <motion.div
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: 1, opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  style={{
                    position: 'absolute',
                    bottom: '25px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '15px',
                    height: '15px',
                    background: 'radial-gradient(circle, #FFD700, #F1C40F)',
                    borderRadius: '50%',
                    filter: 'blur(1px)'
                  }}
                />
              )}
            </motion.div>
          )}

          {/* 烤箱（烘烤步骤显示） */}
          {(step === 'preheat' || step === 'baking' || step === 'complete') && (
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '200px',
              height: '150px',
              background: 'linear-gradient(to bottom, #7F8C8D, #95A5A6)',
              borderRadius: '10px',
              border: '4px solid #5D6D7E',
              zIndex: 5,
              overflow: 'hidden',
              boxShadow: '0 8px 20px rgba(0,0,0,0.3)'
            }}>
              {/* 烤箱玻璃窗 */}
              <div style={{
                width: '100%',
                height: '100%',
                background: 'rgba(255, 255, 255, 0.1)',
                border: '2px solid #34495E',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {/* 温度显示 */}
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  background: '#2C3E50',
                  color: '#ECF0F1',
                  padding: '5px 10px',
                  borderRadius: '5px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {currentTemp}°C
                </div>

                {/* 热量效果 */}
                {isBaking && Array.from({ length: 3 }).map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{
                      scale: [0.8, 1.2, 0.8],
                      opacity: [0.3, 0.7, 0.3]
                    }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                    style={{
                      position: 'absolute',
                      width: '20px',
                      height: '20px',
                      background: 'radial-gradient(circle, #E74C3C, transparent)',
                      borderRadius: '50%',
                      top: `${20 + i * 40}%`,
                      left: `${20 + i * 20}%`
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 操作区域 */}
      <div style={{ marginBottom: '20px' }}>
        {step === 'eggWash' && (
          <div>
            <p style={{ color: '#7D5D3B', marginBottom: '15px' }}>
              {t('craft.eggWashBake.instructions.eggWash')}
            </p>
            <div style={{
              height: '10px',
              background: '#E8C28B',
              borderRadius: '5px',
              overflow: 'hidden',
              marginBottom: '10px'
            }}>
              <motion.div
                animate={{ width: `${eggWashProgress}%` }}
                transition={{ duration: 0.5 }}
                style={{
                  height: '100%',
                  background: 'linear-gradient(to right, #F1C40F, #FFD700)',
                  borderRadius: '5px'
                }}
              />
            </div>
            <div style={{ color: '#8B4513', fontSize: '14px' }}>
              {t('craft.eggWashBake.label.eggWashCoverage')}: {eggWashProgress.toFixed(0)}%
            </div>
          </div>
        )}

        {step === 'preheat' && (
          <div>
            <p style={{ color: '#7D5D3B', marginBottom: '15px' }}>
              {t('craft.eggWashBake.instructions.preheat')}
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={startPreheat}
              style={{
                padding: '12px 30px',
                background: 'linear-gradient(to right, #E74C3C, #C0392B)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(231, 76, 60, 0.3)'
              }}
            >
              {t('craft.eggWashBake.button.startBaking')}
            </motion.button>
            <div style={{ color: '#7D5D3B', fontSize: '14px', marginTop: '10px' }}>
              {t('craft.eggWashBake.label.currentTemperature')}: {currentTemp}°C / {t('craft.eggWashBake.label.targetTemperature')}: 175°C
            </div>
          </div>
        )}

        {step === 'baking' && (
          <div>
            <p style={{ color: '#7D5D3B', marginBottom: '15px' }}>
              {t('craft.eggWashBake.instructions.baking')}
            </p>
            <div style={{
              height: '10px',
              background: '#E8C28B',
              borderRadius: '5px',
              overflow: 'hidden',
              marginBottom: '10px'
            }}>
              <motion.div
                animate={{ width: `${(bakeTime / (25 * 60)) * 100}%` }}
                transition={{ duration: 0.5 }}
                style={{
                  height: '100%',
                  background: 'linear-gradient(to right, #F7DC6F, #F39C12, #D35400)',
                  borderRadius: '5px'
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#8B4513', fontSize: '14px' }}>
              <div>{t('craft.eggWashBake.label.time')}: {Math.floor(bakeTime / 60)}:{String(bakeTime % 60).padStart(2, '0')} / 25:00</div>
              <div>{t('craft.eggWashBake.label.temperature')}: {currentTemp}°C</div>
            </div>
          </div>
        )}

        {step === 'complete' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              padding: '20px',
              background: 'linear-gradient(135deg, #27AE60, #2ECC71)',
              color: 'white',
              borderRadius: '16px',
              boxShadow: '0 8px 20px rgba(39, 174, 96, 0.3)'
            }}
          >
            <h4 style={{ fontSize: '24px', marginBottom: '10px' }}>🎉 {t('craft.eggWashBake.completion.title')}</h4>
            <p style={{ marginBottom: '15px' }}>
              {t('craft.eggWashBake.completion.description')}
            </p>
            <div style={{
              background: 'rgba(255, 255, 255, 0.2)',
              padding: '10px',
              borderRadius: '10px',
              marginBottom: '15px'
            }}>
              <div>✅ {t('craft.eggWashBake.completion.check1')}</div>
              <div>✅ {t('craft.eggWashBake.completion.check2')}</div>
              <div>✅ {t('craft.eggWashBake.completion.check3')}</div>
            </div>
            <p style={{ fontSize: '14px', opacity: 0.9 }}>
              {t('craft.eggWashBake.completion.finalMessage')}
            </p>
          </motion.div>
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
        <h4 style={{ color: '#2980B9', marginBottom: '8px', fontSize: '16px' }}>{t('craft.eggWashBake.instructions.title')}</h4>
        <ul style={{ color: '#2C3E50', fontSize: '14px', margin: 0, paddingLeft: '20px', textAlign: 'left' }}>
          <li>{t('craft.eggWashBake.instructions.step1')}</li>
          <li>{t('craft.eggWashBake.instructions.step2')}</li>
          <li>{t('craft.eggWashBake.instructions.step3')}</li>
          <li>{t('craft.eggWashBake.instructions.step4')}</li>
        </ul>
      </div>

      {/* 手动下一步按钮（备用） */}
      {step === 'complete' && (
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            try {
              onCompleteRef.current();
            } catch (error) {
              console.error('❌ 手动调用onComplete失败:', error);
            }
          }}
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
          {t('craft.eggWashBake.button.finishMaking')}
        </motion.button>
      )}
    </div>
  );
};

export default EggWashBakeInteraction;