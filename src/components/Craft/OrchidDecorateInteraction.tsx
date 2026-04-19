import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

// 兰花酥装饰交互组件
const OrchidDecorateInteraction = ({ onComplete }: { onComplete: () => void }) => {
  const { t } = useTranslation();
  const [sugarCount, setSugarCount] = useState(0);
  const [redThreadCount, setRedThreadCount] = useState(0);
  const [isDecorating, setIsDecorating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const onCompleteRef = useRef(onComplete);
  const isMountedRef = useRef(true);

  // 保持onCompleteRef最新
  onCompleteRef.current = onComplete;

  useEffect(() => {
    console.log('🏗️ OrchidDecorateInteraction组件挂载');
    return () => {
      console.log('🗑️ OrchidDecorateInteraction组件卸载');
      isMountedRef.current = false;
    };
  }, []);

  // 自动完成检查
  useEffect(() => {
    if (sugarCount >= 5 && redThreadCount >= 3 && !showSuccess) {
      console.log('🎯 装饰完成');
      setShowSuccess(true);

      // 2秒后自动完成步骤
      setTimeout(() => {
        if (isMountedRef.current) {
          console.log('🚀 OrchidDecorateInteraction完成，调用onComplete');
          try {
            onCompleteRef.current();
            console.log('✅ 成功调用onComplete回调');
          } catch (error) {
            console.error('❌ 调用onComplete失败:', error);
          }
        }
      }, 2000);
    }
  }, [sugarCount, redThreadCount, showSuccess]);

  // 撒白糖操作
  const handleAddSugar = () => {
    if (isDecorating) return;

    setIsDecorating(true);
    console.log('🍚 撒白糖');

    setSugarCount(prev => {
      const newCount = Math.min(10, prev + 1);
      return newCount;
    });

    setTimeout(() => {
      setIsDecorating(false);
    }, 300);
  };

  // 撒红丝操作
  const handleAddRedThread = () => {
    if (isDecorating) return;

    setIsDecorating(true);
    console.log('🧵 撒红丝');

    setRedThreadCount(prev => {
      const newCount = Math.min(6, prev + 1);
      return newCount;
    });

    setTimeout(() => {
      setIsDecorating(false);
    }, 300);
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h3 style={{ color: '#5D2E0A', marginBottom: '20px' }}>
        {t('craft.orchidDecorate.title')}
      </h3>
      <p style={{ color: '#7D5D3B', marginBottom: '20px' }}>
        {t('craft.orchidDecorate.description')}
      </p>

      {/* 进度显示 */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', marginBottom: '30px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '80px',
            height: '80px',
            background: 'radial-gradient(circle, #FFFFFF 30%, #F8F9FA 70%)',
            borderRadius: '50%',
            border: '3px solid #BDC3C7',
            margin: '0 auto 10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            cursor: 'pointer'
          }} onClick={handleAddSugar}>
            🍚
          </div>
          <div style={{ color: '#7D5D3B', fontSize: '14px', marginTop: '5px' }}>
            {t('craft.orchidDecorate.sugarLabel')}: {sugarCount}/5
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '80px',
            height: '80px',
            background: 'radial-gradient(circle, #E74C3C 30%, #C0392B 70%)',
            borderRadius: '50%',
            border: '3px solid #922B21',
            margin: '0 auto 10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            cursor: 'pointer'
          }} onClick={handleAddRedThread}>
            🧵
          </div>
          <div style={{ color: '#7D5D3B', fontSize: '14px', marginTop: '5px' }}>
            {t('craft.orchidDecorate.redThreadLabel')}: {redThreadCount}/3
          </div>
        </div>
      </div>

      {/* 盘子装饰区域 */}
      <div style={{
        position: 'relative',
        width: '250px',
        height: '150px',
        margin: '0 auto 30px',
        background: 'linear-gradient(135deg, #F8F9FA, #E8ECEF)',
        borderRadius: '20px',
        border: '4px solid #BDC3C7',
        overflow: 'hidden'
      }}>
        {/* 兰花酥 */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '80px',
          height: '80px',
          background: 'linear-gradient(135deg, #FFE4B5, #FFDAB9)',
          borderRadius: '50%',
          border: '3px solid #8B4513',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            right: '10px',
            bottom: '10px',
            background: 'radial-gradient(circle, #E57373 20%, transparent 30%)',
            borderRadius: '50%'
          }} />
        </div>

        {/* 白糖颗粒 */}
        {Array.from({ length: sugarCount }).map((_, i) => {
          const angle = (i * 360 / sugarCount) * Math.PI / 180;
          const radius = 60;
          const x = 50 + radius * Math.cos(angle);
          const y = 50 + radius * Math.sin(angle);

          return (
            <motion.div
              key={`sugar-${i}`}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.1 }}
              style={{
                position: 'absolute',
                top: `${y}%`,
                left: `${x}%`,
                width: '10px',
                height: '10px',
                background: '#FFFFFF',
                borderRadius: '50%',
                border: '1px solid #BDC3C7',
                transform: 'translate(-50%, -50%)'
              }}
            />
          );
        })}

        {/* 红丝点缀 */}
        {Array.from({ length: redThreadCount }).map((_, i) => {
          const angle = (i * 120 + 30) * Math.PI / 180;
          const radius = 40;
          const x = 50 + radius * Math.cos(angle);
          const y = 50 + radius * Math.sin(angle);

          return (
            <motion.div
              key={`thread-${i}`}
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: i * 0.2 }}
              style={{
                position: 'absolute',
                top: `${y}%`,
                left: `${x}%`,
                width: '20px',
                height: '4px',
                background: '#E74C3C',
                borderRadius: '2px',
                transform: 'translate(-50%, -50%) rotate(45deg)',
                boxShadow: '0 2px 4px rgba(231, 76, 60, 0.3)'
              }}
            />
          );
        })}
      </div>

      {/* 操作说明 */}
      <div style={{
        padding: '15px',
        background: 'rgba(139, 69, 19, 0.05)',
        borderRadius: '12px',
        border: '1px dashed #8B4513',
        marginBottom: '20px'
      }}>
        <h4 style={{ color: '#5D2E0A', marginBottom: '8px', fontSize: '16px' }}>{t('craft.orchidDecorate.instructionsTitle')}</h4>
        <ul style={{ color: '#7D5D3B', fontSize: '14px', margin: 0, paddingLeft: '20px', textAlign: 'left' }}>
          <li>{t('craft.orchidDecorate.instruction1')}</li>
          <li>{t('craft.orchidDecorate.instruction2')}</li>
          <li>{t('craft.orchidDecorate.instruction3')}</li>
          <li>{t('craft.orchidDecorate.instruction4')}</li>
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
            🌸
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
            {t('craft.orchidDecorate.successTitle')}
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
            {t('craft.orchidDecorate.successMessage')}
          </motion.p>
        </motion.div>
      )}

      {/* 手动下一步按钮（备用） */}
      {sugarCount >= 5 && redThreadCount >= 3 && !showSuccess && (
        <motion.button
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
            padding: '12px 24px',
            background: 'linear-gradient(to right, #27AE60, #2ECC71)',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(39, 174, 96, 0.3)'
          }}
        >
          {t('craft.orchidDecorate.nextStepButton')}
        </motion.button>
      )}
    </div>
  );
};

export default OrchidDecorateInteraction;