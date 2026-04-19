import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

// 兰花酥造型交互组件 - 模拟蛋液粘黏和捏合过程
const OrchidShapeInteraction = ({ onComplete }: { onComplete: () => void }) => {
  const { t } = useTranslation();
  const [stage, setStage] = useState<'prepare' | 'glue' | 'connect' | 'pinch' | 'complete'>('prepare');
  const [connectedCorners, setConnectedCorners] = useState<number[]>([]); // 已连接的角索引
  const [glueApplied, setGlueApplied] = useState(false); // 是否已涂抹蛋液
  const [pinchCount, setPinchCount] = useState(0); // 捏合次数
  const [showAnimation, setShowAnimation] = useState(false); // 是否显示完成动画

  const onCompleteRef = useRef(onComplete);
  const isMountedRef = useRef(true);

  // 保持onCompleteRef最新
  useEffect(() => {
    console.log('🔄 OrchidShapeInteraction更新onCompleteRef');
    console.log('🔄 onComplete函数:', onComplete.toString().slice(0, 80) + '...');
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    console.log('🏗️ OrchidShapeInteraction组件挂载，初始stage=', stage);
    console.log('🏗️ onComplete函数:', onComplete.toString().slice(0, 80) + '...');
    return () => {
      console.log('🗑️ OrchidShapeInteraction组件卸载，当前stage=', stage);
      isMountedRef.current = false;
    };
  }, []);

  // 监听stage变化
  useEffect(() => {
    console.log(`🔄 OrchidShapeInteraction: stage变化为 ${stage}`);
    console.log(`🔄 当前状态: connectedCorners=${connectedCorners.length}/4, pinchCount=${pinchCount}, glueApplied=${glueApplied}`);
  }, [stage]);

  // 正方形的四个角：0-左上，1-右上，2-左下，3-右下
  // 兰花造型：左右前面的两角（1,3），花柄的两角（0,2）
  const cornerNames = [
    t('craft.orchidShapeInteraction.cornerTopLeft'),
    t('craft.orchidShapeInteraction.cornerTopRight'),
    t('craft.orchidShapeInteraction.cornerBottomLeft'),
    t('craft.orchidShapeInteraction.cornerBottomRight')
  ];
  const cornerColors = ['#27AE60', '#C0392B', '#C0392B', '#27AE60']; // 绿色是花柄，红色是前角

  // 连接对：需要连接的两对角
  const connectionPairs = [
    [1, 3], // 左右前面的两角相连
    [0, 2], // 花柄的两角相连
  ];

  // 检查是否已完成所有连接
  useEffect(() => {
    if (stage === 'connect' && connectedCorners.length === 4) {
      setTimeout(() => {
        setStage('pinch');
      }, 800);
    }
  }, [connectedCorners, stage]);

  // 检查是否完成捏合
  useEffect(() => {
    console.log(`🔍 OrchidShapeInteraction: stage=${stage}, pinchCount=${pinchCount}, mounted=${isMountedRef.current}`);
    if (stage === 'pinch' && pinchCount >= 3) {
      console.log('🎯 OrchidShapeInteraction: 捏合完成，开始完成流程');
      setStage('complete');
      setShowAnimation(true);
      setTimeout(() => {
        console.log('⏰ OrchidShapeInteraction: 1.5秒后检查组件状态，mounted=', isMountedRef.current);
        if (!isMountedRef.current) {
          console.log('⚠️ OrchidShapeInteraction: 组件已卸载，跳过onComplete调用');
          return;
        }
        try {
          console.log('🚀 OrchidShapeInteraction完成，调用onComplete');
          console.log('🚀 onCompleteRef.current:', onCompleteRef.current);
          onCompleteRef.current();
          console.log('✅ OrchidShapeInteraction: onComplete调用成功');
        } catch (error) {
          console.error('❌ 调用onComplete失败:', error);
        }
      }, 1500);
    }
  }, [pinchCount, stage]);

  // 涂抹蛋液
  const handleApplyGlue = () => {
    if (stage !== 'prepare') return;
    setGlueApplied(true);
    setTimeout(() => {
      setStage('glue');
    }, 500);
  };

  // 连接两个角
  const handleConnectCorners = (cornerIndex: number) => {
    if (stage !== 'glue') return;

    // 如果这个角已经在连接列表中，则忽略
    if (connectedCorners.includes(cornerIndex)) return;

    setConnectedCorners(prev => {
      const newList = [...prev, cornerIndex];
      return newList;
    });
  };

  // 捏合操作
  const handlePinch = () => {
    if (stage !== 'pinch') return;
    setPinchCount(prev => prev + 1);
  };

  // 获取角的位置（正方形布局）
  const getCornerPosition = (index: number) => {
    const positions = [
      { x: 30, y: 30 }, // 左上
      { x: 70, y: 30 }, // 右上
      { x: 30, y: 70 }, // 左下
      { x: 70, y: 70 }, // 右下
    ];
    return positions[index] || positions[0];
  };

  // 检查两个角是否已配对连接
  const isPairConnected = (pair: number[]) => {
    return pair.every(corner => connectedCorners.includes(corner));
  };

  // 获取连接线的样式
  const getConnectionLineStyle = (pair: number[]) => {
    const pos1 = getCornerPosition(pair[0]);
    const pos2 = getCornerPosition(pair[1]);
    const isConnected = isPairConnected(pair);

    return {
      position: 'absolute' as const,
      left: `${Math.min(pos1.x, pos2.x) + 5}%`,
      top: `${Math.min(pos1.y, pos2.y) + 5}%`,
      width: `${Math.abs(pos2.x - pos1.x) - 10}%`,
      height: `${Math.abs(pos2.y - pos1.y) - 10}%`,
      border: isConnected ? '2px solid #27AE60' : '2px dashed #F39C12',
      borderRadius: '10px',
      pointerEvents: 'none' as const,
      opacity: isConnected ? 0.8 : 0.4,
      zIndex: 1,
    };
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      {/* 阶段标题 */}
      <h3 style={{ color: '#5D2E0A', marginBottom: '15px' }}>
        {stage === 'prepare' ? t('craft.orchidShapeInteraction.stagePrepare') :
         stage === 'glue' ? t('craft.orchidShapeInteraction.stageGlue') :
         stage === 'connect' ? t('craft.orchidShapeInteraction.stageConnect') :
         stage === 'pinch' ? t('craft.orchidShapeInteraction.stagePinch') : t('craft.orchidShapeInteraction.stageComplete')}
      </h3>

      {/* 阶段说明 */}
      <p style={{ color: '#7D5D3B', marginBottom: '20px', fontSize: '14px', lineHeight: '1.5' }}>
        {stage === 'prepare' ? t('craft.orchidShapeInteraction.descriptionPrepare') :
         stage === 'glue' ? t('craft.orchidShapeInteraction.descriptionGlue') :
         stage === 'connect' ? t('craft.orchidShapeInteraction.descriptionConnect') :
         stage === 'pinch' ? t('craft.orchidShapeInteraction.descriptionPinch') : t('craft.orchidShapeInteraction.descriptionComplete')}
      </p>

      {/* 交互区域 */}
      <div style={{
        position: 'relative',
        width: '250px',
        height: '250px',
        margin: '0 auto 20px',
        background: 'linear-gradient(135deg, #FFF8E1, #FFE4B5)',
        borderRadius: '15px',
        border: '3px solid #8B4513',
        boxShadow: '0 8px 20px rgba(139, 69, 19, 0.2)',
        overflow: 'hidden',
      }}>
        {/* 背景网格 */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            linear-gradient(to right, rgba(139, 69, 19, 0.1) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(139, 69, 19, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '25px 25px',
        }} />

        {/* 正方形面皮 */}
        <motion.div
          animate={{
            scale: stage === 'complete' ? 1.1 : 1,
            rotate: stage === 'complete' ? [0, 5, -5, 0] : 0,
          }}
          transition={{ duration: 0.5 }}
          style={{
            position: 'absolute',
            top: '20%',
            left: '20%',
            width: '60%',
            height: '60%',
            background: '#FFE4B5',
            border: '3px solid #8B4513',
            borderRadius: '10px',
            boxShadow: 'inset 0 0 15px rgba(139, 69, 19, 0.3)',
          }}
        >
          {/* 连接线 - 动态生成 */}
          {connectionPairs.map((pair, idx) => (
            <div key={idx} style={getConnectionLineStyle(pair)}>
              {isPairConnected(pair) && (
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  background: '#27AE60',
                  color: 'white',
                  padding: '4px 8px',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                }}>
                  {t('craft.orchidShapeInteraction.connected')}
                </div>
              )}
            </div>
          ))}

          {/* 四个角 */}
          {[0, 1, 2, 3].map((cornerIndex) => {
            const pos = getCornerPosition(cornerIndex);
            const isConnected = connectedCorners.includes(cornerIndex);
            const isClickable = stage === 'glue' && !isConnected;

            return (
              <motion.div
                key={cornerIndex}
                whileTap={isClickable ? { scale: 0.9 } : {}}
                whileHover={isClickable ? { scale: 1.1 } : {}}
                onClick={() => isClickable && handleConnectCorners(cornerIndex)}
                animate={{
                  scale: isConnected ? [1, 1.2, 1] : 1,
                  rotate: isConnected ? [0, 10, -10, 0] : 0,
                }}
                transition={{ duration: 0.5 }}
                style={{
                  position: 'absolute',
                  left: `${pos.x}%`,
                  top: `${pos.y}%`,
                  width: '30px',
                  height: '30px',
                  background: cornerColors[cornerIndex],
                  borderRadius: '50%',
                  border: `3px solid ${isConnected ? '#F1C40F' : '#8B4513'}`,
                  cursor: isClickable ? 'pointer' : 'default',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  transform: 'translate(-50%, -50%)',
                  zIndex: 2,
                  boxShadow: isClickable
                    ? '0 0 15px rgba(241, 196, 15, 0.8)'
                    : '0 4px 8px rgba(0, 0, 0, 0.2)',
                }}
              >
                {isConnected ? '✓' : cornerIndex + 1}

                {/* 角名称标签 */}
                <div style={{
                  position: 'absolute',
                  top: '-30px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(255, 255, 255, 0.9)',
                  padding: '4px 8px',
                  borderRadius: '8px',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  color: cornerColors[cornerIndex],
                  border: '1px solid #E8C28B',
                  whiteSpace: 'nowrap',
                }}>
                  {cornerNames[cornerIndex]}
                </div>
              </motion.div>
            );
          })}

          {/* 蛋液效果 */}
          {glueApplied && (
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 0.3, scale: 1 }}
              style={{
                position: 'absolute',
                top: '10%',
                left: '10%',
                width: '80%',
                height: '80%',
                background: 'radial-gradient(circle, rgba(255, 235, 59, 0.4), transparent 70%)',
                borderRadius: '15px',
                pointerEvents: 'none',
              }}
            />
          )}

          {/* 捏合中心区域 */}
          {stage === 'pinch' && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 3,
                textAlign: 'center',
              }}
            >
              <motion.button
                whileTap={{ scale: 0.9 }}
                whileHover={{ scale: 1.1 }}
                onClick={handlePinch}
                style={{
                  width: '60px',
                  height: '60px',
                  background: 'linear-gradient(to bottom, #C0392B, #E74C3C)',
                  border: 'none',
                  borderRadius: '50%',
                  color: 'white',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  boxShadow: '0 6px 15px rgba(192, 57, 43, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {t('craft.orchidShapeInteraction.pinchButton')}
              </motion.button>

              <div style={{
                marginTop: '10px',
                color: '#5D2E0A',
                fontSize: '12px',
                fontWeight: 'bold',
              }}>
                {t('craft.orchidShapeInteraction.pinchProgress', { count: pinchCount })}
              </div>
            </motion.div>
          )}

          {/* 完成动画 */}
          {showAnimation && (
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'radial-gradient(circle, rgba(39, 174, 96, 0.2), transparent 70%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 4,
              }}
            >
              <motion.div
                animate={{
                  scale: [1, 1.5, 1],
                  rotate: [0, 360, 0],
                }}
                transition={{ duration: 1.5, repeat: Infinity }}
                style={{
                  fontSize: '40px',
                  color: '#27AE60',
                  background: 'white',
                  borderRadius: '50%',
                  width: '60px',
                  height: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 20px rgba(39, 174, 96, 0.5)',
                }}
              >
                🌸
              </motion.div>
            </motion.div>
          )}
        </motion.div>

        {/* 阶段指示器 */}
        <div style={{
          position: 'absolute',
          bottom: '10px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: '8px',
          background: 'rgba(255, 255, 255, 0.8)',
          padding: '8px 15px',
          borderRadius: '20px',
          border: '1px solid #E8C28B',
        }}>
          {['prepare', 'glue', 'connect', 'pinch', 'complete'].map((s, _index) => (
            <div
              key={s}
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: stage === s ? '#27AE60' :
                          ['prepare', 'glue', 'connect', 'pinch'].indexOf(s) <
                          ['prepare', 'glue', 'connect', 'pinch'].indexOf(stage) ? '#27AE60' : '#E8C28B',
                opacity: stage === s ? 1 : 0.5,
              }}
            />
          ))}
        </div>
      </div>

      {/* 操作按钮区域 */}
      <div style={{ marginTop: '20px' }}>
        {stage === 'prepare' && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.05 }}
            onClick={handleApplyGlue}
            style={{
              padding: '12px 30px',
              background: 'linear-gradient(to bottom, #F39C12, #D35400)',
              color: 'white',
              border: 'none',
              borderRadius: '25px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 6px 15px rgba(243, 156, 18, 0.4)',
            }}
          >
            {glueApplied ? t('craft.orchidShapeInteraction.glueApplied') : t('craft.orchidShapeInteraction.applyGlue')}
          </motion.button>
        )}

        {/* 连接状态显示 */}
        {stage === 'glue' && (
          <div style={{
            background: 'rgba(52, 152, 219, 0.1)',
            borderRadius: '15px',
            padding: '15px',
            border: '2px dashed #3498DB',
          }}>
            <h4 style={{ color: '#2980B9', marginBottom: '10px', fontSize: '16px' }}>
              {t('craft.orchidShapeInteraction.connectionProgress', { count: connectedCorners.length })}
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '15px' }}>
              {connectionPairs.map((pair, idx) => {
                const pairName = idx === 0 ? t('craft.orchidShapeInteraction.pairFrontCorners') : t('craft.orchidShapeInteraction.pairStemCorners');
                const color = cornerColors[pair[0]];
                const colorName = color === '#C0392B' ? t('craft.orchidShapeInteraction.colorRed') : t('craft.orchidShapeInteraction.colorGreen');

                return (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '20px',
                      height: '20px',
                      background: color,
                      borderRadius: '50%',
                      border: '2px solid #8B4513',
                    }} />
                    <div style={{ color: '#5D2E0A', fontSize: '14px' }}>
                      {pairName} ({colorName}): {isPairConnected(pair) ? t('craft.orchidShapeInteraction.connectedStatus') : t('craft.orchidShapeInteraction.clickToConnect', { color: colorName })}
                    </div>
                  </div>
                );
              })}
            </div>

            <p style={{ color: '#7D5D3B', fontSize: '13px', lineHeight: '1.4' }}>
              {t('craft.orchidShapeInteraction.stepsTitle')}<br/>
              1. {t('craft.orchidShapeInteraction.step1')}<br/>
              2. {t('craft.orchidShapeInteraction.step2')}
            </p>
          </div>
        )}

        {/* 捏合状态显示 */}
        {stage === 'pinch' && (
          <div style={{
            background: 'rgba(192, 57, 43, 0.1)',
            borderRadius: '15px',
            padding: '15px',
            border: '2px dashed #C0392B',
          }}>
            <h4 style={{ color: '#C0392B', marginBottom: '10px', fontSize: '16px' }}>
              {t('craft.orchidShapeInteraction.pinchProgressTitle', { count: pinchCount })}
            </h4>
            <p style={{ color: '#7D5D3B', fontSize: '13px' }}>
              {t('craft.orchidShapeInteraction.pinchInstructions')}
            </p>
          </div>
        )}
      </div>

      {/* 兰花酥造型说明 */}
      <div style={{
        marginTop: '25px',
        padding: '15px',
        background: 'rgba(139, 69, 19, 0.05)',
        borderRadius: '12px',
        border: '1px solid #E8C28B',
      }}>
        <h4 style={{ color: '#5D2E0A', marginBottom: '8px', fontSize: '16px' }}>
          {t('craft.orchidShapeInteraction.keyPointsTitle')}
        </h4>
        <ul style={{ color: '#7D5D3B', fontSize: '13px', paddingLeft: '20px', margin: 0, lineHeight: '1.5' }}>
          <li>{t('craft.orchidShapeInteraction.keyPoint1')}</li>
          <li>{t('craft.orchidShapeInteraction.keyPoint2')}</li>
          <li>{t('craft.orchidShapeInteraction.keyPoint3')}</li>
          <li>{t('craft.orchidShapeInteraction.keyPoint4')}</li>
          <li>{t('craft.orchidShapeInteraction.keyPoint5')}</li>
        </ul>
      </div>

      {/* 手动完成按钮（开发模式） */}
      {process.env.NODE_ENV === 'development' && (
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <button
            onClick={() => {
              console.log('🔧 手动完成兰花酥造型');
              try {
                onComplete();
              } catch (error) {
                console.error('❌ 手动完成失败:', error);
              }
            }}
            style={{
              padding: '10px 20px',
              background: '#3498DB',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              cursor: 'pointer',
              opacity: 0.8
            }}
          >
            {t('craft.orchidShapeInteraction.completeButton')}
          </button>
        </div>
      )}
    </div>
  );
};

export default OrchidShapeInteraction;