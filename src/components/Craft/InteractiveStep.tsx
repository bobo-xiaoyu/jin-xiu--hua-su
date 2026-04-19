import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FlowerCakeStep } from '../../data/flowerCakeTypes';
import FoldInteraction from './FoldInteraction';
import FillInteraction from './FillInteraction';
import LayerFoldInteraction from './LayerFoldInteraction';
import DualRecipeInteraction from './DualRecipeInteraction';
import OrchidShapeInteraction from './OrchidShapeInteraction';
import ChrysanthemumCutInteraction from './ChrysanthemumCutInteraction';
import ChrysanthemumTwistInteraction from './ChrysanthemumTwistInteraction';
import EggWashBakeInteraction from './EggWashBakeInteraction';

// 揉面团交互组件 - 增强版
const KneadDoughInteraction = ({ onComplete }: { onComplete: () => void }) => {
  const { t } = useTranslation();
  const [kneadCount, setKneadCount] = useState(0);
  const [doughTexture, setDoughTexture] = useState('stiff');
  const [isKneading, setIsKneading] = useState(false);
  const [particles, setParticles] = useState<Array<{id: number, x: number, y: number, vx: number, vy: number, life: number}>>([]);
  const [doughShape, setDoughShape] = useState({width: 150, height: 150, borderRadius: '50%'});
  const [showSparkles, setShowSparkles] = useState(false);

  const onCompleteRef = useRef(onComplete);
  const isMountedRef = useRef(true);
  const particleIdRef = useRef(0);

  // 保持onCompleteRef最新 - 同步更新
  onCompleteRef.current = onComplete;
  console.log('🔄 KneadDoughInteraction同步更新onCompleteRef');

  useEffect(() => {
    console.log('🏗️ KneadDoughInteraction组件挂载');
    return () => {
      console.log('🗑️ KneadDoughInteraction组件卸载');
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
          x: p.x + p.vx * 2,
          y: p.y + p.vy * 2,
          life: p.life - 0.1
        })).filter(p => p.life > 0);
        return updated;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [particles.length]);

  // 闪烁效果
  useEffect(() => {
    if (showSparkles) {
      const timer = setTimeout(() => {
        setShowSparkles(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [showSparkles]);

  const targetKneadCount = 20;

  const handleKnead = () => {
    if (isKneading) return;

    setIsKneading(true);

    // 生成粒子效果
    const newParticles = Array.from({ length: 5 }).map(() => ({
      id: particleIdRef.current++,
      x: 75, // 面团中心x坐标（百分比）
      y: 75, // 面团中心y坐标（百分比）
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 10 - 5, // 向上多一些
      life: 1.0
    }));
    setParticles(prev => [...prev, ...newParticles]);

    // 面团形状变化（揉捏时的轻微变形）
    const scale = 0.95;
    setDoughShape({
      width: 150 * scale,
      height: 150 * (1.1 - scale * 0.1),
      borderRadius: `${Math.random() * 10 + 45}% ${Math.random() * 10 + 45}% ${Math.random() * 10 + 45}% ${Math.random() * 10 + 45}%`
    });

    // 在关键时刻显示闪烁效果
    setKneadCount(prev => {
      const newCount = prev + 1;

      // 根据揉面次数改变面团状态
      if (newCount >= targetKneadCount) {
        console.log('🎯 KneadDoughInteraction完成，调用onComplete');
        setDoughTexture('smooth');
        setShowSparkles(true);
        setTimeout(() => {
          console.log('🚀 执行KneadDoughInteraction的onComplete回调');
          try {
            onCompleteRef.current();
          } catch (error) {
            console.error('❌ 调用onComplete失败:', error);
          }
        }, 500);
      } else if (newCount >= targetKneadCount * 0.7) {
        setDoughTexture('elastic');
        if (Math.random() > 0.7) setShowSparkles(true);
      } else if (newCount >= targetKneadCount * 0.4) {
        setDoughTexture('soft');
      }

      // 每揉几次生成更多粒子
      if (newCount % 3 === 0) {
        const bonusParticles = Array.from({ length: 3 }).map(() => ({
          id: particleIdRef.current++,
          x: 50 + Math.random() * 50,
          y: 50 + Math.random() * 50,
          vx: (Math.random() - 0.5) * 8,
          vy: (Math.random() - 0.5) * 8,
          life: 0.8
        }));
        setParticles(p => [...p, ...bonusParticles]);
      }

      return newCount;
    });

    // 形状恢复动画
    setTimeout(() => {
      setDoughShape({
        width: 150,
        height: 150,
        borderRadius: '50%'
      });
    }, 150);

    setTimeout(() => setIsKneading(false), 200);
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h3 style={{ color: '#5D2E0A', marginBottom: '20px' }}>{t('craft.interactive.kneadDough.title')}</h3>
      <p style={{ color: '#7D5D3B', marginBottom: '20px' }}>
{t('craft.interactive.kneadDough.instruction', { targetKneadCount })}
      </p>

      <motion.div
        whileTap={{ scale: 0.9 }}
        onClick={handleKnead}
        animate={{
          scale: isKneading ? 0.95 : 1,
          rotate: isKneading ? [0, -10, 10, 0] : 0
        }}
        transition={{ duration: 0.2 }}
        style={{
          width: `${doughShape.width}px`,
          height: `${doughShape.height}px`,
          background: doughTexture === 'stiff' ? '#F5DEB3' :
                     doughTexture === 'soft' ? '#FFE4B5' :
                     doughTexture === 'elastic' ? '#FFDAB9' :
                     '#FFEBCD',
          borderRadius: doughShape.borderRadius,
          margin: '0 auto 20px',
          cursor: 'pointer',
          border: '3px solid #8B4513',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 20px rgba(139, 69, 19, 0.2)',
          transition: 'all 0.2s ease-out'
        }}
      >
        <motion.div
          animate={{
            scale: isKneading ? [1, 1.1, 1] : 1
          }}
          style={{
            width: '100px',
            height: '100px',
            background: 'rgba(255, 255, 255, 0.3)',
            borderRadius: '50%',
            border: '2px dashed #8B4513'
          }}
        />

        {/* 揉面痕迹 */}
        <div style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          pointerEvents: 'none'
        }}>
          {Array.from({ length: Math.min(kneadCount, 15) }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{
                position: 'absolute',
                width: '20px',
                height: '20px',
                background: 'rgba(139, 69, 19, 0.1)',
                borderRadius: '50%',
                left: `${Math.random() * 80 + 10}%`,
                top: `${Math.random() * 80 + 10}%`,
              }}
            />
          ))}
        </div>

        {/* 粒子效果 */}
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
                background: 'radial-gradient(circle, #FFD700 30%, #FFA500 70%)',
                borderRadius: '50%',
                transform: 'translate(-50%, -50%)',
                filter: 'blur(0.5px)',
                boxShadow: '0 0 8px #FFD700'
              }}
            />
          ))}
        </div>

        {/* 闪烁效果 */}
        {showSparkles && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0.7, 1, 0.7], scale: [1, 1.3, 1] }}
            transition={{ duration: 0.8, repeat: 2 }}
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              background: 'radial-gradient(circle, rgba(255, 215, 0, 0.3) 0%, transparent 70%)',
              borderRadius: '50%',
              pointerEvents: 'none',
              zIndex: 5
            }}
          />
        )}
      </motion.div>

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
            animate={{ width: `${(kneadCount / targetKneadCount) * 100}%` }}
            transition={{ duration: 0.3 }}
            style={{
              height: '100%',
              background: 'linear-gradient(to right, #27AE60, #2ECC71)',
              borderRadius: '10px'
            }}
          />
        </div>
        <div style={{ color: '#8B4513', fontWeight: 'bold' }}>
{t('craft.interactive.kneadDough.progress', { kneadCount, targetKneadCount })}
        </div>
        <div style={{ color: '#7D5D3B', fontSize: '14px', marginTop: '5px' }}>
{t('craft.interactive.kneadDough.doughStatus.label')}{
            doughTexture === 'stiff' ? t('craft.interactive.kneadDough.doughStatus.stiff') :
            doughTexture === 'soft' ? t('craft.interactive.kneadDough.doughStatus.soft') :
            doughTexture === 'elastic' ? t('craft.interactive.kneadDough.doughStatus.elastic') :
            t('craft.interactive.kneadDough.doughStatus.smooth')
          }
        </div>
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            color: '#8B4513',
            fontSize: '12px',
            fontStyle: 'italic',
            marginTop: '3px',
            fontWeight: kneadCount >= targetKneadCount ? 'bold' : 'normal'
          }}
        >
          {kneadCount >= targetKneadCount ? t('craft.interactive.kneadDough.encouragement.perfect') :
           kneadCount >= targetKneadCount * 0.8 ? t('craft.interactive.kneadDough.encouragement.almost') :
           kneadCount >= targetKneadCount * 0.5 ? t('craft.interactive.kneadDough.encouragement.good') :
           kneadCount >= targetKneadCount * 0.2 ? t('craft.interactive.kneadDough.encouragement.keepGoing') :
           t('craft.interactive.kneadDough.encouragement.start')}
        </motion.div>
      </div>

      {kneadCount >= targetKneadCount && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            color: '#27AE60',
            fontWeight: 'bold',
            padding: '10px',
            background: 'rgba(39, 174, 96, 0.1)',
            borderRadius: '8px'
          }}
        >
{t('craft.interactive.kneadDough.completionMessage')}
        </motion.div>
      )}
    </div>
  );
};

// 醒发交互组件 - 改进版
const FermentInteraction = ({ onComplete }: { onComplete: () => void }) => {
  console.log('🌱 FermentInteraction组件初始化，onComplete地址:', onComplete.toString().slice(0, 50) + '...');
  const { t } = useTranslation();

  const [fermentTime, setFermentTime] = useState(0);
  const [doughSize, setDoughSize] = useState(1);
  const [isFermenting, setIsFermenting] = useState(true);
  const [temperature, setTemperature] = useState(25);
  const [pokes, setPokes] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [temperatureScore, setTemperatureScore] = useState(100); // 温度控制得分 (0-100)
  const [pokeScore, setPokeScore] = useState(100); // 戳面团检查得分 (0-100)
  const [bubbles, setBubbles] = useState<Array<{id: number, x: number, y: number, size: number, speed: number}>>([]);
  const [showPokeEffect, setShowPokeEffect] = useState(false);
  const [perfectTemperatureStreak, setPerfectTemperatureStreak] = useState(0); // 连续保持完美温度次数

  const onCompleteRef = useRef(onComplete);
  const isMountedRef = useRef(true);
  const bubbleIdRef = useRef(0);

  // 保持onCompleteRef最新 - 同步更新
  onCompleteRef.current = onComplete;
  console.log('🔄 FermentInteraction同步更新onCompleteRef');

  useEffect(() => {
    console.log('🏗️ FermentInteraction组件挂载');
    return () => {
      console.log('🗑️ FermentInteraction组件卸载');
      isMountedRef.current = false;
    };
  }, []);

  const targetFermentTime = 20; // 减少到20秒，减少等待时间
  const targetTemperature = 35; // 适宜发酵温度
  const targetPokes = 3; // 需要戳3次检查

  // 气泡动画效果
  useEffect(() => {
    if (!isFermenting) return;

    const bubbleInterval = setInterval(() => {
      // 根据发酵进度增加气泡生成频率
      const progress = fermentTime / targetFermentTime;
      const bubbleChance = progress * 0.5; // 0-0.5的概率

      if (Math.random() < bubbleChance) {
        const newBubble = {
          id: bubbleIdRef.current++,
          x: Math.random() * 80 + 10, // 10-90%
          y: 100, // 从底部开始
          size: 8 + Math.random() * 8, // 8-16px
          speed: 0.5 + Math.random() * 1.0 // 上升速度
        };
        setBubbles(prev => [...prev, newBubble]);
      }

      // 更新气泡位置
      setBubbles(prev =>
        prev.map(bubble => ({
          ...bubble,
          y: bubble.y - bubble.speed
        })).filter(bubble => bubble.y > -10) // 移出屏幕后移除
      );
    }, 200);

    return () => clearInterval(bubbleInterval);
  }, [isFermenting, fermentTime, targetFermentTime]);

  useEffect(() => {
    console.log('🔄 FermentInteraction useEffect触发，isFermenting:', isFermenting);
    if (!isFermenting) {
      console.log('⏸️ 未在发酵中，跳过interval设置');
      return;
    }

    const interval = setInterval(() => {
      console.log('⏱️ FermentInteraction interval执行');
      setFermentTime(prev => {
        const newTime = prev + 1;
        const progress = newTime / targetFermentTime;
        console.log('📈 发酵时间更新:', prev, '->', newTime, '进度:', progress.toFixed(2));

        // 面团逐渐变大
        setDoughSize(1 + progress * 0.5);

        // 温度自然变化（模拟环境温度波动）
        if (newTime % 3 === 0) {
          setTemperature(prev => {
            const change = Math.random() * 2 - 1; // -1到1之间的随机变化
            return Math.max(20, Math.min(40, prev + change));
          });
        }

        if (newTime >= targetFermentTime) {
          console.log('🎯 达到目标发酵时间，清理interval');
          console.log('🎯 当前时间:', newTime, '目标时间:', targetFermentTime);
          clearInterval(interval);
          setIsFermenting(false);
          console.log('🎯 FermentInteraction发酵完成，等待用户手动点击下一步');
        }

        return newTime;
      });
    }, 1000);

    return () => {
      console.log('🧹 清理FermentInteraction interval');
      clearInterval(interval);
    };
  }, [isFermenting]); // 移除onComplete依赖，使用ref

  // 温度控制交互 - 增强版
  const increaseTemperature = () => {
    if (!isFermenting) return;

    setTemperature(prev => {
      const newTemp = Math.min(40, prev + 2);

      // 计算得分
      const diff = Math.abs(newTemp - targetTemperature);
      let scoreChange = 0;

      if (diff <= 3) {
        // 接近目标温度
        scoreChange = 5;
        setPerfectTemperatureStreak(prev => prev + 1);
      } else if (newTemp > targetTemperature + 5) {
        // 温度过高
        scoreChange = -10;
        setPerfectTemperatureStreak(0);
      } else if (newTemp < targetTemperature - 5) {
        // 温度过低
        scoreChange = -8;
        setPerfectTemperatureStreak(0);
      } else {
        // 一般调节
        scoreChange = 0;
      }

      // 更新得分
      setTemperatureScore(prev => Math.max(0, Math.min(100, prev + scoreChange)));

      // 显示反馈
      if (scoreChange !== 0) {
        setShowHint(true);
        setTimeout(() => setShowHint(false), 2000);
      }

      // 连击奖励
      if (perfectTemperatureStreak >= 3) {
        setTemperatureScore(prev => Math.min(100, prev + 5));
      }

      return newTemp;
    });
  };

  const decreaseTemperature = () => {
    if (!isFermenting) return;

    setTemperature(prev => {
      const newTemp = Math.max(20, prev - 2);

      // 计算得分
      const diff = Math.abs(newTemp - targetTemperature);
      let scoreChange = 0;

      if (diff <= 3) {
        // 接近目标温度
        scoreChange = 5;
        setPerfectTemperatureStreak(prev => prev + 1);
      } else if (newTemp > targetTemperature + 5) {
        // 温度过高
        scoreChange = -10;
        setPerfectTemperatureStreak(0);
      } else if (newTemp < targetTemperature - 5) {
        // 温度过低
        scoreChange = -8;
        setPerfectTemperatureStreak(0);
      } else {
        // 一般调节
        scoreChange = 0;
      }

      // 更新得分
      setTemperatureScore(prev => Math.max(0, Math.min(100, prev + scoreChange)));

      // 显示反馈
      if (scoreChange !== 0) {
        setShowHint(true);
        setTimeout(() => setShowHint(false), 2000);
      }

      // 连击奖励
      if (perfectTemperatureStreak >= 3) {
        setTemperatureScore(prev => Math.min(100, prev + 5));
      }

      return newTemp;
    });
  };

  // 戳面团检查弹性 - 增强版
  const handlePokeDough = () => {
    if (!isFermenting || pokes >= targetPokes) return;

    // 显示点击效果
    setShowPokeEffect(true);
    setTimeout(() => setShowPokeEffect(false), 300);

    setPokes(prev => {
      const newPokes = prev + 1;
      const progress = fermentTime / targetFermentTime;

      // 根据发酵进度计算得分
      let pokeScoreChange = 0;
      let feedbackText = '';
      let feedbackColor = '#7D5D3B';

      if (progress < 0.3) {
        // 发酵不足
        feedbackText = '面团还很硬，弹性不足，需要继续发酵。';
        pokeScoreChange = 10; // 基础分
        feedbackColor = '#E74C3C';
      } else if (progress < 0.6) {
        // 开始发酵
        feedbackText = '面团开始变软，有些弹性了。';
        pokeScoreChange = 20;
        feedbackColor = '#F39C12';
      } else if (progress < 0.8) {
        // 发酵良好
        feedbackText = '面团很有弹性，发酵得很好！';
        pokeScoreChange = 30;
        feedbackColor = '#2ECC71';
      } else {
        // 发酵完美
        feedbackText = '面团发酵完美，弹性十足！';
        pokeScoreChange = 40;
        feedbackColor = '#27AE60';
      }

      // 更新戳面团得分
      setPokeScore(prev => Math.min(100, prev + pokeScoreChange));

      // 显示视觉反馈而不是alert
      setShowHint(true);
      // 动态设置反馈文本和颜色
      const hintElement = document.getElementById('poke-feedback');
      if (hintElement) {
        hintElement.textContent = `第${newPokes}次检查：${feedbackText}`;
        hintElement.style.color = feedbackColor;
      }

      setTimeout(() => setShowHint(false), 2000);

      // 如果戳面团时机好（发酵进度高），获得额外奖励
      if (progress > 0.7 && Math.random() > 0.5) {
        setPokeScore(prev => Math.min(100, prev + 10));
        // 显示奖励提示
        const bonusElement = document.getElementById('poke-bonus');
        if (bonusElement) {
          bonusElement.textContent = '🎯 戳的时机很好！+10分';
          setTimeout(() => {
            if (bonusElement) bonusElement.textContent = '';
          }, 1500);
        }
      }

      // 完成条件检查
      if (newPokes >= targetPokes && progress >= 0.8) {
        if (fermentTime >= targetFermentTime * 0.8) {
          console.log('🎯 戳面团提前完成条件满足: pokes:', newPokes, 'targetPokes:', targetPokes, 'progress:', progress, 'fermentTime:', fermentTime);

          // 最终得分计算
          const finalScore = Math.round((temperatureScore + pokeScore) / 2);
          console.log('🏆 最终得分:', finalScore, '温度得分:', temperatureScore, '戳面团得分:', pokeScore);

          setTimeout(() => {
            setIsFermenting(false);
            console.log('🎯 FermentInteraction（戳面团提前完成），等待用户手动点击下一步');
          }, 1000);
        }
      }

      return newPokes;
    });
  };

  // 检查面团状态
  const checkDoughStatus = () => {
    if (!isFermenting) return;

    const progress = fermentTime / targetFermentTime;
    const tempStatus = Math.abs(temperature - targetTemperature) <= 3 ?
      t('craft.interactive.fermentInteraction.statusSuitable') :
      t('craft.interactive.fermentInteraction.statusUnsuitable');

    let message = t('craft.interactive.fermentInteraction.progressLabel', { progress: Math.round(progress * 100) }) + '\n';
    message += t('craft.interactive.fermentInteraction.currentTempLabel', {
      temperature: temperature.toFixed(1),
      status: tempStatus
    }) + '\n';
    message += t('craft.interactive.fermentInteraction.doughSizeLabel', {
      growth: Math.round((doughSize - 1) * 100)
    }) + '\n';
    message += t('craft.interactive.fermentInteraction.checkCountSimple', {
      pokes,
      targetPokes
    });
    message += '\n\n' + t('craft.interactive.fermentInteraction.hintText', { targetPokes });

    alert(message);
  };

  // 计算温度适宜度
  const getTemperatureSuitability = () => {
    const diff = Math.abs(temperature - targetTemperature);
    if (diff <= 3) return 'perfect';
    if (diff <= 5) return 'good';
    if (diff <= 8) return 'fair';
    return 'poor';
  };

  const tempSuitability = getTemperatureSuitability();
  const tempColor = {
    perfect: '#27AE60',
    good: '#2ECC71',
    fair: '#F39C12',
    poor: '#E74C3C'
  }[tempSuitability];

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h3 style={{ color: '#5D2E0A', marginBottom: '15px' }}>{t('craft.interactive.fermentInteraction.title')}</h3>
      <p style={{ color: '#7D5D3B', marginBottom: '20px', fontSize: '14px' }}>
        {t('craft.interactive.fermentInteraction.description', { targetTemperature, targetPokes, targetFermentTime })}
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '20px' }}>
        {/* 面团展示 */}
        <div style={{ flex: 1, maxWidth: '150px' }}>
          <motion.div
            whileTap={{ scale: 0.95 }}
            onClick={handlePokeDough}
            animate={{
              scale: doughSize,
              backgroundColor: isFermenting ? '#F5DEB3' : '#FFEBCD'
            }}
            transition={{ duration: 0.5 }}
            style={{
              width: '120px',
              height: '120px',
              background: '#F5DEB3',
              borderRadius: '50%',
              margin: '0 auto 10px',
              cursor: 'pointer',
              border: '3px solid #8B4513',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 20px rgba(139, 69, 19, 0.2)'
            }}
          >
            {/* 气泡动画 - 增强版 */}
            {isFermenting && (
              <>
                {/* 静态气泡 */}
                {Array.from({ length: 8 }).map((_, i) => (
                  <motion.div
                    key={`static-${i}`}
                    animate={{
                      y: [0, -15, 0],
                      opacity: [0.3, 0.7, 0.3],
                      scale: [0.4, 0.7, 0.4]
                    }}
                    transition={{
                      duration: 1.5 + i * 0.4,
                      repeat: Infinity,
                      delay: i * 0.2
                    }}
                    style={{
                      position: 'absolute',
                      width: '12px',
                      height: '12px',
                      background: 'rgba(255, 255, 255, 0.8)',
                      borderRadius: '50%',
                      left: `${Math.random() * 70 + 15}%`,
                      top: `${Math.random() * 70 + 15}%`,
                    }}
                  />
                ))}

                {/* 动态气泡 */}
                {bubbles.map(bubble => (
                  <motion.div
                    key={`dynamic-${bubble.id}`}
                    style={{
                      position: 'absolute',
                      left: `${bubble.x}%`,
                      top: `${bubble.y}%`,
                      width: `${bubble.size}px`,
                      height: `${bubble.size}px`,
                      background: 'rgba(255, 255, 255, 0.9)',
                      borderRadius: '50%',
                      transform: 'translate(-50%, -50%)',
                      filter: 'blur(0.5px)',
                      boxShadow: '0 0 6px rgba(255, 255, 255, 0.5)'
                    }}
                  />
                ))}
              </>
            )}

            {/* 点击效果 */}
            {showPokeEffect && (
              <motion.div
                initial={{ scale: 0, opacity: 1 }}
                animate={{ scale: 2, opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{
                  position: 'absolute',
                  width: '30px',
                  height: '30px',
                  background: 'radial-gradient(circle, rgba(52, 152, 219, 0.7) 0%, transparent 70%)',
                  borderRadius: '50%',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  pointerEvents: 'none'
                }}
              />
            )}

            {/* 戳的痕迹 */}
            {Array.from({ length: Math.min(pokes, 5) }).map((_, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  width: '8px',
                  height: '8px',
                  background: 'rgba(139, 69, 19, 0.3)',
                  borderRadius: '50%',
                  left: `${20 + i * 15}%`,
                  top: `${30 + (i % 3) * 20}%`,
                }}
              />
            ))}

            {!isFermenting && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                style={{
                  fontSize: '40px',
                  color: '#27AE60'
                }}
              >
                ✓
              </motion.div>
            )}
          </motion.div>
          <div style={{ color: '#8B4513', fontWeight: 'bold', fontSize: '14px', marginTop: '5px' }}>
            {t('craft.interactive.fermentInteraction.clickHint')}
          </div>
          <div style={{ color: '#7D5D3B', fontSize: '12px' }}>
            {t('craft.interactive.fermentInteraction.checkCountLabel', { pokes, targetPokes })}
          </div>
        </div>

        {/* 温度控制 */}
        <div style={{ flex: 1, maxWidth: '150px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #F8F9FA, #E9ECEF)',
            padding: '15px',
            borderRadius: '12px',
            border: '2px solid #8B4513',
            marginBottom: '10px'
          }}>
            <div style={{ color: '#5D2E0A', fontWeight: 'bold', marginBottom: '8px' }}>
              {t('craft.interactive.fermentInteraction.temperatureLabel')}
            </div>

            <div style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: tempColor,
              marginBottom: '10px'
            }}>
              {temperature.toFixed(1)}°C
            </div>

            <div style={{
              fontSize: '12px',
              color: '#7D5D3B',
              marginBottom: '15px',
              padding: '4px 8px',
              background: 'rgba(139, 69, 19, 0.1)',
              borderRadius: '6px'
            }}>
              {t('craft.interactive.fermentInteraction.targetLabel', { targetTemperature })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={decreaseTemperature}
                disabled={!isFermenting}
                style={{
                  width: '40px',
                  height: '40px',
                  background: '#3498DB',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  fontSize: '20px',
                  cursor: isFermenting ? 'pointer' : 'not-allowed',
                  opacity: isFermenting ? 1 : 0.6
                }}
              >
                -
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={increaseTemperature}
                disabled={!isFermenting}
                style={{
                  width: '40px',
                  height: '40px',
                  background: '#E74C3C',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  fontSize: '20px',
                  cursor: isFermenting ? 'pointer' : 'not-allowed',
                  opacity: isFermenting ? 1 : 0.6
                }}
              >
                +
              </motion.button>
            </div>
          </div>

          <div style={{ color: '#7D5D3B', fontSize: '12px' }}>
            {t('craft.interactive.fermentInteraction.adjustTempHint')}
          </div>
        </div>
      </div>

      {/* 得分显示 */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: '10px',
        marginBottom: '15px',
        background: 'linear-gradient(135deg, #FFF8E1, #FFE4B5)',
        padding: '12px',
        borderRadius: '10px',
        border: '2px solid #E8C28B'
      }}>
        {/* 温度控制得分 */}
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ color: '#5D2E0A', fontWeight: 'bold', fontSize: '14px', marginBottom: '5px' }}>
            {t('craft.interactive.fermentInteraction.temperatureScoreLabel')}
          </div>
          <div style={{
            fontSize: '22px',
            fontWeight: 'bold',
            color: temperatureScore >= 80 ? '#27AE60' :
                   temperatureScore >= 60 ? '#F39C12' : '#E74C3C',
            marginBottom: '3px'
          }}>
            {temperatureScore}分
          </div>
          <div style={{ color: '#7D5D3B', fontSize: '11px' }}>
            {perfectTemperatureStreak >= 3 ? t('craft.interactive.fermentInteraction.scoreFeedback.streak', { streak: perfectTemperatureStreak }) : t('craft.interactive.fermentInteraction.scoreFeedback.keepTemp')}
          </div>
        </div>

        {/* 戳面团得分 */}
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ color: '#5D2E0A', fontWeight: 'bold', fontSize: '14px', marginBottom: '5px' }}>
            {t('craft.interactive.fermentInteraction.pokeScoreLabel')}
          </div>
          <div style={{
            fontSize: '22px',
            fontWeight: 'bold',
            color: pokeScore >= 80 ? '#27AE60' :
                   pokeScore >= 60 ? '#F39C12' : '#E74C3C',
            marginBottom: '3px'
          }}>
            {pokeScore}分
          </div>
          <div id="poke-bonus" style={{
            color: '#27AE60',
            fontSize: '11px',
            fontWeight: 'bold',
            minHeight: '14px'
          }}></div>
        </div>

        {/* 总评分 */}
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ color: '#5D2E0A', fontWeight: 'bold', fontSize: '14px', marginBottom: '5px' }}>
            {t('craft.interactive.fermentInteraction.overallScoreLabel')}
          </div>
          <div style={{
            fontSize: '22px',
            fontWeight: 'bold',
            color: '#9B59B6'
          }}>
            {Math.round((temperatureScore + pokeScore) / 2)}分
          </div>
          <div style={{ color: '#7D5D3B', fontSize: '11px' }}>
            {Math.round((temperatureScore + pokeScore) / 2) >= 85 ? t('craft.interactive.fermentInteraction.scoreFeedback.excellent') :
             Math.round((temperatureScore + pokeScore) / 2) >= 70 ? t('craft.interactive.fermentInteraction.scoreFeedback.good') : t('craft.interactive.fermentInteraction.scoreFeedback.keepGoing')}
          </div>
        </div>
      </div>

      {/* 动态反馈显示 */}
      <div style={{
        marginBottom: '15px',
        minHeight: '40px',
        display: 'flex',
        flexDirection: 'column',
        gap: '5px'
      }}>
        {/* 戳面团反馈 */}
        <div id="poke-feedback" style={{
          color: '#7D5D3B',
          fontSize: '14px',
          fontWeight: 'bold',
          textAlign: 'center',
          padding: '8px',
          background: 'rgba(52, 152, 219, 0.05)',
          borderRadius: '8px',
          border: '1px dashed #3498DB',
          opacity: showHint ? 1 : 0,
          transition: 'opacity 0.3s',
          minHeight: '36px'
        }}>
          {t('craft.interactive.fermentInteraction.pokeFeedback')}
        </div>

        {/* 温度调节反馈 */}
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            style={{
              color: '#2C3E50',
              fontSize: '12px',
              textAlign: 'center',
              padding: '6px 10px',
              background: 'rgba(241, 196, 15, 0.1)',
              borderRadius: '6px',
              border: '1px solid #F1C40F',
              marginBottom: '5px'
            }}
          >
            {temperature > targetTemperature + 2
              ? t('craft.interactive.fermentInteraction.temperatureFeedback.high')
              : temperature < targetTemperature - 2
              ? t('craft.interactive.fermentInteraction.temperatureFeedback.low')
              : t('craft.interactive.fermentInteraction.temperatureFeedback.good')}
          </motion.div>
        )}
      </div>

      {/* 进度条和状态 */}
      <div style={{ marginBottom: '20px' }}>
        {/* 时间进度 */}
        <div style={{ marginBottom: '15px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
            <div style={{ color: '#8B4513', fontWeight: 'bold', fontSize: '14px' }}>
              {t('craft.interactive.fermentInteraction.fermentTimeLabel')}
            </div>
            <div style={{ color: '#8B4513', fontWeight: 'bold', fontSize: '14px' }}>
              {fermentTime}/{targetFermentTime}秒
            </div>
          </div>
          <div style={{
            width: '100%',
            height: '12px',
            background: '#E8C28B',
            borderRadius: '6px',
            overflow: 'hidden',
            marginBottom: '5px'
          }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(fermentTime / targetFermentTime) * 100}%` }}
              transition={{ duration: 0.3 }}
              style={{
                height: '100%',
                background: 'linear-gradient(to right, #F39C12, #F1C40F)',
                borderRadius: '6px'
              }}
            />
          </div>
        </div>

        {/* 温度状态 */}
        <div style={{
          padding: '10px',
          background: 'rgba(139, 69, 19, 0.05)',
          borderRadius: '8px',
          border: `2px solid ${tempColor}`,
          marginBottom: '15px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ color: '#5D2E0A', fontWeight: 'bold', fontSize: '14px' }}>
              {t('craft.interactive.fermentInteraction.temperatureStatusLabel')}
            </div>
            <div style={{
              color: tempColor,
              fontWeight: 'bold',
              fontSize: '12px',
              padding: '2px 8px',
              background: 'rgba(255,255,255,0.8)',
              borderRadius: '10px'
            }}>
              {tempSuitability === 'perfect' ? t('craft.interactive.fermentInteraction.status.perfect') :
               tempSuitability === 'good' ? t('craft.interactive.fermentInteraction.status.good') :
               tempSuitability === 'fair' ? t('craft.interactive.fermentInteraction.status.fair') : t('craft.interactive.fermentInteraction.status.poor')}
            </div>
          </div>
          <div style={{ color: '#7D5D3B', fontSize: '12px', marginTop: '5px' }}>
            {Math.abs(temperature - targetTemperature) <= 3
              ? t('craft.interactive.fermentInteraction.temperatureSuggestion.good')
              : t('craft.interactive.fermentInteraction.temperatureSuggestion.adjust', { targetTemperature })}
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '15px' }}>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={checkDoughStatus}
          disabled={!isFermenting}
          style={{
            padding: '10px 20px',
            background: 'linear-gradient(to bottom, #3498DB, #2980B9)',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontWeight: 'bold',
            fontSize: '14px',
            cursor: isFermenting ? 'pointer' : 'not-allowed',
            opacity: isFermenting ? 1 : 0.6,
            flex: 1,
            maxWidth: '150px'
          }}
        >
          {t('craft.interactive.fermentInteraction.buttonCheckStatus')}
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            console.log('🎯 手动点击"进行下一步"按钮');
            console.log('🎯 当前发酵状态: isFermenting:', isFermenting, 'fermentTime:', fermentTime, '/', targetFermentTime);
            console.log('🎯 onCompleteRef.current:', onCompleteRef.current);
            console.log('🔍 DEBUG: onCompleteRef.current类型:', typeof onCompleteRef.current);
            if (onCompleteRef.current) {
              console.log('🔍 DEBUG: onCompleteRef.current函数内容:', onCompleteRef.current.toString().slice(0, 200));
            }

            // 跳转到下一步

            if (onCompleteRef.current) {
              setIsFermenting(false);
              try {
                console.log('🎯 正在调用onCompleteRef.current()...');
                onCompleteRef.current();
                console.log('🎯 onCompleteRef.current()调用成功');
              } catch (error: any) {
                console.error('❌ 调用onCompleteRef.current()失败:', error);
              }
            } else {
              console.error('❌ onCompleteRef.current为空，无法手动跳转');
            }
          }}
          disabled={false}
          style={{
            padding: '10px 20px',
            background: isFermenting
              ? 'linear-gradient(to bottom, #BDC3C7, #95A5A6)'
              : 'linear-gradient(to bottom, #27AE60, #2ECC71)',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontWeight: 'bold',
            fontSize: '14px',
            cursor: isFermenting ? 'not-allowed' : 'pointer',
            opacity: isFermenting ? 0.6 : 1,
            flex: 1,
            maxWidth: '150px'
          }}
        >
          {isFermenting ? '等待完成...' : '进行下一步'}
        </motion.button>
      </div>

      {/* 提示信息 */}
      {showHint && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 5 }}
          style={{
            color: '#2C3E50',
            fontSize: '12px',
            padding: '8px',
            background: 'rgba(241, 196, 15, 0.1)',
            borderRadius: '6px',
            marginBottom: '10px',
            border: '1px solid #F1C40F'
          }}
        >
          {temperature > targetTemperature + 2
            ? '温度偏高，酵母活性会降低'
            : temperature < targetTemperature - 2
            ? '温度偏低，发酵速度会减慢'
            : '温度适宜，继续加油！'}
        </motion.div>
      )}

      {/* 完成状态 */}
      {!isFermenting && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            color: '#27AE60',
            fontWeight: 'bold',
            padding: '12px',
            background: 'rgba(39, 174, 96, 0.1)',
            borderRadius: '8px',
            border: '2px solid #27AE60'
          }}
        >
          ✓ 面团发酵完成！体积增大了{Math.round((doughSize - 1) * 100)}%，弹性完美！
        </motion.div>
      )}

      {/* 提示文本 */}
      <div style={{ color: '#7D5D3B', fontSize: '12px', marginTop: '15px', lineHeight: '1.4' }}>
        <div style={{ fontWeight: 'bold', marginBottom: '3px' }}>发酵要点：</div>
        <div>• 保持{targetTemperature}°C左右温度效果最佳</div>
        <div>• 点击面团(图片)戳{pokes}/{targetPokes}次检查弹性变化</div>
        <div>• 面团应膨胀50%左右，按下能缓慢回弹</div>
        <div style={{ fontWeight: 'bold', marginTop: '8px', color: '#8B4513' }}>完成方式：</div>
        <div>• 等待20秒自动完成，或</div>
        <div>• 戳面团{targetPokes}次且发酵进度≥80%提前完成，或</div>
        <div>• 点击"进行下一步"绿色按钮随时手动进入下一步</div>
        <div>• "查看状态"按钮只显示信息，不增加检查次数</div>
      </div>
    </div>
  );
};

// 擀面交互组件 - 增强版（物理模拟 + 动画）
const RollDoughInteraction = ({ onComplete, isLanhua = false, showFold = true }: {
  onComplete: () => void;
  isLanhua?: boolean;
  showFold?: boolean;
}) => {
  const { t } = useTranslation();
  const [horizontalRolls, setHorizontalRolls] = useState(0);
  const [verticalRolls, setVerticalRolls] = useState(0);
  const [doughThickness, setDoughThickness] = useState(1);
  const [doughWidth, setDoughWidth] = useState(1);
  const [doughHeight, setDoughHeight] = useState(1);
  const [isRolling, setIsRolling] = useState(false);
  const [rollingDirection, setRollingDirection] = useState<'horizontal' | 'vertical' | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [doughTexture, setDoughTexture] = useState<'rough' | 'smooth' | 'elastic'>('rough');
  const [particles, setParticles] = useState<Array<{id: number, x: number, y: number, vx: number, vy: number, life: number}>>([]);
  const [showPressureEffect, setShowPressureEffect] = useState(false);
  const [doughBounce, setDoughBounce] = useState(0);
  const [rollStreak, setRollStreak] = useState(0); // 连击次数
  const [lastRollTime, setLastRollTime] = useState<number | null>(null);
  const [doughGlossiness, setDoughGlossiness] = useState(0); // 面团光泽度 0-100
  // 兰花酥专属状态
  const [foldCount, setFoldCount] = useState(0); // 折叠次数
  const [showLayers, setShowLayers] = useState(false); // 显示层次动画
  const [layerExpansion, setLayerExpansion] = useState(0); // 层次展开程度 0-100
  const [isFolding, setIsFolding] = useState(false); // 是否正在折叠
  const [foldCompleted, setFoldCompleted] = useState(false); // 折叠是否完成（3次）

  const onCompleteRef = useRef(onComplete);
  const isMountedRef = useRef(true);
  const particleIdRef = useRef(0);

  // 使用useEffect保持onCompleteRef最新
  useEffect(() => {
    console.log('🔄 RollDoughInteraction更新onCompleteRef');
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    console.log('🏗️ RollDoughInteraction组件挂载');
    return () => {
      console.log('🗑️ RollDoughInteraction组件卸载');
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

  const targetTotalRolls = 10; // 总共需要擀10次

  const handleRoll = (direction: 'horizontal' | 'vertical') => {
    if (isRolling || horizontalRolls + verticalRolls >= targetTotalRolls) return;

    // 连击系统：检查是否在短时间内连续擀面
    const now = Date.now();
    if (lastRollTime && now - lastRollTime < 1000) {
      setRollStreak(prev => Math.min(prev + 1, 5));
    } else {
      setRollStreak(1);
    }
    setLastRollTime(now);

    setRollingDirection(direction);
    setIsRolling(true);
    setShowPressureEffect(true);

    // 面团弹性反馈
    setDoughBounce(0.1);
    setTimeout(() => setDoughBounce(0), 200);

    // 生成面粉粒子效果
    const newParticles = Array.from({ length: 8 + rollStreak * 2 }).map(() => ({
      id: particleIdRef.current++,
      x: 50 + (Math.random() - 0.5) * 30,
      y: 50 + (Math.random() - 0.5) * 30,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8 - 2, // 略微向上
      life: 0.8 + Math.random() * 0.4
    }));
    setParticles(prev => [...prev, ...newParticles]);

    if (direction === 'horizontal') {
      setHorizontalRolls(prev => {
        const newCount = prev + 1;
        // 水平擀面：宽度增加，有轻微随机性模拟手工效果
        setDoughWidth(prev => prev + 0.08 + (Math.random() - 0.5) * 0.02);
        return newCount;
      });
    } else {
      setVerticalRolls(prev => {
        const newCount = prev + 1;
        // 垂直擀面：高度增加
        setDoughHeight(prev => prev + 0.08 + (Math.random() - 0.5) * 0.02);
        return newCount;
      });
    }

    // 压力效果消失
    setTimeout(() => {
      setShowPressureEffect(false);
    }, 150);

    setTimeout(() => {
      setIsRolling(false);
      setRollingDirection(null);
    }, 400);
  };

  // 兰花酥专属：折叠处理函数
  const handleFold = () => {
    if (!isLanhua || !showFold || isFolding || totalRolls < targetTotalRolls) return;

    // 最多折叠3次
    if (foldCount >= 3) return;

    console.log('🔄 兰花酥折叠操作，当前折叠次数:', foldCount + 1);
    setIsFolding(true);

    // 显示层次动画
    setShowLayers(true);
    setTimeout(() => setShowLayers(false), 800);

    // 增加层次展开程度
    const newFoldCount = foldCount + 1;
    setFoldCount(newFoldCount);
    setLayerExpansion(newFoldCount * 15); // 每次折叠增加15%的展开程度

    // 折叠动画粒子效果
    const foldParticles = Array.from({ length: 12 }).map(() => ({
      id: particleIdRef.current++,
      x: 50 + (Math.random() - 0.5) * 40,
      y: 50 + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6 - 3,
      life: 0.9 + Math.random() * 0.3
    }));
    setParticles(prev => [...prev, ...foldParticles]);

    setTimeout(() => {
      setIsFolding(false);
      console.log('✅ 折叠完成，当前折叠次数:', newFoldCount);

      // 如果完成3次折叠，设置完成状态并显示动画
      if (newFoldCount >= 3) {
        console.log('🎯 兰花酥折叠完成，设置完成状态');
        // 等待1秒后显示层次完全展开
        setTimeout(() => {
          setLayerExpansion(100); // 完全展开
          // 设置折叠完成状态，显示"进行下一步"按钮
          setTimeout(() => {
            setFoldCompleted(true);
            console.log('✅ 折叠完成状态已设置，显示"进行下一步"按钮');
          }, 500);
        }, 1000);
      }
    }, 600);
  };

  // 根据总擀面次数计算厚度和纹理
  useEffect(() => {
    const total = horizontalRolls + verticalRolls;
    const progress = total / targetTotalRolls;

    // 厚度逐渐减小
    setDoughThickness(Math.max(0.2, 1 - progress * 0.8));

    // 纹理变化：粗糙 -> 光滑 -> 有弹性
    if (progress > 0.8) {
      setDoughTexture('elastic');
      setDoughGlossiness(80);
    } else if (progress > 0.5) {
      setDoughTexture('smooth');
      setDoughGlossiness(50);
    } else {
      setDoughTexture('rough');
      setDoughGlossiness(10);
    }

    // 检查是否完成
    if (total >= targetTotalRolls) {
      console.log('🎯 擀面完成，显示完成状态');
    }
  }, [horizontalRolls, verticalRolls, targetTotalRolls]);

  const totalRolls = horizontalRolls + verticalRolls;
  const progressPercentage = (totalRolls / targetTotalRolls) * 100;

  // 面团颜色和纹理基于状态
  const getDoughStyle = () => {
    // 兰花酥专属配色
    if (isLanhua) {
      const baseColor = '#FFF8DC'; // 米白面坯
      const oilColor = '#F4D03F'; // 微黄油酥
      const gloss = doughGlossiness / 100;
      const layerCount = Math.max(1, Math.min(16, foldCount * 4)); // 根据折叠次数计算层数，最多16层

      // 兰花酥层次效果 - 更丰富的层次渐变
      let backgroundStyle;

      if (layerCount > 1) {
        // 多层酥皮效果：使用径向渐变模拟层次
        const layers = [];
        for (let i = 0; i < layerCount; i++) {
          const progress = i / (layerCount - 1);
          // 交错颜色：水油皮和油酥交替
          const color = i % 2 === 0 ? baseColor : oilColor;
          // 创建同心圆渐变，模拟层次
          const radius = 30 + progress * 40; // 从30%到70%
          layers.push(`radial-gradient(circle at ${30 + i * 5}% ${30 + i * 3}%,
            ${color} ${radius - 3}%, transparent ${radius}%)`);
        }
        backgroundStyle = layers.join(', ');
      } else {
        // 单层效果
        backgroundStyle = `radial-gradient(circle at 30% 30%, ${baseColor} 20%, ${oilColor} 80%)`;
      }

      // 层次展开动画
      const expansionEffect = layerExpansion > 0 ? {
        transform: `scale(${1 + layerExpansion * 0.02})`,
        filter: `blur(${layerExpansion * 0.08}px) brightness(${1 + layerExpansion * 0.005})`
      } : {};

      // 折叠时的发光效果
      const foldGlow = showLayers ? {
        boxShadow: `inset 0 0 ${40 + layerExpansion}px rgba(244, 208, 63, ${0.4 + foldCount * 0.1})`,
        filter: `${expansionEffect.filter || ''} drop-shadow(0 0 ${5 + foldCount * 2}px rgba(244, 208, 63, 0.5))`
      } : {};

      return {
        background: backgroundStyle,
        boxShadow: `0 6px 20px rgba(139, 69, 19, 0.3),
                   inset 0 0 ${20 + doughGlossiness / 2}px rgba(255, 255, 255, ${0.3 + gloss * 0.3})`,
        filter: `brightness(${1 + gloss * 0.1})`,
        ...expansionEffect,
        ...foldGlow,
        transition: 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)'
      };
    }

    // 普通面团配色
    const baseColor = doughTexture === 'rough' ? '#F5DEB3' :
                     doughTexture === 'smooth' ? '#FFE4B5' : '#FFDAB9';

    const gloss = doughGlossiness / 100;
    const shadowColor = doughTexture === 'elastic' ? 'rgba(139, 69, 19, 0.4)' : 'rgba(139, 69, 19, 0.3)';

    return {
      background: `radial-gradient(circle at 30% 30%, ${baseColor} 20%, ${doughTexture === 'elastic' ? '#FFEBCD' : '#F5DEB3'} 100%)`,
      boxShadow: `0 6px 20px ${shadowColor}, inset 0 0 ${20 + doughGlossiness / 2}px rgba(255, 255, 255, ${0.3 + gloss * 0.3})`,
      filter: `brightness(${1 + gloss * 0.1})`
    };
  };

  // 擀面杖动画效果
  const getRollingPinStyle = (direction: 'horizontal' | 'vertical') => {
    const isActive = isRolling && rollingDirection === direction;
    const streakBonus = rollStreak > 3 ? { filter: `drop-shadow(0 0 8px ${rollStreak > 4 ? '#FFD700' : '#F39C12'})` } : {};

    if (direction === 'horizontal') {
      return {
        x: isActive ? [-50, 50, -50] : 0,
        rotate: isActive ? [-10, 10, -10] : 0,
        scale: isActive ? [1, 1.05, 1] : 1,
        ...streakBonus
      };
    } else {
      return {
        y: isActive ? [-50, 50, -50] : 0,
        rotate: isActive ? [80, 100, 80] : 90,
        scale: isActive ? [1, 1.05, 1] : 1,
        ...streakBonus
      };
    }
  };

  // 判断是否显示"进行下一步"按钮（现在按钮常显，通过disabled属性控制）
  const isButtonDisabled = isTransitioning || (isLanhua && showFold && !foldCompleted);

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h3 style={{ color: '#5D2E0A', marginBottom: '15px' }}>
        {isLanhua ? t('craft.rollDough.titleLanhua') : t('craft.rollDough.titleNormal')}
      </h3>
      <p style={{ color: '#7D5D3B', marginBottom: '20px', fontSize: '14px' }}>
        {isLanhua
          ? t('craft.rollDough.descriptionLanhua', { targetTotalRolls })
          : t('craft.rollDough.descriptionNormal', { targetTotalRolls })}
      </p>

      <div style={{ position: 'relative', height: '250px', marginBottom: '25px' }}>
        {/* 面团 - 增强版 */}
        <motion.div
          animate={{
            scaleX: doughWidth * (1 + doughBounce * Math.sin(Date.now() / 100)),
            scaleY: doughHeight * (1 - doughBounce * 0.5 * Math.sin(Date.now() / 100)),
            rotate: isRolling ? [0, 0.5, -0.5, 0] : 0,
            y: doughBounce * 10 * Math.sin(Date.now() / 50)
          }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: doughTexture === 'elastic' ? 10 : 20
          }}
          style={{
            width: '140px',
            height: '140px',
            borderRadius: `${20 + doughThickness * 10}%`,
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            border: `3px solid ${doughTexture === 'elastic' ? '#A0522D' : '#8B4513'}`,
            ...getDoughStyle(),
            zIndex: 1
          }}
        >
          {/* 面团纹理 */}
          <div style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            background: isLanhua && foldCount > 0
              ? // 兰花酥层次纹理：多层酥皮效果
                `repeating-radial-gradient(circle at 50% 50%,
                  transparent 0px,
                  ${foldCount >= 3 ? 'rgba(244, 208, 63, 0.15)' : 'rgba(244, 208, 63, 0.08)'} ${2 + foldCount}px,
                  transparent ${4 + foldCount * 2}px,
                  ${foldCount >= 3 ? 'rgba(255, 253, 220, 0.2)' : 'rgba(255, 253, 220, 0.1)'} ${6 + foldCount * 2}px,
                  transparent ${10 + foldCount * 2}px)`
              : doughTexture === 'rough'
              ? `repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(139, 69, 19, 0.05) 5px, rgba(139, 69, 19, 0.05) 10px)`
              : doughTexture === 'smooth'
              ? `radial-gradient(circle at 40% 40%, transparent 30%, rgba(255, 255, 255, 0.2) 70%)`
              : `linear-gradient(135deg, transparent 30%, rgba(255, 255, 255, 0.3) 100%)`,
            borderRadius: 'inherit',
            pointerEvents: 'none',
            opacity: isLanhua && showLayers ? 0.9 : 1,
            transition: 'all 0.5s ease'
          }} />

          {/* 兰花酥层次展开动画 */}
          {isLanhua && layerExpansion > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{
                opacity: [0.3, 0.6, 0.3],
                scale: [1, 1 + layerExpansion * 0.02, 1]
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{
                position: 'absolute',
                width: '120%',
                height: '120%',
                left: '-10%',
                top: '-10%',
                background: `radial-gradient(circle,
                  transparent ${30 + layerExpansion * 0.3}%,
                  rgba(244, 208, 63, ${0.1 + layerExpansion * 0.002}) ${50 + layerExpansion * 0.2}%,
                  rgba(255, 253, 220, ${0.05 + layerExpansion * 0.001}) ${70 + layerExpansion * 0.1}%,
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
                width: '8px',
                height: '8px',
                background: 'radial-gradient(circle, #FFFFFF 30%, #F5F5F5 70%)',
                borderRadius: '50%',
                transform: 'translate(-50%, -50%)',
                filter: 'blur(1px)',
                boxShadow: '0 0 6px #FFFFFF'
              }}
            />
          ))}
        </div>

        {/* 压力效果 */}
        {showPressureEffect && (
          <motion.div
            initial={{ scale: 0, opacity: 0.8 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: '40px',
              height: '40px',
              background: 'radial-gradient(circle, rgba(255, 255, 255, 0.6) 0%, transparent 70%)',
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
              zIndex: 5
            }}
          />
        )}

        {/* 擀面杖 - 水平 */}
        <motion.div
          whileTap={{ scale: 0.9 }}
          onClick={() => handleRoll('horizontal')}
          animate={getRollingPinStyle('horizontal')}
          transition={{ duration: 0.4, type: 'spring' }}
          style={{
            width: '180px',
            height: '24px',
            background: rollStreak > 4
              ? 'linear-gradient(to right, #FFD700, #FFA500)'
              : rollStreak > 3
              ? 'linear-gradient(to right, #F39C12, #E67E22)'
              : 'linear-gradient(to right, #A0522D, #8B4513)',
            borderRadius: '12px',
            position: 'absolute',
            left: '50%',
            top: '35%',
            transform: 'translate(-50%, -50%)',
            cursor: 'pointer',
            border: `3px solid ${rollStreak > 4 ? '#B8860B' : '#5D2E0A'}`,
            zIndex: 2,
            boxShadow: rollStreak > 3 ? '0 0 15px rgba(243, 156, 18, 0.7)' : '0 4px 10px rgba(0,0,0,0.3)'
          }}
        >
          <div style={{
            width: '100%',
            height: '100%',
            background: 'repeating-linear-gradient(90deg, transparent, transparent 6px, rgba(255,255,255,0.3) 6px, rgba(255,255,255,0.3) 12px)',
            borderRadius: '12px'
          }} />

          {/* 连击特效 */}
          {rollStreak > 3 && (
            <motion.div
              animate={{
                rotate: [0, 360],
                scale: [1, 1.2, 1]
              }}
              transition={{ duration: 1, repeat: Infinity }}
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                background: `radial-gradient(circle, transparent 30%, ${rollStreak > 4 ? 'rgba(255, 215, 0, 0.3)' : 'rgba(243, 156, 18, 0.2)'} 70%)`,
                borderRadius: '12px',
                pointerEvents: 'none'
              }}
            />
          )}
        </motion.div>

        {/* 擀面杖 - 垂直 */}
        <motion.div
          whileTap={{ scale: 0.9 }}
          onClick={() => handleRoll('vertical')}
          animate={getRollingPinStyle('vertical')}
          transition={{ duration: 0.4, type: 'spring' }}
          style={{
            width: '180px',
            height: '24px',
            background: rollStreak > 4
              ? 'linear-gradient(to right, #FFD700, #FFA500)'
              : rollStreak > 3
              ? 'linear-gradient(to right, #F39C12, #E67E22)'
              : 'linear-gradient(to right, #A0522D, #8B4513)',
            borderRadius: '12px',
            position: 'absolute',
            left: '50%',
            top: '65%',
            transform: 'translate(-50%, -50%) rotate(90deg)',
            cursor: 'pointer',
            border: `3px solid ${rollStreak > 4 ? '#B8860B' : '#5D2E0A'}`,
            zIndex: 2,
            boxShadow: rollStreak > 3 ? '0 0 15px rgba(243, 156, 18, 0.7)' : '0 4px 10px rgba(0,0,0,0.3)'
          }}
        >
          <div style={{
            width: '100%',
            height: '100%',
            background: 'repeating-linear-gradient(90deg, transparent, transparent 6px, rgba(255,255,255,0.3) 6px, rgba(255,255,255,0.3) 12px)',
            borderRadius: '12px'
          }} />

          {/* 连击特效 */}
          {rollStreak > 3 && (
            <motion.div
              animate={{
                rotate: [0, 360],
                scale: [1, 1.2, 1]
              }}
              transition={{ duration: 1, repeat: Infinity }}
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                background: `radial-gradient(circle, transparent 30%, ${rollStreak > 4 ? 'rgba(255, 215, 0, 0.3)' : 'rgba(243, 156, 18, 0.2)'} 70%)`,
                borderRadius: '12px',
                pointerEvents: 'none'
              }}
            />
          )}
        </motion.div>

        {/* 连击提示 */}
        {rollStreak > 2 && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            style={{
              position: 'absolute',
              top: '10%',
              left: '50%',
              transform: 'translateX(-50%)',
              color: rollStreak > 4 ? '#FFD700' : rollStreak > 3 ? '#F39C12' : '#27AE60',
              fontWeight: 'bold',
              fontSize: '14px',
              background: 'rgba(0,0,0,0.7)',
              padding: '4px 12px',
              borderRadius: '20px',
              zIndex: 10,
              whiteSpace: 'nowrap'
            }}
          >
            {rollStreak > 4 ? t('craft.rollDough.streakSuper') : rollStreak > 3 ? t('craft.rollDough.streakStrong') : t('craft.rollDough.streakBasic')} x{rollStreak}
          </motion.div>
        )}
      </div>

      {/* 进度和状态面板 */}
      <div style={{ marginBottom: '25px' }}>
        {/* 主进度条 */}
        <div style={{
          width: '100%',
          height: '20px',
          background: '#E8C28B',
          borderRadius: '10px',
          overflow: 'hidden',
          marginBottom: '12px',
          border: '2px solid #8B4513'
        }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ type: 'spring', stiffness: 100 }}
            style={{
              height: '100%',
              background: `linear-gradient(to right,
                ${progressPercentage > 80 ? '#27AE60' : progressPercentage > 50 ? '#3498DB' : '#9B59B6'},
                ${progressPercentage > 80 ? '#2ECC71' : progressPercentage > 50 ? '#5DADE2' : '#8E44AD'})`,
              borderRadius: '10px',
              boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.3)'
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <div style={{ color: '#8B4513', fontWeight: 'bold', fontSize: '16px' }}>
            {t('craft.rollDough.progress', { totalRolls, targetTotalRolls })}
          </div>
          <div style={{
            color: rollStreak > 3 ? '#F39C12' : '#7D5D3B',
            fontWeight: rollStreak > 3 ? 'bold' : 'normal',
            fontSize: '14px'
          }}>
            {rollStreak > 2 ? t('craft.rollDough.streakActive', { streak: rollStreak }) : t('craft.rollDough.streakNormal')}
          </div>
        </div>

        {/* 状态指示器 */}
        <div style={{
          display: 'flex',
          gap: '15px',
          background: 'linear-gradient(135deg, #FFF8E1, #FFE4B5)',
          padding: '12px',
          borderRadius: '10px',
          border: '2px solid #E8C28B',
          marginBottom: '10px'
        }}>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ color: '#5D2E0A', fontSize: '12px', marginBottom: '4px' }}>{t('craft.rollDough.doughSize')}</div>
            <div style={{ color: '#8B4513', fontWeight: 'bold', fontSize: '14px' }}>
              宽{(doughWidth * 100).toFixed(0)}% × 高{(doughHeight * 100).toFixed(0)}%
            </div>
          </div>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ color: '#5D2E0A', fontSize: '12px', marginBottom: '4px' }}>{t('craft.rollDough.doughThickness')}</div>
            <div style={{ color: '#8B4513', fontWeight: 'bold', fontSize: '14px' }}>
              {(doughThickness * 100).toFixed(0)}%
            </div>
          </div>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ color: '#5D2E0A', fontSize: '12px', marginBottom: '4px' }}>{t('craft.rollDough.doughStatus')}</div>
            <div style={{
              color: doughTexture === 'elastic' ? '#27AE60' :
                     doughTexture === 'smooth' ? '#3498DB' : '#8B4513',
              fontWeight: 'bold',
              fontSize: '14px'
            }}>
              {doughTexture === 'rough' ? t('craft.rollDough.textureRough') : doughTexture === 'smooth' ? t('craft.rollDough.textureSmooth') : t('craft.rollDough.textureElastic')}
            </div>
          </div>
        </div>
      </div>

      {/* 操作提示 */}
      <div style={{
        color: '#7D5D3B',
        fontSize: '13px',
        lineHeight: '1.5',
        background: 'rgba(139, 69, 19, 0.05)',
        padding: '12px',
        borderRadius: '10px',
        border: '1px dashed #8B4513',
        marginBottom: '20px'
      }}>
        <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#5D2E0A' }}>{t('craft.rollDough.tipsTitle')}</div>
        <div dangerouslySetInnerHTML={{ __html: t('craft.rollDough.tip1') }} />
        <div dangerouslySetInnerHTML={{ __html: t('craft.rollDough.tip2') }} />
        <div dangerouslySetInnerHTML={{ __html: t('craft.rollDough.tip3') }} />
        <div dangerouslySetInnerHTML={{ __html: t('craft.rollDough.tip4') }} />
      </div>

      {/* 完成状态 */}
      {totalRolls >= targetTotalRolls && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          style={{
            color: '#FFD700',
            fontWeight: 'bold',
            padding: '20px',
            background: 'linear-gradient(135deg, rgba(39, 174, 96, 0.15), rgba(255, 215, 0, 0.15), rgba(255, 105, 180, 0.1))',
            borderRadius: '16px',
            marginTop: '20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '20px',
            border: '3px solid #FFD700',
            boxShadow: '0 8px 25px rgba(39, 174, 96, 0.4), inset 0 0 20px rgba(255, 255, 255, 0.5)',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
          }}
        >
          {/* 庆祝动画 */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{
              scale: [1, 1.3, 1],
              rotate: [0, 360],
              y: [0, -15, 0]
            }}
            transition={{
              delay: 0.2,
              type: 'spring',
              duration: 2,
              repeat: Infinity,
              repeatDelay: 1
            }}
            style={{
              fontSize: '60px',
              marginBottom: '10px',
              filter: 'drop-shadow(0 0 10px rgba(255, 215, 0, 0.8))'
            }}
          >
            🎉
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{
              fontSize: '18px',
              textAlign: 'center',
              color: '#2C3E50',
              fontWeight: 'bold',
              background: 'rgba(255, 255, 255, 0.9)',
              padding: '15px 25px',
              borderRadius: '12px',
              border: '2px solid #FFD700',
              boxShadow: '0 6px 12px rgba(0, 0, 0, 0.15)',
              maxWidth: '90%'
            }}
          >
            <span style={{ color: '#27AE60', fontSize: '24px', marginRight: '10px' }}>✓</span>
            {doughTexture === 'elastic' ? t('craft.rollDough.completionMessagePerfect', { thickness: (doughThickness * 100).toFixed(0) }) : t('craft.rollDough.completionMessageGood', { thickness: (doughThickness * 100).toFixed(0) })}
          </motion.div>

          {/* 兰花酥折叠按钮区域 */}
          {isLanhua && showFold && foldCount < 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px', width: '100%' }}>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  color: '#9B59B6',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  textAlign: 'center',
                  background: 'rgba(155, 89, 182, 0.1)',
                  padding: '12px 20px',
                  borderRadius: '12px',
                  border: '2px solid #9B59B6'
                }}
              >
                {t('craft.rollDough.foldPrompt', { foldCount })}
              </motion.div>

              <motion.button
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.05 }}
                onClick={handleFold}
                disabled={isFolding || totalRolls < targetTotalRolls}
                style={{
                  padding: '15px 40px',
                  background: isFolding
                    ? 'linear-gradient(to bottom, #95A5A6, #7F8C8D)'
                    : 'linear-gradient(to bottom, #9B59B6, #8E44AD, #9B59B6)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '15px',
                  fontWeight: 'bold',
                  fontSize: '18px',
                  cursor: isFolding ? 'not-allowed' : 'pointer',
                  borderBottom: '4px solid #6C3483',
                  textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
                  transition: 'all 0.2s',
                  opacity: isFolding ? 0.7 : 1
                }}
              >
                {isFolding ? t('craft.rollDough.foldingInProgress') : t('craft.rollDough.foldButton', { foldCount })}
              </motion.button>

              <div style={{ color: '#7D5D3B', fontSize: '14px', textAlign: 'center' }}>
                {t('craft.rollDough.foldHint')}
              </div>
            </div>
          )}

          {/* 折叠完成提示 */}
          {isLanhua && showFold && foldCount >= 3 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{
                color: '#27AE60',
                fontWeight: 'bold',
                fontSize: '16px',
                textAlign: 'center',
                background: 'rgba(39, 174, 96, 0.1)',
                padding: '15px 25px',
                borderRadius: '12px',
                border: '2px solid #27AE60',
                marginBottom: '10px'
              }}
            >
              {t('craft.rollDough.foldComplete')}
            </motion.div>
          )}

          <motion.button
              whileTap={{ scale: 0.95 }}
              animate={{
                scale: isButtonDisabled ? 1 : [1, 1.1, 1],
                boxShadow: isButtonDisabled
                  ? '0 4px 0 #7F8C8D, 0 6px 15px rgba(149, 165, 166, 0.3)'
                  : [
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
              onClick={() => {
                console.log('🎯 擀面步骤"进行下一步"按钮被点击');

                if (isButtonDisabled) {
                  console.log('⏳ 按钮被禁用，无法点击', { isTransitioning, isLanhua, showFold, foldCompleted });
                  return;
                }

                if (!onCompleteRef.current) {
                  console.error('❌ onCompleteRef.current为空');
                  return;
                }

                if (typeof onCompleteRef.current !== 'function') {
                  console.error('❌ onCompleteRef.current不是函数');
                  return;
                }

                console.log('✅ 调用onComplete回调...');
                setIsTransitioning(true);

                setTimeout(() => {
                  try {
                    onCompleteRef.current();
                    console.log('✅ onComplete回调调用成功');
                  } catch (error) {
                    console.error('❌ 调用onComplete失败:', error);
                    setIsTransitioning(false);
                  }
                }, 100);
              }}
              style={{
                padding: '15px 40px',
                background: isButtonDisabled
                  ? 'linear-gradient(to bottom, #95A5A6, #7F8C8D)'
                  : 'linear-gradient(to bottom, #00C853, #00E676, #00C853)',
                color: 'white',
                border: 'none',
                borderRadius: '15px',
                fontWeight: 'bold',
                fontSize: '18px',
                cursor: isButtonDisabled ? 'not-allowed' : 'pointer',
                borderBottom: '4px solid #009624',
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
                transition: 'all 0.2s',
                opacity: isButtonDisabled ? 0.7 : 1
              }}
              whileHover={isButtonDisabled ? {} : { scale: 1.05 }}
              disabled={isButtonDisabled}
            >
              {isTransitioning ? t('craft.rollDough.transitioning') : (isLanhua && showFold && !foldCompleted) ? t('craft.rollDough.waitingForFold') : t('craft.rollDough.nextStep')}
            </motion.button>
        </motion.div>
      )}
    </div>
  );
};

// 切割交互组件
const CutDoughInteraction = ({ onComplete, pattern = 'cross', targetCuts, challengeMode = false }: {
  onComplete: () => void;
  pattern?: 'cross' | 'star' | 'flower' | 'free' | 'triangle' | 'hexagon' | 'spiral' | 'diamond' | 'lanhua';
  targetCuts?: number;
  challengeMode?: boolean;
}) => {
  const { t } = useTranslation();
  const [cutLines, setCutLines] = useState<Array<{ x1: number; y1: number; x2: number; y2: number; accuracy: number }>>([]);
  const [selectedStartPoint, setSelectedStartPoint] = useState<{x: number, y: number} | null>(null);
  const [mousePosition, setMousePosition] = useState<{x: number, y: number} | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  // 挑战模式状态
  const [timeLeft, setTimeLeft] = useState<number>(challengeMode ? 60 : 0); // 60秒倒计时
  const [lives, setLives] = useState<number>(challengeMode ? 3 : 0); // 3条生命
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0); // 连续准确切割
  // 图案选择（仅在挑战模式下可更改）
  const [selectedPattern, setSelectedPattern] = useState<typeof pattern>(pattern);

  // 兰花酥专属引导动画状态
  const [showGuide, setShowGuide] = useState<boolean>(pattern === 'lanhua');
  const [guideStep, setGuideStep] = useState<number>(0); // 0: 横切, 1: 竖切, 2: 对角切
  const [cutMarks, setCutMarks] = useState<Array<{x1: number, y1: number, x2: number, y2: number, type: 'horizontal' | 'vertical' | 'diagonal'}>>([]);
  const [showFlowerBloom, setShowFlowerBloom] = useState<boolean>(false);
  const [highlightCorrectPath, setHighlightCorrectPath] = useState<boolean>(false);
  const [guideAnimationPlaying, setGuideAnimationPlaying] = useState<boolean>(false);

  // 所有可用的图案模式
  const allPatterns = [
    { id: 'cross' },
    { id: 'star' },
    { id: 'flower' },
    { id: 'triangle' },
    { id: 'hexagon' },
    { id: 'diamond' },
    { id: 'spiral' },
    { id: 'lanhua' },
    { id: 'free' }
  ] as const;

  // 兰花酥引导线数据：三刀六瓣
  const lanhuaGuideLines = [
    {
      id: 0,
      type: 'horizontal' as const,
      label: t('craft.cutDough.lanhuaGuideHorizontal'),
      description: t('craft.cutDough.lanhuaGuideHorizontalDesc'),
      x1: 20, y1: 50, x2: 80, y2: 50,
      arrow: 'horizontal' as const,
      color: '#FF0000'
    },
    {
      id: 1,
      type: 'vertical' as const,
      label: t('craft.cutDough.lanhuaGuideVertical'),
      description: t('craft.cutDough.lanhuaGuideVerticalDesc'),
      x1: 50, y1: 20, x2: 50, y2: 80,
      arrow: 'vertical' as const,
      color: '#FF0000'
    },
    {
      id: 2,
      type: 'diagonal' as const,
      label: t('craft.cutDough.lanhuaGuideDiagonal'),
      description: t('craft.cutDough.lanhuaGuideDiagonalDesc'),
      x1: 20, y1: 20, x2: 80, y2: 80,
      arrow: 'diagonal' as const,
      color: '#FF0000'
    }
  ];

  const onCompleteRef = useRef(onComplete);
  const isMountedRef = useRef(true);
  const canvasRef = useRef<HTMLDivElement>(null);

  // 保持onCompleteRef最新 - 同步更新
  onCompleteRef.current = onComplete;

  useEffect(() => {
    return () => {
      console.log('🗑️ CutDoughInteraction组件卸载');
      isMountedRef.current = false;
    };
  }, []);

  // 挑战模式计时器
  useEffect(() => {
    if (!challengeMode || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [challengeMode, timeLeft]);

  // 挑战模式游戏结束检查
  useEffect(() => {
    if (!challengeMode) return;

    if (timeLeft <= 0 || lives <= 0) {
      // 游戏结束，显示结果
      console.log('🎮 挑战模式结束:', { timeLeft, lives, score });
      setIsCompleted(true);
    }
  }, [challengeMode, timeLeft, lives]);

  // 兰花酥引导动画
  useEffect(() => {
    if (pattern !== 'lanhua' || !showGuide || guideAnimationPlaying) return;

    const playGuideAnimation = async () => {
      setGuideAnimationPlaying(true);

      // 依次播放三条引导线动画
      for (let i = 0; i < lanhuaGuideLines.length; i++) {
        setGuideStep(i);

        // 高亮当前引导线
        await new Promise(resolve => setTimeout(resolve, 1500));

        // 短暂暂停
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // 播放完成后，等待2秒然后自动隐藏引导
      await new Promise(resolve => setTimeout(resolve, 2000));

      if (isMountedRef.current) {
        setShowGuide(false);
        setGuideAnimationPlaying(false);
      }
    };

    playGuideAnimation();
  }, [pattern, showGuide]);

  // 计算目标切割次数：优先使用传入的targetCuts，否则根据pattern使用默认值
  const currentPattern = challengeMode ? selectedPattern : pattern;
  const actualTargetCuts = targetCuts !== undefined ? targetCuts :
                          (currentPattern === 'cross' ? 2 :
                           currentPattern === 'star' ? 5 :
                           currentPattern === 'triangle' ? 3 :
                           currentPattern === 'hexagon' ? 6 :
                           currentPattern === 'diamond' ? 4 :
                           currentPattern === 'spiral' ? 5 :
                           currentPattern === 'lanhua' ? 3 : // 兰花酥"三刀六瓣"需要3刀
                           currentPattern === 'free' ? 3 : 8);

  // 每种切割模式的正确切割路径（使用与可点击点相同的坐标）
  const getCorrectLines = () => {
    const centerX = 50, centerY = 50;
    const edgeRadius = 40; // 与可点击点相同的半径
    const currentPattern = challengeMode ? selectedPattern : pattern;

    switch (currentPattern) {
      case 'cross':
        // 十字：垂直线（上到下），水平线（左到右）
        return [
          { x1: centerX, y1: centerY - edgeRadius, x2: centerX, y2: centerY + edgeRadius, accuracy: 100 }, // 垂直线
          { x1: centerX - edgeRadius, y1: centerY, x2: centerX + edgeRadius, y2: centerY, accuracy: 100 }, // 水平线
        ];
      case 'star':
        // 星形：计算8个方向点的坐标
        const getStarPoint = (index: number) => {
          const angle = (index * Math.PI) / 4;
          return {
            x: centerX + Math.cos(angle) * edgeRadius,
            y: centerY + Math.sin(angle) * edgeRadius
          };
        };

        const top = getStarPoint(2);      // 90度
        const bottom = getStarPoint(6);   // 270度
        const left = getStarPoint(4);     // 180度
        const right = getStarPoint(0);    // 0度
        const topLeft = getStarPoint(3);  // 135度
        const bottomRight = getStarPoint(7); // 315度
        const topRight = getStarPoint(1); // 45度
        const bottomLeft = getStarPoint(5); // 225度

        return [
          { x1: top.x, y1: top.y, x2: bottom.x, y2: bottom.y, accuracy: 100 }, // 垂直（上到下）
          { x1: left.x, y1: left.y, x2: right.x, y2: right.y, accuracy: 100 }, // 水平（左到右）
          { x1: topLeft.x, y1: topLeft.y, x2: bottomRight.x, y2: bottomRight.y, accuracy: 100 }, // 左上到右下
          { x1: topRight.x, y1: topRight.y, x2: bottomLeft.x, y2: bottomLeft.y, accuracy: 100 }, // 右上到左下
          { x1: centerX, y1: centerY, x2: centerX, y2: centerY, accuracy: 100 }, // 中心点
        ];
      case 'flower':
        // 花瓣形状 - 从中心向外辐射到8个方向点
        const lines = [];
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI) / 4;
          const x1 = centerX;
          const y1 = centerY;
          const x2 = centerX + Math.cos(angle) * edgeRadius;
          const y2 = centerY + Math.sin(angle) * edgeRadius;
          lines.push({ x1, y1, x2, y2, accuracy: 100 });
        }
        return lines;
      case 'free':
        // 自由模式：没有预设的正确线
        return [];
      case 'triangle':
        // 三角形：等边三角形的3个顶点连线
        const triangleRadius = edgeRadius * 0.8;
        const triPoints = Array.from({ length: 3 }, (_, i) => {
          const angle = (i * 2 * Math.PI) / 3 - Math.PI / 2; // 从上方开始
          return {
            x: centerX + Math.cos(angle) * triangleRadius,
            y: centerY + Math.sin(angle) * triangleRadius
          };
        });
        return [
          { x1: triPoints[0].x, y1: triPoints[0].y, x2: triPoints[1].x, y2: triPoints[1].y, accuracy: 100 },
          { x1: triPoints[1].x, y1: triPoints[1].y, x2: triPoints[2].x, y2: triPoints[2].y, accuracy: 100 },
          { x1: triPoints[2].x, y1: triPoints[2].y, x2: triPoints[0].x, y2: triPoints[0].y, accuracy: 100 }
        ];
      case 'hexagon':
        // 六边形：6个顶点依次连线
        const hexRadius = edgeRadius * 0.9;
        const hexPoints = Array.from({ length: 6 }, (_, i) => {
          const angle = (i * 2 * Math.PI) / 6 - Math.PI / 6; // 旋转30度使其有一个平边在上方
          return {
            x: centerX + Math.cos(angle) * hexRadius,
            y: centerY + Math.sin(angle) * hexRadius
          };
        });
        return Array.from({ length: 6 }, (_, i) => ({
          x1: hexPoints[i].x,
          y1: hexPoints[i].y,
          x2: hexPoints[(i + 1) % 6].x,
          y2: hexPoints[(i + 1) % 6].y,
          accuracy: 100
        }));
      case 'diamond':
        // 菱形：4条边
        return [
          { x1: centerX, y1: centerY - edgeRadius, x2: centerX + edgeRadius, y2: centerY, accuracy: 100 }, // 上到右
          { x1: centerX + edgeRadius, y1: centerY, x2: centerX, y2: centerY + edgeRadius, accuracy: 100 }, // 右到下
          { x1: centerX, y1: centerY + edgeRadius, x2: centerX - edgeRadius, y2: centerY, accuracy: 100 }, // 下到左
          { x1: centerX - edgeRadius, y1: centerY, x2: centerX, y2: centerY - edgeRadius, accuracy: 100 }  // 左到上
        ];
      case 'spiral':
        // 螺旋形：从外向内旋转的线段
        const spiralLines = [];
        const spiralSegments = 5;
        const spiralStartRadius = edgeRadius;
        for (let i = 0; i < spiralSegments; i++) {
          const angle1 = (i * 1.5 * Math.PI) / spiralSegments;
          const angle2 = ((i + 1) * 1.5 * Math.PI) / spiralSegments;
          const radius1 = spiralStartRadius * (1 - i / spiralSegments);
          const radius2 = spiralStartRadius * (1 - (i + 1) / spiralSegments);
          spiralLines.push({
            x1: centerX + Math.cos(angle1) * radius1,
            y1: centerY + Math.sin(angle1) * radius1,
            x2: centerX + Math.cos(angle2) * radius2,
            y2: centerY + Math.sin(angle2) * radius2,
            accuracy: 100
          });
        }
        return spiralLines;
      case 'lanhua':
        // 兰花酥"三刀六瓣"技法：垂直线、水平线、对角线
        return [
          { x1: centerX, y1: centerY - edgeRadius, x2: centerX, y2: centerY + edgeRadius, accuracy: 100 }, // 垂直线
          { x1: centerX - edgeRadius, y1: centerY, x2: centerX + edgeRadius, y2: centerY, accuracy: 100 }, // 水平线
          { x1: centerX - edgeRadius, y1: centerY - edgeRadius, x2: centerX + edgeRadius, y2: centerY + edgeRadius, accuracy: 100 } // 对角线（左上到右下）
        ];
      default:
        return [];
    }
  };

  const correctLines = getCorrectLines();

  // 计算切割线的准确性
  const calculateAccuracy = (line: { x1: number; y1: number; x2: number; y2: number }) => {
    const currentPattern = challengeMode ? selectedPattern : pattern;
    // 自由模式：没有正确线，返回100%准确度
    if (currentPattern === 'free') {
      return 100;
    }

    if (cutLines.length >= correctLines.length) return 0;

    const correctLine = correctLines[cutLines.length];
    if (!correctLine) return 0;

    // 计算起点和终点的距离误差
    const startDist = Math.sqrt(
      Math.pow(line.x1 - correctLine.x1, 2) + Math.pow(line.y1 - correctLine.y1, 2)
    );
    const endDist = Math.sqrt(
      Math.pow(line.x2 - correctLine.x2, 2) + Math.pow(line.y2 - correctLine.y2, 2)
    );

    // 计算角度误差
    const lineAngle = Math.atan2(line.y2 - line.y1, line.x2 - line.x1);
    const correctAngle = Math.atan2(correctLine.y2 - correctLine.y1, correctLine.x2 - correctLine.x1);
    const angleDiff = Math.abs(lineAngle - correctAngle) * 180 / Math.PI;
    const angleError = Math.min(angleDiff, 180 - angleDiff); // 处理角度周期性

    // 综合误差 (起点误差 + 终点误差 + 角度误差 * 权重)
    const totalError = startDist + endDist + angleError * 0.5;

    // 转换为准确度 (0-100)
    const maxError = 50; // 最大允许误差
    const accuracy = Math.max(0, 100 - (totalError / maxError) * 100);

    return Math.round(accuracy);
  };

  // 获取当前模式的可点击点（所有点投影到圆形边缘，中心点除外）
  const getClickablePoints = () => {
    const centerX = 50, centerY = 50;
    const edgeRadius = 40; // 边缘点半径（比花酥半径小一点，留出边距）
    const currentPattern = challengeMode ? selectedPattern : pattern;
    const directions = t('craft.cutDough.directions', { returnObjects: true }) as string[];

    switch (currentPattern) {
      case 'cross':
        // 十字：4个方向点 + 中心点（可选）
        return [
          { id: 'top', x: centerX, y: centerY - edgeRadius, label: t('craft.cutDough.directionUp') },
          { id: 'bottom', x: centerX, y: centerY + edgeRadius, label: t('craft.cutDough.directionDown') },
          { id: 'left', x: centerX - edgeRadius, y: centerY, label: t('craft.cutDough.directionLeft') },
          { id: 'right', x: centerX + edgeRadius, y: centerY, label: t('craft.cutDough.directionRight') },
          { id: 'center', x: centerX, y: centerY, label: t('craft.cutDough.directionCenter') }
        ];
      case 'star':
        // 星形：8个方向点 + 中心点
        const starPoints = [{ id: 'center', x: centerX, y: centerY, label: t('craft.cutDough.directionCenter') }];
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI) / 4;
          const x = centerX + Math.cos(angle) * edgeRadius;
          const y = centerY + Math.sin(angle) * edgeRadius;
          starPoints.push({
            id: `point${i}`,
            x,
            y,
            label: directions[i]
          });
        }
        return starPoints;
      case 'flower':
        // 花瓣：中心点 + 8个花瓣点
        const flowerPoints = [{ id: 'center', x: centerX, y: centerY, label: t('craft.cutDough.directionCenter') }];
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI) / 4;
          const x = centerX + Math.cos(angle) * edgeRadius;
          const y = centerY + Math.sin(angle) * edgeRadius;
          flowerPoints.push({
            id: `petal${i}`,
            x,
            y,
            label: directions[i]
          });
        }
        return flowerPoints;
      case 'free':
        // 自由模式：没有预定义的点，用户可以在任意位置点击
        return [];
      case 'triangle':
        // 三角形：3个顶点
        const triRadius = edgeRadius * 0.8;
        return Array.from({ length: 3 }, (i: number) => {
          const angle = (i * 2 * Math.PI) / 3 - Math.PI / 2; // 从上方开始
          const label = i === 0 ? t('craft.cutDough.directionUp') :
                       i === 1 ? t('craft.cutDough.directionBottomRight') :
                       t('craft.cutDough.directionBottomLeft');
          return {
            id: `tri${i}`,
            x: centerX + Math.cos(angle) * triRadius,
            y: centerY + Math.sin(angle) * triRadius,
            label
          };
        });
      case 'hexagon':
        // 六边形：6个顶点
        const hexRadius = edgeRadius * 0.9;
        return Array.from({ length: 6 }, (i: number) => {
          const angle = (i * 2 * Math.PI) / 6 - Math.PI / 6;
          const directionIndices = [7, 0, 1, 3, 4, 5]; // 映射到directions数组的索引
          const label = directions[directionIndices[i]];
          return {
            id: `hex${i}`,
            x: centerX + Math.cos(angle) * hexRadius,
            y: centerY + Math.sin(angle) * hexRadius,
            label
          };
        });
      case 'diamond':
        // 菱形：4个顶点
        return [
          { id: 'top', x: centerX, y: centerY - edgeRadius, label: t('craft.cutDough.directionUp') },
          { id: 'right', x: centerX + edgeRadius, y: centerY, label: t('craft.cutDough.directionRight') },
          { id: 'bottom', x: centerX, y: centerY + edgeRadius, label: t('craft.cutDough.directionDown') },
          { id: 'left', x: centerX - edgeRadius, y: centerY, label: t('craft.cutDough.directionLeft') }
        ];
      case 'spiral':
        // 螺旋形：使用5个主要控制点
        const spiralPoints = [];
        const spiralSegments = 5;
        const spiralRadius = edgeRadius;
        for (let i = 0; i < spiralSegments; i++) {
          const angle = (i * 1.5 * Math.PI) / spiralSegments;
          const radius = spiralRadius * (1 - i / spiralSegments);
          spiralPoints.push({
            id: `spiral${i}`,
            x: centerX + Math.cos(angle) * radius,
            y: centerY + Math.sin(angle) * radius,
            label: [t('craft.cutDough.directionOuter'), t('craft.cutDough.directionMiddleTop'), t('craft.cutDough.directionMiddleInner'), t('craft.cutDough.directionInnerBottom'), t('craft.cutDough.directionCenterPoint')][i]
          });
        }
        return spiralPoints;
      case 'lanhua':
        // 兰花酥"三刀六瓣"：8个方向点 + 中心点
        const lanhuaPoints = [{ id: 'center', x: centerX, y: centerY, label: t('craft.cutDough.directionCenter') }];
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI) / 4;
          const x = centerX + Math.cos(angle) * edgeRadius;
          const y = centerY + Math.sin(angle) * edgeRadius;
          lanhuaPoints.push({
            id: `point${i}`,
            x,
            y,
            label: directions[i]
          });
        }
        return lanhuaPoints;
      default:
        return [];
    }
  };

  const clickablePoints = getClickablePoints();

  // 处理点击点
  const handlePointClick = (point: { id: string, x: number, y: number, label: string }) => {
    // 如果已经完成，不再接受新的点击
    if (isCompleted) {
      console.log('⏹️ 切割已完成，不再接受新的点击');
      return;
    }

    const currentPattern = challengeMode ? selectedPattern : pattern;
    console.log('🎯 点击点:', point.id, point.label, '位置:', point.x, point.y, '当前模式:', currentPattern);

    if (!selectedStartPoint) {
      // 选择起点
      console.log('📌 选择起点:', point.label);
      setSelectedStartPoint({ x: point.x, y: point.y });
    } else {
      // 选择终点，完成切割线
      console.log('🏁 选择终点:', point.label, '起点:', selectedStartPoint);

      // 检查是否选择了同一个点
      if (Math.abs(point.x - selectedStartPoint.x) < 5 && Math.abs(point.y - selectedStartPoint.y) < 5) {
        console.log('⚠️ 选择了同一个点，取消选择');
        setSelectedStartPoint(null);
        setMousePosition(null);
        return;
      }

      // 创建完成的线
      const completedLine = {
        x1: selectedStartPoint.x,
        y1: selectedStartPoint.y,
        x2: point.x,
        y2: point.y,
        accuracy: 0
      };

      // 计算准确度
      const accuracy = calculateAccuracy(completedLine);
      const newLine = { ...completedLine, accuracy };
      console.log('📐 完成切割线，准确度:', accuracy, '%');

      // 添加到切割线列表
      const newCutLines = [...cutLines, newLine];
      console.log('📊 切割线更新: 旧数量:', cutLines.length, '新数量:', newCutLines.length, '目标:', actualTargetCuts);
      setCutLines(newCutLines);
      setSelectedStartPoint(null);
      setMousePosition(null);

      // 兰花酥专属：添加切割痕迹和检查错误
      if (currentPattern === 'lanhua') {
        const cutIndex = cutLines.length;
        const guideLine = lanhuaGuideLines[cutIndex];

        if (guideLine) {
          // 添加切割痕迹
          const cutMark = {
            x1: completedLine.x1,
            y1: completedLine.y1,
            x2: completedLine.x2,
            y2: completedLine.y2,
            type: guideLine.type
          };
          setCutMarks(prev => [...prev, cutMark]);

          // 检查切割准确性，如果准确度低则高亮正确路径
          if (accuracy < 70) {
            setHighlightCorrectPath(true);
            setTimeout(() => setHighlightCorrectPath(false), 2000);
          }
        }
      }

      // 挑战模式：更新分数和生命值
      if (challengeMode && (challengeMode ? selectedPattern : pattern) !== 'free') {
        // 根据准确度计算分数
        let points = 0;
        let newStreak = streak;

        if (accuracy >= 90) {
          points = 100;
          newStreak = streak + 1;
        } else if (accuracy >= 75) {
          points = 50;
          newStreak = streak + 1;
        } else if (accuracy >= 60) {
          points = 25;
          newStreak = streak + 1;
        } else {
          points = 10;
          newStreak = 0; // 重置连击
        }

        // 连击奖励
        if (newStreak >= 3) {
          points *= 2; // 3连击双倍分数
        }
        if (newStreak >= 5) {
          points *= 3; // 5连击三倍分数
        }

        // 更新分数和连击
        setScore(prev => prev + points);
        setStreak(newStreak);

        // 低准确度扣生命值
        if (accuracy < 50) {
          setLives(prev => Math.max(0, prev - 1));
          console.log('💔 切割准确度太低，扣除生命值');
        }

        console.log('🎮 挑战模式更新:', {
          accuracy, points, totalScore: score + points, streak: newStreak
        });
      }

      // 检查是否完成足够切割
      if (newCutLines.length >= actualTargetCuts) {
        console.log('🎯 CutDoughInteraction完成，显示进行下一步按钮');
        console.log('🎯 当前组件挂载状态:', isMountedRef.current);
        console.log('🎯 newCutLines:', newCutLines.length, 'actualTargetCuts:', actualTargetCuts);

        // 直接设置状态
        if (!isMountedRef.current) {
          console.log('⚠️ 组件已卸载，跳过显示按钮');
          return;
        }
        console.log('✅ 设置isCompleted为true');

        // 兰花酥专属：显示花瓣散开动画
        if (currentPattern === 'lanhua') {
          setShowFlowerBloom(true);
          // 播放3秒动画后自动隐藏
          setTimeout(() => {
            if (isMountedRef.current) {
              setShowFlowerBloom(false);
            }
          }, 3000);
        }

        setIsCompleted(true);
        console.log('✅ 状态已设置 - isCompleted:', true);
      } else {
        console.log('⏳ 切割未完成: newCutLines:', newCutLines.length, '< actualTargetCuts:', actualTargetCuts);
      }
    }
  };

  // 处理点击画布（如果点击到点之外的地方）
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const currentPattern = challengeMode ? selectedPattern : pattern;
    // 自由模式：点击任意位置创建点
    if (currentPattern === 'free') {
      const clickedPoint = {
        id: `free_${x.toFixed(1)}_${y.toFixed(1)}`,
        x,
        y,
        label: `(${Math.round(x)},${Math.round(y)})`
      };
      handlePointClick(clickedPoint);
      return;
    }

    // 检查是否点击到了点
    const clickedPoint = clickablePoints.find(point => {
      const distance = Math.sqrt(Math.pow(point.x - x, 2) + Math.pow(point.y - y, 2));
      return distance < 8; // 点击半径8%
    });

    if (clickedPoint) {
      handlePointClick(clickedPoint);
    } else if (selectedStartPoint) {
      // 点击了点之外的地方，取消选择
      console.log('❌ 点击了点之外的地方，取消选择起点');
      setSelectedStartPoint(null);
      setMousePosition(null);
    }
  };

  // 处理鼠标移动，显示预览线
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedStartPoint) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setMousePosition({ x, y });
  };

  // 处理鼠标离开画布
  const handleMouseLeave = () => {
    setMousePosition(null);
  };

  const getPatternDescription = () => {
    const currentPattern = challengeMode ? selectedPattern : pattern;
    switch (currentPattern) {
      case 'cross': return t('craft.cutDough.descriptionCross');
      case 'star': return t('craft.cutDough.descriptionStar');
      case 'flower': return t('craft.cutDough.descriptionFlower');
      case 'triangle': return t('craft.cutDough.descriptionTriangle');
      case 'hexagon': return t('craft.cutDough.descriptionHexagon');
      case 'diamond': return t('craft.cutDough.descriptionDiamond');
      case 'spiral': return t('craft.cutDough.descriptionSpiral');
      case 'free': return t('craft.cutDough.descriptionFree');
      default: return t('craft.cutDough.descriptionDefault');
    }
  };

  // 计算平均准确度
  const getAverageAccuracy = () => {
    if (cutLines.length === 0) return 0;
    const total = cutLines.reduce((sum, line) => sum + line.accuracy, 0);
    return Math.round(total / cutLines.length);
  };

  // 获取当前需要切割的正确线
  const getCurrentCorrectLine = () => {
    if (cutLines.length >= correctLines.length) return null;
    return correctLines[cutLines.length];
  };

  const averageAccuracy = getAverageAccuracy();
  const currentCorrectLine = getCurrentCorrectLine();

  // 调试日志
  console.log('🔍 CutDoughInteraction渲染状态:', {
    cutLines: cutLines.length,
    actualTargetCuts,
    isCompleted,
    pattern,
    selectedPattern,
    currentPattern,
    averageAccuracy
  });

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h3 style={{ color: '#5D2E0A', marginBottom: '20px' }}>{t('craft.cutDough.title')}</h3>
      <p style={{ color: '#7D5D3B', marginBottom: '20px' }}>
        {currentPattern === 'free'
          ? t('craft.cutDough.freeDescription', { actualTargetCuts })
          : t('craft.cutDough.patternDescription', { patternDescription: getPatternDescription(), actualTargetCuts })
        }
      </p>

      {/* 图案选择器（仅在挑战模式中可更改） */}
      {challengeMode && !isCompleted && cutLines.length === 0 && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{ color: '#5D2E0A', fontWeight: 'bold', marginBottom: '10px' }}>
            {t('craft.cutDough.selectPattern')}
          </div>
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '10px'
          }}>
            {allPatterns.map((pat) => (
              <button
                key={pat.id}
                onClick={() => {
                  if (selectedPattern === pat.id) return;
                  setSelectedPattern(pat.id);
                  // 重置切割线和状态
                  setCutLines([]);
                  setSelectedStartPoint(null);
                  setMousePosition(null);
                  setIsCompleted(false);
                  setStreak(0);
                  // 重置分数？或者保留总分？这里我们保留总分
                  console.log(`🎯 切换到图案: ${t(`craft.cutDough.pattern${pat.id.charAt(0).toUpperCase() + pat.id.slice(1)}`)}`);
                }}
                style={{
                  padding: '8px 16px',
                  background: selectedPattern === pat.id
                    ? 'linear-gradient(135deg, #FFD700, #F39C12)'
                    : 'linear-gradient(135deg, #ECF0F1, #BDC3C7)',
                  color: selectedPattern === pat.id ? '#2C3E50' : '#7F8C8D',
                  border: selectedPattern === pat.id ? '2px solid #F39C12' : '2px solid #95A5A6',
                  borderRadius: '8px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'all 0.2s',
                  minWidth: '100px'
                }}
                onMouseEnter={(e) => {
                  if (selectedPattern !== pat.id) {
                    e.currentTarget.style.background = 'linear-gradient(135deg, #3498DB, #2980B9)';
                    e.currentTarget.style.color = 'white';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedPattern !== pat.id) {
                    e.currentTarget.style.background = 'linear-gradient(135deg, #ECF0F1, #BDC3C7)';
                    e.currentTarget.style.color = '#7F8C8D';
                  }
                }}
              >
                {t(`craft.cutDough.pattern${pat.id.charAt(0).toUpperCase() + pat.id.slice(1)}`)} ({pat.id === 'lanhua' ? t('craft.cutDough.cuts3SixPetals') : t(`craft.cutDough.cuts${pat.id === 'cross' ? '2' : pat.id === 'star' || pat.id === 'spiral' ? '5' : pat.id === 'flower' ? '8' : pat.id === 'triangle' || pat.id === 'free' ? '3' : pat.id === 'hexagon' ? '6' : pat.id === 'diamond' ? '4' : '3'}`)})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 挑战模式信息 */}
      {challengeMode && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '20px',
          marginBottom: '20px',
          flexWrap: 'wrap'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #FF6B6B, #EE5A24)',
            color: 'white',
            padding: '10px 15px',
            borderRadius: '10px',
            fontWeight: 'bold',
            minWidth: '100px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>时间</div>
            <div style={{ fontSize: '24px' }}>{timeLeft}s</div>
          </div>
          <div style={{
            background: 'linear-gradient(135deg, #3498DB, #2980B9)',
            color: 'white',
            padding: '10px 15px',
            borderRadius: '10px',
            fontWeight: 'bold',
            minWidth: '100px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>生命值</div>
            <div style={{ fontSize: '24px' }}>
              {'❤️'.repeat(lives)}
              <span style={{ fontSize: '16px', marginLeft: '5px' }}>({lives})</span>
            </div>
          </div>
          <div style={{
            background: 'linear-gradient(135deg, #2ECC71, #27AE60)',
            color: 'white',
            padding: '10px 15px',
            borderRadius: '10px',
            fontWeight: 'bold',
            minWidth: '100px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>分数</div>
            <div style={{ fontSize: '24px' }}>{score}</div>
          </div>
          {streak > 0 && (
            <div style={{
              background: 'linear-gradient(135deg, #F39C12, #E67E22)',
              color: 'white',
              padding: '10px 15px',
              borderRadius: '10px',
              fontWeight: 'bold',
              minWidth: '100px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>连击</div>
              <div style={{ fontSize: '24px' }}>{streak} 🔥</div>
            </div>
          )}
        </div>
      )}

      <div
        onClick={handleCanvasClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        ref={canvasRef}
        style={{
          width: '250px',
          height: '250px',
          background: '#FFE4B5',
          borderRadius: '50%',
          margin: '0 auto 20px',
          position: 'relative',
          cursor: 'crosshair',
          border: '3px solid #8B4513',
          overflow: 'hidden',
          boxShadow: '0 8px 20px rgba(139, 69, 19, 0.2)'
        }}
      >
        {/* 兰花酥引导动画 */}
        {pattern === 'lanhua' && showGuide && (
          <>
            {/* 当前引导线 */}
            {lanhuaGuideLines.map((guide, index) => (
              <motion.div
                key={guide.id}
                initial={{ opacity: 0 }}
                animate={{
                  opacity: guideStep === index ? [0.5, 0.8, 0.5] : 0.1,
                  scale: guideStep === index ? [1, 1.05, 1] : 1
                }}
                transition={{ duration: 1.5, repeat: Infinity }}
                style={{
                  position: 'absolute',
                  left: `${Math.min(guide.x1, guide.x2)}%`,
                  top: `${Math.min(guide.y1, guide.y2)}%`,
                  width: `${Math.abs(guide.x2 - guide.x1)}%`,
                  height: `${Math.abs(guide.y2 - guide.y1)}%`,
                  border: `2px dashed ${guide.color}`,
                  borderLeft: guide.arrow === 'horizontal' ? '2px dashed transparent' : `2px dashed ${guide.color}`,
                  borderTop: guide.arrow === 'vertical' ? '2px dashed transparent' : `2px dashed ${guide.color}`,
                  pointerEvents: 'none',
                  zIndex: 1,
                  boxShadow: guideStep === index ? `0 0 10px ${guide.color}` : 'none'
                }}
              >
                {/* 箭头 */}
                {guideStep === index && (
                  <>
                    <div style={{
                      position: 'absolute',
                      width: '10px',
                      height: '10px',
                      borderTop: `2px solid ${guide.color}`,
                      borderRight: `2px solid ${guide.color}`,
                      transform: 'rotate(45deg)',
                      right: '5px',
                      top: '50%',
                      marginTop: '-5px'
                    }} />
                    <div style={{
                      position: 'absolute',
                      color: guide.color,
                      fontWeight: 'bold',
                      fontSize: '12px',
                      background: 'rgba(255,255,255,0.8)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      top: '-25px',
                      left: '50%',
                      transform: 'translateX(-50%)'
                    }}>
                      {guide.label}: {guide.description}
                    </div>
                  </>
                )}
              </motion.div>
            ))}
          </>
        )}

        {/* 高亮正确路径（错误提示） */}
        {pattern === 'lanhua' && highlightCorrectPath && cutLines.length < lanhuaGuideLines.length && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 0.8, repeat: Infinity }}
            style={{
              position: 'absolute',
              left: `${Math.min(lanhuaGuideLines[cutLines.length].x1, lanhuaGuideLines[cutLines.length].x2)}%`,
              top: `${Math.min(lanhuaGuideLines[cutLines.length].y1, lanhuaGuideLines[cutLines.length].y2)}%`,
              width: `${Math.abs(lanhuaGuideLines[cutLines.length].x2 - lanhuaGuideLines[cutLines.length].x1)}%`,
              height: `${Math.abs(lanhuaGuideLines[cutLines.length].y2 - lanhuaGuideLines[cutLines.length].y1)}%`,
              background: 'rgba(255, 0, 0, 0.2)',
              border: '2px solid #FF0000',
              pointerEvents: 'none',
              zIndex: 2
            }}
          />
        )}

        {/* 切割痕迹 */}
        {pattern === 'lanhua' && cutMarks.map((mark, index) => (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: `${Math.min(mark.x1, mark.x2)}%`,
              top: `${Math.min(mark.y1, mark.y2)}%`,
              width: `${Math.abs(mark.x2 - mark.x1)}%`,
              height: `${Math.abs(mark.y2 - mark.y1)}%`,
              border: '1px solid rgba(139, 69, 19, 0.6)',
              borderStyle: 'dashed',
              pointerEvents: 'none',
              zIndex: 3,
              background: mark.type === 'horizontal'
                ? 'linear-gradient(to right, transparent 49%, rgba(139, 69, 19, 0.1) 50%, transparent 51%)'
                : mark.type === 'vertical'
                ? 'linear-gradient(to bottom, transparent 49%, rgba(139, 69, 19, 0.1) 50%, transparent 51%)'
                : 'linear-gradient(to bottom right, transparent 49%, rgba(139, 69, 19, 0.1) 50%, transparent 51%)'
            }}
          />
        ))}

        {/* 花瓣散开动画 */}
        {pattern === 'lanhua' && showFlowerBloom && (
          <motion.div
            initial={{ opacity: 0, scale: 1 }}
            animate={{
              opacity: [0, 0.8, 0],
              scale: [1, 1.3, 1.5]
            }}
            transition={{ duration: 3 }}
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              background: 'radial-gradient(circle, transparent 30%, rgba(155, 89, 182, 0.3) 70%, transparent 100%)',
              borderRadius: '50%',
              pointerEvents: 'none',
              zIndex: 5
            }}
          />
        )}

        {/* 已完成的切割线 */}
        {cutLines.map((line, index) => {
          const dx = line.x2 - line.x1;
          const dy = line.y2 - line.y1;
          const length = Math.sqrt(dx * dx + dy * dy);
          const angle = Math.atan2(dy, dx) * 180 / Math.PI;

          return (
            <div
              key={index}
              style={{
                position: 'absolute',
                left: `${line.x1}%`,
                top: `${line.y1}%`,
                width: `${length}%`,
                height: '2px',
                background: '#A93226',
                transform: `rotate(${angle}deg)`,
                transformOrigin: '0 0',
                zIndex: 4
              }}
            />
          );
        })}

        {/* 正确的切割指导线 */}
        {currentCorrectLine && !selectedStartPoint && cutLines.length < actualTargetCuts && (
          <div
            style={{
              position: 'absolute',
              left: `${Math.min(currentCorrectLine.x1, currentCorrectLine.x2)}%`,
              top: `${Math.min(currentCorrectLine.y1, currentCorrectLine.y2)}%`,
              width: `${Math.abs(currentCorrectLine.x2 - currentCorrectLine.x1)}%`,
              height: `${Math.abs(currentCorrectLine.y2 - currentCorrectLine.y1)}%`,
              border: '2px dashed rgba(46, 204, 113, 0.5)',
              transform: `rotate(${Math.atan2(currentCorrectLine.y2 - currentCorrectLine.y1, currentCorrectLine.x2 - currentCorrectLine.x1) * 180 / Math.PI}deg)`,
              transformOrigin: '0 0',
              pointerEvents: 'none'
            }}
          />
        )}

        {/* 当前选择的起点 */}
        {selectedStartPoint && (
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.8, 1, 0.8]
            }}
            transition={{ duration: 1, repeat: Infinity }}
            style={{
              position: 'absolute',
              left: `${selectedStartPoint.x}%`,
              top: `${selectedStartPoint.y}%`,
              transform: 'translate(-50%, -50%)',
              width: '24px',
              height: '24px',
              background: 'radial-gradient(circle, #27AE60 30%, #2ECC71 70%)',
              borderRadius: '50%',
              border: '3px solid white',
              boxShadow: '0 0 10px rgba(39, 174, 96, 0.7)',
              zIndex: 5
            }}
          />
        )}

        {/* 预览线：从起点到鼠标当前位置（自由模式不显示） */}
        {selectedStartPoint && mousePosition && (challengeMode ? selectedPattern : pattern) !== 'free' && (
          <div
            style={{
              position: 'absolute',
              left: `${Math.min(selectedStartPoint.x, mousePosition.x)}%`,
              top: `${Math.min(selectedStartPoint.y, mousePosition.y)}%`,
              width: `${Math.abs(mousePosition.x - selectedStartPoint.x)}%`,
              height: `${Math.abs(mousePosition.y - selectedStartPoint.y)}%`,
              border: '2px dashed #3498DB',
              transform: `rotate(${Math.atan2(mousePosition.y - selectedStartPoint.y, mousePosition.x - selectedStartPoint.x) * 180 / Math.PI}deg)`,
              transformOrigin: '0 0',
              pointerEvents: 'none',
              zIndex: 4
            }}
          />
        )}

        {/* 点击点提示 */}
        {clickablePoints.map((point) => (
          <div
            key={point.id}
            onClick={(e) => {
              e.stopPropagation(); // 阻止冒泡到画布
              handlePointClick(point);
            }}
            style={{
              position: 'absolute',
              left: `${point.x}%`,
              top: `${point.y}%`,
              transform: 'translate(-50%, -50%)',
              width: '16px',
              height: '16px',
              background: selectedStartPoint &&
                         Math.abs(point.x - selectedStartPoint.x) < 5 &&
                         Math.abs(point.y - selectedStartPoint.y) < 5
                         ? '#27AE60' // 已选择的起点
                         : '#C0392B', // 未选择的点
              borderRadius: '50%',
              cursor: 'pointer',
              border: '2px solid white',
              boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '10px',
              color: 'white',
              fontWeight: 'bold',
              zIndex: 10
            }}
          >
            {point.label}
          </div>
        ))}
      </div>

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
            animate={{ width: `${(cutLines.length / actualTargetCuts) * 100}%` }}
            transition={{ duration: 0.3 }}
            style={{
              height: '100%',
              background: 'linear-gradient(to right, #E74C3C, #C0392B)',
              borderRadius: '10px'
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
          <div style={{ color: '#8B4513', fontWeight: 'bold' }}>
            {t('craft.cutDough.progress', { current: cutLines.length, total: actualTargetCuts })}
          </div>
          {cutLines.length > 0 && (
            <div style={{ color: '#27AE60', fontWeight: 'bold', fontSize: '14px' }}>
              {t('craft.cutDough.accuracy', { accuracy: averageAccuracy })}
            </div>
          )}
        </div>
        <div style={{ color: '#7D5D3B', fontSize: '14px', marginTop: '5px' }}>
          {currentPattern === 'free'
            ? (selectedStartPoint ? t('craft.cutDough.instructionFreeStart') : t('craft.cutDough.instructionFreeNoStart'))
            : (selectedStartPoint ? t('craft.cutDough.instructionPatternStart') :
               currentCorrectLine ? t('craft.cutDough.instructionPatternNoStart') : t('craft.cutDough.instructionPatternNoStart'))}
        </div>
      </div>

      {(cutLines.length >= actualTargetCuts || (challengeMode && (timeLeft <= 0 || lives <= 0))) && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          style={{
            color: '#FFD700',
            fontWeight: 'bold',
            padding: '20px',
            background: 'linear-gradient(135deg, rgba(39, 174, 96, 0.2), rgba(255, 215, 0, 0.2), rgba(255, 105, 180, 0.2))',
            borderRadius: '16px',
            marginTop: '25px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '20px',
            border: '3px solid #FFD700',
            boxShadow: '0 8px 25px rgba(39, 174, 96, 0.4), inset 0 0 20px rgba(255, 255, 255, 0.5)',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
          }}
        >
          {/* 庆祝动画 */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 360],
              y: [0, -10, 0]
            }}
            transition={{
              delay: 0.2,
              type: 'spring',
              duration: 1.5,
              repeat: Infinity,
              repeatDelay: 0.5
            }}
            style={{
              fontSize: '50px',
              marginBottom: '10px',
              filter: 'drop-shadow(0 0 8px rgba(255, 215, 0, 0.7))'
            }}
          >
            🎉
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{
              fontSize: '18px',
              textAlign: 'center',
              color: '#2C3E50',
              fontWeight: 'bold',
              background: 'rgba(255, 255, 255, 0.9)',
              padding: '12px 20px',
              borderRadius: '10px',
              border: '2px solid #FFD700',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
              maxWidth: '90%'
            }}
          >
            {challengeMode ? (
              <>
                <span style={{ color: '#27AE60', fontSize: '22px', marginRight: '8px' }}>🎮</span>
                {t('craft.cutDough.challengeComplete')}
                {timeLeft <= 0 ? t('craft.cutDough.timeUp') : lives <= 0 ? t('craft.cutDough.livesUp') : t('craft.cutDough.success')}
                <div style={{ marginTop: '10px', fontSize: '16px' }}>
                  {t('craft.cutDough.finalScore')} <span style={{ color: '#E74C3C', fontWeight: 'bold' }}>{score}</span> |
                  {t('craft.cutDough.averageAccuracy')} <span style={{ color: '#3498DB', fontWeight: 'bold' }}>{averageAccuracy}%</span> |
                  {t('craft.cutDough.maxStreak')} <span style={{ color: '#F39C12', fontWeight: 'bold' }}>{streak}</span>
                </div>
              </>
            ) : (
              <>
                <span style={{ color: '#27AE60', fontSize: '22px', marginRight: '8px' }}>✓</span>
                {t('craft.cutDough.cutComplete')}{averageAccuracy >= 80 ? t('craft.cutDough.veryAccurate') : averageAccuracy >= 60 ? t('craft.cutDough.fairlyAccurate') : t('craft.cutDough.needsPractice')} (<span style={{ color: '#E74C3C', fontWeight: 'bold' }}>{averageAccuracy}%</span>)
              </>
            )}

            {/* 兰花酥专属完成提示 */}
            {pattern === 'lanhua' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                style={{
                  color: '#9B59B6',
                  fontWeight: 'bold',
                  padding: '15px',
                  background: 'rgba(155, 89, 182, 0.1)',
                  borderRadius: '12px',
                  border: '2px solid #9B59B6',
                  marginBottom: '15px',
                  textAlign: 'center'
                }}
              >
                ✅ {t('craft.cutDough.lanhuaCompletion')}
              </motion.div>
            )}
          </motion.div>

          <motion.button
              whileTap={{ scale: 0.95 }}
              animate={{
                scale: isTransitioning ? 1 : [1, 1.08, 1],
                boxShadow: isTransitioning
                  ? '0 4px 0 #7F8C8D, 0 6px 15px rgba(149, 165, 166, 0.3)'
                  : [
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
              onClick={() => {
                console.log('🎯 切割步骤"进行下一步"按钮被点击');

                // 基本验证
                if (cutLines.length < actualTargetCuts) {
                  console.warn('⚠️ 切割尚未完成，无法跳转');
                  return;
                }

                if (isTransitioning) {
                  console.log('⏳ 正在跳转中，请稍候');
                  return;
                }

                // 立即开始跳转状态
                setIsTransitioning(true);

                // 短暂延迟确保状态更新
                setTimeout(() => {
                  try {
                    console.log('🚀 调用onComplete回调...');
                    console.log('🔍 onCompleteRef.current:', onCompleteRef.current);

                    if (onCompleteRef.current && typeof onCompleteRef.current === 'function') {
                      onCompleteRef.current();
                      console.log('✅ onComplete回调调用成功，即将跳转到下一步');
                    } else {
                      console.error('❌ onComplete回调无效，无法跳转');
                      setIsTransitioning(false);
                    }
                  } catch (error) {
                    console.error('❌ 调用onComplete时发生错误:', error);
                    setIsTransitioning(false);
                  }
                }, 50);
              }}
              style={{
                padding: '15px 40px',
                background: isTransitioning
                  ? 'linear-gradient(to bottom, #95A5A6, #7F8C8D)'
                  : 'linear-gradient(to bottom, #00C853, #00E676, #00C853)',
                color: 'white',
                border: 'none',
                borderRadius: '15px',
                fontWeight: 'bold',
                fontSize: '18px',
                cursor: isTransitioning ? 'not-allowed' : 'pointer',
                borderBottom: '4px solid #009624',
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
                transition: 'all 0.2s',
                opacity: isTransitioning ? 0.7 : 1
              }}
              whileHover={isTransitioning ? {} : { scale: 1.05 }}
              disabled={isTransitioning}
            >
              {isTransitioning ? t('craft.cutDough.proceeding') : t('craft.cutDough.nextStep')}
            </motion.button>
        </motion.div>
      )}
    </div>
  );
};

// 装饰交互组件
const DecorateInteraction = ({ onComplete }: { onComplete: () => void }) => {
  const { t } = useTranslation();
  const [decorations, setDecorations] = useState<Array<{ type: string; x: number; y: number }>>([]);
  const [selectedDecoration, setSelectedDecoration] = useState<string>('sesame');
  const [isCompleted, setIsCompleted] = useState(false);

  const onCompleteRef = useRef(onComplete);
  const hasCalledCompleteRef = useRef(false);
  onCompleteRef.current = onComplete;
  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      console.log('🗑️ DecorateInteraction组件卸载');
      isMountedRef.current = false;
    };
  }, []);

  const decorationTypes = [
    { id: 'sesame', name: t('craft.decorateInteraction.material.sesame'), emoji: '⚫', color: '#000000' },
    { id: 'redbean', name: t('craft.decorateInteraction.material.redbean'), emoji: '🔴', color: '#C0392B' },
    { id: 'greenbean', name: t('craft.decorateInteraction.material.greenbean'), emoji: '🟢', color: '#27AE60' },
    { id: 'flower', name: t('craft.decorateInteraction.material.flower'), emoji: '🌸', color: '#E84393' }
  ];

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newDecoration = {
      type: selectedDecoration,
      x,
      y
    };

    setDecorations(prev => {
      const newDecorations = [...prev, newDecoration];

      // 完成条件：至少装饰8个点
      if (newDecorations.length >= 8 && !isCompleted && !hasCalledCompleteRef.current) {
        console.log('🎯 DecorateInteraction完成，设置完成状态');
        setIsCompleted(true);
        hasCalledCompleteRef.current = true;

        // 延迟调用onComplete，确保状态更新完成
        // 注释：改为手动点击按钮触发跳转
        // setTimeout(() => {
        //   console.log('🚀 执行DecorateInteraction的onComplete回调');
        //   if (isMountedRef.current && onCompleteRef.current) {
        //     try {
        //       onCompleteRef.current();
        //     } catch (error) {
        //       console.error('❌ 调用onComplete失败:', error);
        //     }
        //   } else {
        //     console.warn('⚠️ 组件已卸载或onComplete不存在，跳过调用');
        //   }
        // }, 1000);
      }

      return newDecorations;
    });
  };

  const targetDecorations = 8;

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h3 style={{ color: '#5D2E0A', marginBottom: '20px' }}>{t('craft.decorateInteraction.title')}</h3>
      <p style={{ color: '#7D5D3B', marginBottom: '20px' }}>
        {t('craft.decorateInteraction.description', { targetDecorations })}
      </p>

      {/* 装饰材料选择 */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '10px',
        marginBottom: '20px',
        flexWrap: 'wrap'
      }}>
        {decorationTypes.map(decoration => (
          <motion.button
            key={decoration.id}
            whileTap={{ scale: 0.9 }}
            onClick={() => setSelectedDecoration(decoration.id)}
            style={{
              padding: '10px 15px',
              background: selectedDecoration === decoration.id ? '#8B4513' : '#E8C28B',
              color: selectedDecoration === decoration.id ? 'white' : '#5D2E0A',
              border: `2px solid ${selectedDecoration === decoration.id ? '#5D2E0A' : '#8B4513'}`,
              borderRadius: '10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: 'bold'
            }}
          >
            <span style={{ fontSize: '20px' }}>{decoration.emoji}</span>
            {decoration.name}
          </motion.button>
        ))}
      </div>

      {/* 装饰画布 */}
      <div
        onClick={handleCanvasClick}
        style={{
          width: '250px',
          height: '250px',
          background: '#FFE4B5',
          borderRadius: '50%',
          margin: '0 auto 20px',
          position: 'relative',
          cursor: 'pointer',
          border: '3px solid #8B4513',
          overflow: 'hidden',
          boxShadow: '0 8px 20px rgba(139, 69, 19, 0.2)'
        }}
      >
        {/* 已添加的装饰 */}
        {decorations.map((decoration, index) => {
          const decType = decorationTypes.find(d => d.id === decoration.type);
          return (
            <motion.div
              key={index}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              style={{
                position: 'absolute',
                left: `${decoration.x}%`,
                top: `${decoration.y}%`,
                transform: 'translate(-50%, -50%)',
                fontSize: '24px',
                filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.3))'
              }}
            >
              {decType?.emoji}
            </motion.div>
          );
        })}

        {/* 当前选择的装饰预览 */}
        <div style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          opacity: 0.3
        }}>
          <div style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: '40px'
          }}>
            {decorationTypes.find(d => d.id === selectedDecoration)?.emoji}
          </div>
        </div>
      </div>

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
            animate={{ width: `${(decorations.length / targetDecorations) * 100}%` }}
            transition={{ duration: 0.3 }}
            style={{
              height: '100%',
              background: 'linear-gradient(to right, #9B59B6, #8E44AD)',
              borderRadius: '10px'
            }}
          />
        </div>
        <div style={{ color: '#8B4513', fontWeight: 'bold' }}>
          {t('craft.decorateInteraction.progressLabel', { current: decorations.length, target: targetDecorations })}
        </div>
        <div style={{ color: '#7D5D3B', fontSize: '14px', marginTop: '5px' }}>
          {t('craft.decorateInteraction.currentSelection', { material: decorationTypes.find(d => d.id === selectedDecoration)?.name })}
        </div>
      </div>

      {isCompleted && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginTop: '20px' }}
        >
          <div style={{
            color: '#27AE60',
            fontWeight: 'bold',
            padding: '10px',
            background: 'rgba(39, 174, 96, 0.1)',
            borderRadius: '8px',
            marginBottom: '10px'
          }}>
            {t('craft.decorateInteraction.completionMessage')}
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              console.log('🚀 手动点击进行下一步按钮');
              if (onCompleteRef.current) onCompleteRef.current();
            }}
            style={{
              padding: '12px 30px',
              background: 'linear-gradient(to right, #27AE60, #2ECC71)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            {t('craft.decorateInteraction.nextStepButton')}
          </motion.button>
        </motion.div>
      )}
    </div>
  );
};

// 烘烤交互组件
const BakeInteraction = ({ onComplete, temperature = 180, time = 20, isLanhua = false }: {
  onComplete: () => void;
  temperature?: number;
  time?: number;
  isLanhua?: boolean;
}) => {
  const { t } = useTranslation();
  const [currentTemp, setCurrentTemp] = useState(25);
  const [bakeTime, setBakeTime] = useState(0);
  const [color, setColor] = useState(isLanhua ? '#FFF8DC' : '#FFE4B5');
  const [isBaking, setIsBaking] = useState(false);
  const [isPreheated, setIsPreheated] = useState(false);
  // 兰花酥专属状态
  const [layerExpansion, setLayerExpansion] = useState(0); // 层次展开程度 0-100
  const [showLayerEffect, setShowLayerEffect] = useState(false); // 显示层次展开效果
  const [lanhuaColorAccent, setLanhuaColorAccent] = useState('#FFF8DC'); // 兰花酥颜色点缀

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      console.log('🗑️ BakeInteraction组件卸载');
      isMountedRef.current = false;
    };
  }, []);

  const targetTime = time * 60; // 转换为秒

  useEffect(() => {
    if (!isBaking) return;

    const interval = setInterval(() => {
      setBakeTime(prev => {
        const newTime = prev + 1;

        // 温度逐渐升高到目标温度
        if (!isPreheated && currentTemp < temperature) {
          setCurrentTemp(prevTemp => Math.min(prevTemp + 1, temperature));

          if (currentTemp >= temperature - 5) {
            setIsPreheated(true);
          }
        }

        // 烘烤过程中颜色变化
        const progress = newTime / targetTime;

        if (isLanhua) {
          // 兰花酥专属颜色变化
          if (progress > 0.8) {
            setColor('#E67E22'); // 橙色（过渡到金色）
            setLanhuaColorAccent('#9B59B6'); // 添加兰花紫点缀
            if (layerExpansion < 100) setLayerExpansion(100); // 完全展开
          } else if (progress > 0.7) {
            setColor('#F39C12'); // 金黄色
            setLanhuaColorAccent('#9B59B6'); // 开始添加兰花紫
            if (layerExpansion < 80) setLayerExpansion(80);
          } else if (progress > 0.5) {
            setColor('#F7DC6F'); // 浅黄色
            setLanhuaColorAccent('#F4D03F'); // 微黄油酥色
            if (layerExpansion < 60) setLayerExpansion(60);
          } else if (progress > 0.3) {
            setColor('#FFF8DC'); // 米白色
            setLanhuaColorAccent('#F4D03F'); // 微黄油酥色
            if (layerExpansion < 30) setLayerExpansion(30);
          }

          // 温度超过100℃时触发层次展开效果
          if (currentTemp > 100 && !showLayerEffect) {
            setShowLayerEffect(true);
            console.log('🌸 兰花酥层次开始展开，温度:', currentTemp);
          }
        } else {
          // 普通花酥颜色变化
          if (progress > 0.8) {
            setColor('#D35400'); // 深棕色
          } else if (progress > 0.5) {
            setColor('#F39C12'); // 金黄色
          } else if (progress > 0.3) {
            setColor('#F7DC6F'); // 浅黄色
          }
        }

        if (newTime >= targetTime) {
          clearInterval(interval);
          setIsBaking(false);
          console.log('🎯 BakeInteraction完成，调用onComplete');
          setTimeout(() => {
            console.log('🚀 执行BakeInteraction的onComplete回调');
            try {
              onCompleteRef.current();
            } catch (error) {
              console.error('❌ 调用onComplete失败:', error);
            }
          }, 1000);
        }

        return newTime;
      });
    }, 100);

    return () => {
      console.log('🧹 清理BakeInteraction interval');
      clearInterval(interval);
    };
  }, [isBaking, isPreheated, currentTemp, temperature, targetTime]); // 移除onComplete依赖，使用ref

  const startBaking = () => {
    if (isBaking) return;
    setIsBaking(true);
  };

  const checkOven = () => {
    if (!isBaking) {
      alert(t('craft.bakeInteraction.alertNotStarted'));
      return;
    }

    if (!isPreheated) {
      alert(t('craft.bakeInteraction.alertPreheating', { currentTemp, temperature }));
    } else {
      const progress = bakeTime / targetTime;
      if (progress > 0.8) {
        alert(t('craft.bakeInteraction.alertAlmostDone'));
      } else if (progress > 0.5) {
        alert(t('craft.bakeInteraction.alertHalfway'));
      } else if (progress > 0.3) {
        alert(t('craft.bakeInteraction.alertColoring'));
      } else {
        alert(t('craft.bakeInteraction.alertEarlyStage'));
      }
    }
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h3 style={{ color: '#5D2E0A', marginBottom: '20px' }}>
        {isLanhua ? t('craft.bakeInteraction.titleLanhua') : t('craft.bakeInteraction.title')}
      </h3>
      <p style={{ color: '#7D5D3B', marginBottom: '20px' }}>
        {isLanhua
          ? t('craft.bakeInteraction.descriptionLanhua', { temperature, time })
          : t('craft.bakeInteraction.description', { temperature, time })}
      </p>

      <div style={{ position: 'relative', marginBottom: '20px' }}>
        {/* 烤箱 */}
        <div style={{
          width: '250px',
          height: '180px',
          background: 'linear-gradient(to bottom, #7F8C8D, #95A5A6)',
          margin: '0 auto',
          borderRadius: '15px',
          border: '5px solid #5D6D7E',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 8px 20px rgba(0,0,0,0.3)'
        }}>
          {/* 烤箱门 */}
          <div style={{
            width: '100%',
            height: '100%',
            background: 'rgba(0, 0, 0, 0.1)',
            border: '3px solid #34495E',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {/* 花酥 */}
            <motion.div
              animate={{
                scale: isBaking ? [1, 1.05, 1] : 1,
                backgroundColor: color
              }}
              transition={{ duration: 2, repeat: isBaking ? Infinity : 0 }}
              style={{
                width: '100px',
                height: '100px',
                background: isLanhua && layerExpansion > 0
                  ? `radial-gradient(circle at 30% 30%, ${color} 20%, ${lanhuaColorAccent} 80%)`
                  : color,
                borderRadius: '30%',
                border: '3px solid #8B4513',
                position: 'relative',
                boxShadow: isLanhua && layerExpansion > 0
                  ? `0 4px 10px rgba(0,0,0,0.2), inset 0 0 ${10 + layerExpansion * 0.3}px rgba(244, 208, 63, ${0.2 + layerExpansion * 0.003})`
                  : '0 4px 10px rgba(0,0,0,0.2)',
                transform: isLanhua && showLayerEffect ? `scale(${1 + layerExpansion * 0.002})` : 'scale(1)',
                transition: 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)'
              }}
            >
              {/* 热量效果 */}
              {isBaking && Array.from({ length: 3 }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    scale: [0.8, 1.2, 0.8],
                    opacity: [0.3, 0.7, 0.3]
                  }}
                  transition={{
                    duration: 1 + i * 0.3,
                    repeat: Infinity,
                    delay: i * 0.2
                  }}
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    background: 'radial-gradient(circle, rgba(231, 76, 60, 0.3) 0%, transparent 70%)',
                    borderRadius: '30%'
                  }}
                />
              ))}

              {/* 兰花酥层次展开效果 */}
              {isLanhua && showLayerEffect && layerExpansion > 0 && (
                <>
                  {/* 层次展开光晕 */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{
                      opacity: [0.2, 0.4, 0.2],
                      scale: [1, 1 + layerExpansion * 0.003, 1]
                    }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    style={{
                      position: 'absolute',
                      width: '120%',
                      height: '120%',
                      left: '-10%',
                      top: '-10%',
                      background: `radial-gradient(circle,
                        transparent ${30 + layerExpansion * 0.2}%,
                        rgba(244, 208, 63, ${0.1 + layerExpansion * 0.002}) ${50 + layerExpansion * 0.2}%,
                        rgba(255, 253, 220, ${0.05 + layerExpansion * 0.001}) ${70 + layerExpansion * 0.1}%,
                        transparent 100%)`,
                      borderRadius: 'inherit',
                      pointerEvents: 'none',
                      zIndex: -1,
                      filter: 'blur(2px)'
                    }}
                  />

                  {/* 层次纹理 */}
                  {layerExpansion > 30 && (
                    <motion.div
                      animate={{
                        opacity: [0.3, 0.7, 0.3],
                        scale: [1, 1.02, 1]
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                      style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                        background: `repeating-radial-gradient(circle at 50% 50%,
                          transparent 0px,
                          rgba(155, 89, 182, ${0.05 + layerExpansion * 0.0005}) ${2 + layerExpansion * 0.03}px,
                          transparent ${4 + layerExpansion * 0.05}px,
                          rgba(244, 208, 63, ${0.08 + layerExpansion * 0.0005}) ${6 + layerExpansion * 0.05}px,
                          transparent ${10 + layerExpansion * 0.08}px)`,
                        borderRadius: 'inherit',
                        pointerEvents: 'none',
                        mixBlendMode: 'overlay'
                      }}
                    />
                  )}

                  {/* 兰花紫点缀 */}
                  {layerExpansion > 70 && lanhuaColorAccent === '#9B59B6' && (
                    <motion.div
                      animate={{
                        opacity: [0.4, 0.7, 0.4],
                        scale: [1, 1.1, 1]
                      }}
                      transition={{ duration: 1.8, repeat: Infinity }}
                      style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                        background: `radial-gradient(circle at 70% 30%,
                          rgba(155, 89, 182, ${0.2}) 0%,
                          rgba(155, 89, 182, ${0.1}) 20%,
                          transparent 50%)`,
                        borderRadius: 'inherit',
                        pointerEvents: 'none',
                        mixBlendMode: 'screen'
                      }}
                    />
                  )}
                </>
              )}
            </motion.div>

            {/* 温度显示 */}
            <div style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              background: '#2C3E50',
              color: '#ECF0F1',
              padding: '5px 10px',
              borderRadius: '5px',
              fontSize: '14px',
              fontWeight: 'bold',
              border: '2px solid #1C2833'
            }}>
              {currentTemp}°C
            </div>
          </div>
        </div>

        {/* 加热管动画 */}
        {isBaking && (
          <motion.div
            animate={{
              opacity: [0.3, 0.8, 0.3]
            }}
            transition={{ duration: 1, repeat: Infinity }}
            style={{
              position: 'absolute',
              top: '5px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '200px',
              height: '5px',
              background: 'linear-gradient(to right, #F39C12, #E74C3C, #F39C12)',
              borderRadius: '2px'
            }}
          />
        )}
      </div>

      <div style={{ marginBottom: '20px' }}>
        {/* 温度进度 */}
        <div style={{ marginBottom: '15px' }}>
          <div style={{ color: '#8B4513', fontWeight: 'bold', marginBottom: '5px' }}>
            烤箱温度: {currentTemp}°C / {temperature}°C
          </div>
          <div style={{
            width: '100%',
            height: '15px',
            background: '#BDC3C7',
            borderRadius: '7px',
            overflow: 'hidden'
          }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(currentTemp / temperature) * 100}%` }}
              transition={{ duration: 0.3 }}
              style={{
                height: '100%',
                background: 'linear-gradient(to right, #3498DB, #E74C3C)',
                borderRadius: '7px'
              }}
            />
          </div>
        </div>

        {/* 时间进度 */}
        <div>
          <div style={{ color: '#8B4513', fontWeight: 'bold', marginBottom: '5px' }}>
            烘烤时间: {Math.floor(bakeTime / 60)}分{bakeTime % 60}秒 / {time}分
          </div>
          <div style={{
            width: '100%',
            height: '15px',
            background: '#BDC3C7',
            borderRadius: '7px',
            overflow: 'hidden'
          }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(bakeTime / targetTime) * 100}%` }}
              transition={{ duration: 0.3 }}
              style={{
                height: '100%',
                background: 'linear-gradient(to right, #F1C40F, #F39C12)',
                borderRadius: '7px'
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '20px' }}>
        {!isBaking ? (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={startBaking}
            style={{
              padding: '12px 25px',
              background: 'linear-gradient(to bottom, #C0392B, #A93226)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 'bold',
              fontSize: '16px',
              cursor: 'pointer',
              boxShadow: '0 4px 0 #78281F'
            }}
          >
            {t('craft.bakeInteraction.startBakingButton')}
          </motion.button>
        ) : (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={checkOven}
            style={{
              padding: '12px 25px',
              background: 'linear-gradient(to bottom, #F39C12, #E67E22)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 'bold',
              fontSize: '16px',
              cursor: 'pointer',
              boxShadow: '0 4px 0 #D35400'
            }}
          >
            {t('craft.bakeInteraction.checkBakingStatusButton')}
          </motion.button>
        )}
      </div>

      <div style={{ color: '#7D5D3B', fontSize: '14px', marginBottom: '15px' }}>
        {!isBaking ? t('craft.bakeInteraction.statusNotStarted') :
         !isPreheated ? t('craft.bakeInteraction.statusPreheating') :
         bakeTime < targetTime ? t('craft.bakeInteraction.statusBaking') :
         t('craft.bakeInteraction.statusComplete')}
      </div>

      {bakeTime >= targetTime && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            color: '#27AE60',
            fontWeight: 'bold',
            padding: '10px',
            background: 'rgba(39, 174, 96, 0.1)',
            borderRadius: '8px'
          }}
        >
          ✓ 烘烤完成！花酥色泽金黄，香气扑鼻！
        </motion.div>
      )}
    </div>
  );
};

// 油炸交互组件
const FryInteraction = ({ onComplete, temperature = 160, time = 4 }: {
  onComplete: () => void;
  temperature?: number;
  time?: number;
}) => {
  const { t } = useTranslation();
  const [currentTemp, setCurrentTemp] = useState(25);
  const [fryTime, setFryTime] = useState(0);
  const [color, setColor] = useState('#FFF8DC'); // 花酥初始颜色
  const [isFrying, setIsFrying] = useState(false);
  const [isPreheated, setIsPreheated] = useState(false);
  const [bubbles, setBubbles] = useState<Array<{id: number, x: number, y: number, size: number, speed: number}>>([]);
  const [showNextButton, setShowNextButton] = useState(false); // 显示下一步按钮

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      console.log('🗑️ FryInteraction组件卸载');
      isMountedRef.current = false;
    };
  }, []);

  const targetTime = time * 60; // 转换为秒

  // 生成油泡
  useEffect(() => {
    if (!isFrying) return;

    const bubbleInterval = setInterval(() => {
      setBubbles(prev => {
        const newBubbles = prev.map(bubble => ({
          ...bubble,
          y: bubble.y - bubble.speed,
        })).filter(bubble => bubble.y > -10);

        // 添加新油泡
        if (Math.random() > 0.7 && currentTemp > 100) {
          newBubbles.push({
            id: Date.now() + Math.random(),
            x: Math.random() * 80 + 10, // 10% - 90%
            y: 100,
            size: Math.random() * 8 + 4, // 4px - 12px
            speed: Math.random() * 0.5 + 0.3,
          });
        }

        return newBubbles;
      });
    }, 100);

    return () => {
      clearInterval(bubbleInterval);
    };
  }, [isFrying, currentTemp]);

  useEffect(() => {
    if (!isFrying) return;

    const interval = setInterval(() => {
      setFryTime(prev => {
        const newTime = prev + 1;

        // 温度逐渐升高到目标温度
        if (!isPreheated && currentTemp < temperature) {
          setCurrentTemp(prevTemp => Math.min(prevTemp + 1, temperature));

          if (currentTemp >= temperature - 5) {
            setIsPreheated(true);
          }
        }

        // 油炸过程中颜色变化
        const progress = newTime / targetTime;
        if (progress > 0.8) {
          setColor('#D35400'); // 深棕色（炸过头）
        } else if (progress > 0.6) {
          setColor('#E67E22'); // 橙色（炸好）
        } else if (progress > 0.4) {
          setColor('#F39C12'); // 金黄色（刚好）
        } else if (progress > 0.2) {
          setColor('#F7DC6F'); // 浅黄色（开始上色）
        }

        if (newTime >= targetTime) {
          clearInterval(interval);
          setIsFrying(false);
          console.log('🎯 FryInteraction完成，显示下一步按钮');
          setShowNextButton(true);
        }

        return newTime;
      });
    }, 100);

    return () => {
      console.log('🧹 清理FryInteraction interval');
      clearInterval(interval);
    };
  }, [isFrying, isPreheated, currentTemp, temperature, targetTime]);

  const startFrying = () => {
    if (isFrying) return;
    setIsFrying(true);
  };

  const checkOil = () => {
    if (!isFrying) {
      alert(t('craft.fryInteraction.alertNotStarted'));
      return;
    }

    if (!isPreheated) {
      alert(`油温预热中...当前油温: ${currentTemp}°C / 目标油温: ${temperature}°C`);
    } else {
      const progress = fryTime / targetTime;
      if (progress > 0.8) {
        alert('油炸即将完成！花酥已呈深棕色，请立即捞出。');
      } else if (progress > 0.6) {
        alert('油炸中...花酥已变成金黄色，可以准备捞出了。');
      } else if (progress > 0.4) {
        alert('油炸中...花酥开始上色，变成浅黄色。');
      } else {
        alert('油炸初期，花酥正在油中加热。');
      }
    }
  };

  const handleNext = () => {
    console.log('🚀 用户点击下一步按钮，调用onComplete');
    // 使用setTimeout确保在下一个事件循环中执行，避免组件卸载导致的竞态条件
    setTimeout(() => {
      try {
        console.log('🎯 实际执行onCompleteRef.current');
        onCompleteRef.current();
      } catch (error) {
        console.error('❌ 调用onComplete失败:', error);
      }
    }, 0);
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h3 style={{ color: '#5D2E0A', marginBottom: '20px' }}>
        {t('craft.fryInteraction.title')}
      </h3>
      <p style={{ color: '#7D5D3B', marginBottom: '20px' }}>
        {t('craft.fryInteraction.description', { temperature, time })}
      </p>

      <div style={{ position: 'relative', marginBottom: '20px' }}>
        {/* 油锅 */}
        <div style={{
          width: '250px',
          height: '180px',
          background: 'linear-gradient(to bottom, #8B4513, #A0522D)',
          margin: '0 auto',
          borderRadius: '15px 15px 0 0',
          border: '5px solid #5D2E0A',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 8px 20px rgba(0,0,0,0.3)'
        }}>
          {/* 油 */}
          <div style={{
            width: '100%',
            height: '80%',
            background: isPreheated
              ? `linear-gradient(to bottom, rgba(255, 215, 0, 0.7), rgba(255, 165, 0, 0.8))`
              : `linear-gradient(to bottom, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.5))`,
            position: 'absolute',
            bottom: 0,
            borderRadius: '10px 10px 0 0',
            transition: 'all 1s ease'
          }}>
            {/* 油泡 */}
            {bubbles.map(bubble => (
              <div
                key={bubble.id}
                style={{
                  position: 'absolute',
                  left: `${bubble.x}%`,
                  top: `${bubble.y}%`,
                  width: `${bubble.size}px`,
                  height: `${bubble.size}px`,
                  background: 'radial-gradient(circle, rgba(255, 255, 255, 0.8) 30%, rgba(255, 255, 255, 0.3) 70%)',
                  borderRadius: '50%',
                  filter: 'blur(1px)',
                  zIndex: 1
                }}
              />
            ))}

            {/* 花酥 */}
            <motion.div
              animate={{
                scale: isFrying ? [1, 1.05, 1] : 1,
                y: isFrying ? [0, -5, 0] : 0,
                backgroundColor: color
              }}
              transition={{ duration: 2, repeat: isFrying ? Infinity : 0 }}
              style={{
                width: '80px',
                height: '80px',
                background: color,
                borderRadius: '20%',
                border: '2px solid #8B4513',
                position: 'absolute',
                top: '30%',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 2,
                boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
              }}
            >
              {/* 油炸效果 */}
              {isFrying && Array.from({ length: 2 }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    scale: [0.8, 1.2, 0.8],
                    opacity: [0.3, 0.7, 0.3]
                  }}
                  transition={{
                    duration: 1 + i * 0.3,
                    repeat: Infinity,
                    delay: i * 0.2
                  }}
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    background: 'radial-gradient(circle, rgba(255, 165, 0, 0.4) 0%, transparent 70%)',
                    borderRadius: '20%'
                  }}
                />
              ))}
            </motion.div>
          </div>

          {/* 温度显示 */}
          <div style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            background: '#2C3E50',
            color: '#ECF0F1',
            padding: '5px 10px',
            borderRadius: '5px',
            fontSize: '14px',
            fontWeight: 'bold',
            border: '2px solid #1C2833',
            zIndex: 3
          }}>
            {currentTemp}°C
          </div>

          {/* 锅柄 */}
          <div style={{
            position: 'absolute',
            top: '40%',
            left: '-20px',
            width: '20px',
            height: '40px',
            background: 'linear-gradient(to right, #7F8C8D, #95A5A6)',
            borderRadius: '5px 0 0 5px',
            border: '2px solid #5D6D7E'
          }} />
          <div style={{
            position: 'absolute',
            top: '40%',
            right: '-20px',
            width: '20px',
            height: '40px',
            background: 'linear-gradient(to left, #7F8C8D, #95A5A6)',
            borderRadius: '0 5px 5px 0',
            border: '2px solid #5D6D7E'
          }} />
        </div>

        {/* 加热火焰动画 */}
        {isFrying && (
          <motion.div
            animate={{
              height: [10, 20, 10],
              opacity: [0.5, 0.8, 0.5]
            }}
            transition={{ duration: 0.8, repeat: Infinity }}
            style={{
              position: 'absolute',
              bottom: '-25px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '100px',
              height: '15px',
              background: 'linear-gradient(to top, #E74C3C, #F39C12, #E74C3C)',
              borderRadius: '50% 50% 0 0',
              filter: 'blur(3px)'
            }}
          />
        )}
      </div>

      <div style={{ marginBottom: '20px' }}>
        {/* 温度进度 */}
        <div style={{ marginBottom: '15px' }}>
          <div style={{ color: '#8B4513', fontWeight: 'bold', marginBottom: '5px' }}>
            油温: {currentTemp}°C / {temperature}°C
          </div>
          <div style={{
            width: '100%',
            height: '15px',
            background: '#BDC3C7',
            borderRadius: '7px',
            overflow: 'hidden'
          }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(currentTemp / temperature) * 100}%` }}
              transition={{ duration: 0.3 }}
              style={{
                height: '100%',
                background: 'linear-gradient(to right, #3498DB, #E74C3C)',
                borderRadius: '7px'
              }}
            />
          </div>
        </div>

        {/* 时间进度 */}
        <div>
          <div style={{ color: '#8B4513', fontWeight: 'bold', marginBottom: '5px' }}>
            油炸时间: {Math.floor(fryTime / 60)}分{fryTime % 60}秒 / {time}分
          </div>
          <div style={{
            width: '100%',
            height: '15px',
            background: '#BDC3C7',
            borderRadius: '7px',
            overflow: 'hidden'
          }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(fryTime / targetTime) * 100}%` }}
              transition={{ duration: 0.3 }}
              style={{
                height: '100%',
                background: 'linear-gradient(to right, #F1C40F, #F39C12)',
                borderRadius: '7px'
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '20px' }}>
        {!isFrying ? (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={startFrying}
            style={{
              padding: '12px 25px',
              background: 'linear-gradient(to bottom, #C0392B, #A93226)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 'bold',
              fontSize: '16px',
              cursor: 'pointer',
              boxShadow: '0 4px 0 #78281F'
            }}
          >
            {t('craft.fryInteraction.startFryingButton')}
          </motion.button>
        ) : (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={checkOil}
            style={{
              padding: '12px 25px',
              background: 'linear-gradient(to bottom, #F39C12, #E67E22)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 'bold',
              fontSize: '16px',
              cursor: 'pointer',
              boxShadow: '0 4px 0 #D35400'
            }}
          >
            检查油炸状态
          </motion.button>
        )}
      </div>

      <div style={{ color: '#7D5D3B', fontSize: '14px', marginBottom: '15px' }}>
        {!isFrying ? t('craft.fryInteraction.statusNotStarted') :
         !isPreheated ? t('craft.fryInteraction.statusPreheating') :
         fryTime < targetTime ? t('craft.fryInteraction.statusFrying') :
         t('craft.fryInteraction.statusComplete')}
      </div>

      {showNextButton && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            color: '#27AE60',
            fontWeight: 'bold',
            padding: '15px',
            background: 'rgba(39, 174, 96, 0.1)',
            borderRadius: '10px',
            textAlign: 'center'
          }}
        >
          <div style={{ marginBottom: '10px' }}>
            {t('craft.fryInteraction.completionMessage')}
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleNext}
            style={{
              padding: '12px 30px',
              background: 'linear-gradient(to bottom, #27AE60, #2ECC71)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 0 #219653'
            }}
          >
            {t('craft.fryInteraction.nextStepButton')}
          </motion.button>
        </motion.div>
      )}
    </div>
  );
};

// 兰花酥装饰交互组件 - 撒白糖和红丝
const OrchidDecorateInteraction = ({ onComplete }: { onComplete: () => void }) => {
  const { t } = useTranslation();
  const [decorations, setDecorations] = useState<Array<{ type: 'sugar' | 'redSilk'; x: number; y: number }>>([]);
  const [selectedDecoration, setSelectedDecoration] = useState<'sugar' | 'redSilk'>('sugar');
  const [showCompletion, setShowCompletion] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      console.log('🗑️ OrchidDecorateInteraction组件卸载');
      isMountedRef.current = false;
    };
  }, []);

  // 装饰类型定义
  const decorationTypes = [
    { id: 'sugar', name: '白糖', emoji: '⚪', color: '#FFFFFF', description: '均匀撒在花酥表面' },
    { id: 'redSilk', name: '红丝', emoji: '🔴', color: '#C0392B', description: '点缀在白糖之上' }
  ];

  // 检查是否完成装饰
  useEffect(() => {
    const sugarCount = decorations.filter(d => d.type === 'sugar').length;
    const redSilkCount = decorations.filter(d => d.type === 'redSilk').length;

    console.log('🔍 兰花酥装饰进度检查: 白糖', sugarCount, '/5, 红丝', redSilkCount, '/3');

    // 完成条件：至少5个白糖和3个红丝（与原独立组件保持一致）
    if (sugarCount >= 5 && redSilkCount >= 3 && !showCompletion) {
      console.log('🎯 兰花酥装饰完成条件满足，显示完成提示');
      setShowCompletion(true);
      console.log('🎯 兰花酥装饰完成，等待用户确认');
    } else if (sugarCount >= 5 || redSilkCount >= 3) {
      console.log('📊 部分条件满足: 白糖', sugarCount >= 5, '红丝', redSilkCount >= 3);
    }
  }, [decorations, showCompletion]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newDecoration = {
      type: selectedDecoration,
      x,
      y
    };

    setDecorations(prev => [...prev, newDecoration]);
  };

  const handleComplete = () => {
    console.log('🎯 用户确认装饰完成，调用onComplete');
    console.log('🎯 当前装饰状态: 白糖', sugarCount, '/5, 红丝', redSilkCount, '/3');

    // 防止重复点击
    if (isCompleting) {
      console.warn('⚠️ 正在完成中，请勿重复点击');
      return;
    }

    setIsCompleting(true);

    // 先显示完成状态
    console.log('🎯 设置showCompletion为false');
    setShowCompletion(false); // 隐藏完成按钮，防止再次点击

    // 立即记录onCompleteRef状态
    console.log('🎯 onCompleteRef.current状态:', onCompleteRef.current ? '已设置' : '未设置');
    console.log('🎯 isMountedRef.current状态:', isMountedRef.current);
    console.log('🎯 父组件onComplete函数:', onComplete?.toString().slice(0, 100) + '...');

    // 立即执行onComplete回调，避免组件卸载导致的调用失败
    try {
      console.log('🎯 立即开始执行onComplete回调...');
      console.log('🎯 当前isMountedRef.current:', isMountedRef.current);
      console.log('🎯 当前onCompleteRef.current:', onCompleteRef.current ? '有效' : '无效');

      if (onCompleteRef.current) {
        console.log('🎯 实际执行onCompleteRef.current()');
        onCompleteRef.current();
        console.log('✅ onComplete回调执行成功');

        // 注意：调用onComplete后，组件可能会被父组件卸载
        // 所以不再设置状态，因为组件可能已经不存在
      } else {
        console.warn('⚠️ onComplete不存在，跳过调用');
        // 重置状态允许重试
        setIsCompleting(false);
        setShowCompletion(true); // 重新显示完成按钮
      }
    } catch (error) {
      console.error('❌ 调用onComplete失败:', error);
      console.error('❌ 错误详情:', error);
      // 出错时重置状态，允许用户重试
      setIsCompleting(false);
      setShowCompletion(true); // 重新显示完成按钮
    }
  };

  const sugarCount = decorations.filter(d => d.type === 'sugar').length;
  const redSilkCount = decorations.filter(d => d.type === 'redSilk').length;
  const totalCount = decorations.length;

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h3 style={{ color: '#5D2E0A', marginBottom: '20px' }}>装饰点缀 · 兰花酥</h3>
      <p style={{ color: '#7D5D3B', marginBottom: '20px' }}>
        平摆在盘内先撒上白糖，再撒上点红丝即可。<br/>
        撒糖要均匀，红丝点缀要美观。
      </p>

      {/* 装饰材料选择 */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '15px',
        marginBottom: '20px',
        flexWrap: 'wrap'
      }}>
        {decorationTypes.map(decoration => (
          <motion.button
            key={decoration.id}
            whileTap={{ scale: 0.9 }}
            onClick={() => setSelectedDecoration(decoration.id as 'sugar' | 'redSilk')}
            style={{
              padding: '12px 20px',
              background: selectedDecoration === decoration.id ? '#8B4513' : '#E8C28B',
              color: selectedDecoration === decoration.id ? 'white' : '#5D2E0A',
              border: `3px solid ${selectedDecoration === decoration.id ? '#5D2E0A' : '#8B4513'}`,
              borderRadius: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontWeight: 'bold',
              flexDirection: 'column',
              minWidth: '120px'
            }}
          >
            <span style={{ fontSize: '28px' }}>{decoration.emoji}</span>
            <div>
              <div style={{ fontSize: '16px' }}>{decoration.name}</div>
              <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
                {decoration.description}
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* 装饰画布 - 花酥盘子 */}
      <div
        onClick={handleCanvasClick}
        style={{
          width: '250px',
          height: '250px',
          background: 'linear-gradient(135deg, #FFF8E1, #FFE4B5)',
          borderRadius: '20px',
          margin: '0 auto 20px',
          position: 'relative',
          cursor: 'pointer',
          border: '4px solid #8B4513',
          overflow: 'hidden',
          boxShadow: '0 10px 25px rgba(139, 69, 19, 0.3)'
        }}
      >
        {/* 盘子纹理 */}
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          right: '10px',
          bottom: '10px',
          border: '2px solid #E8C28B',
          borderRadius: '15px',
          pointerEvents: 'none'
        }} />

        {/* 花酥 */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '120px',
          height: '120px',
          background: '#FFE4B5',
          borderRadius: '30%',
          border: '3px solid #8B4513',
          boxShadow: 'inset 0 0 15px rgba(139, 69, 19, 0.3), 0 4px 10px rgba(0,0,0,0.2)',
          zIndex: 1
        }} />

        {/* 已添加的装饰 */}
        {decorations.map((decoration, index) => {
          const decType = decorationTypes.find(d => d.id === decoration.type);
          return (
            <motion.div
              key={index}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              style={{
                position: 'absolute',
                left: `${decoration.x}%`,
                top: `${decoration.y}%`,
                transform: 'translate(-50%, -50%)',
                fontSize: decoration.type === 'sugar' ? '20px' : '24px',
                filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.3))',
                zIndex: 2,
                pointerEvents: 'none'
              }}
            >
              {decType?.emoji}
            </motion.div>
          );
        })}

        {/* 当前选择的装饰预览 */}
        <div style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          opacity: 0.3,
          zIndex: 0
        }}>
          <div style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: '50px'
          }}>
            {decorationTypes.find(d => d.id === selectedDecoration)?.emoji}
          </div>
        </div>
      </div>

      {/* 装饰进度 */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* 白糖进度 */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
              <div style={{ color: '#5D2E0A', fontWeight: 'bold' }}>
                <span style={{ color: '#7F8C8D' }}>⚪</span> 白糖: {sugarCount}/5
              </div>
              <div style={{ color: sugarCount >= 5 ? '#27AE60' : '#E74C3C', fontSize: '14px', fontWeight: 'bold' }}>
                {sugarCount >= 5 ? '✓ 完成' : '还需' + (5 - sugarCount) + '个'}
              </div>
            </div>
            <div style={{
              width: '100%',
              height: '12px',
              background: '#BDC3C7',
              borderRadius: '6px',
              overflow: 'hidden'
            }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(sugarCount / 5) * 100}%` }}
                transition={{ duration: 0.3 }}
                style={{
                  height: '100%',
                  background: 'linear-gradient(to right, #ECF0F1, #BDC3C7)',
                  borderRadius: '6px'
                }}
              />
            </div>
          </div>

          {/* 红丝进度 */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
              <div style={{ color: '#5D2E0A', fontWeight: 'bold' }}>
                <span style={{ color: '#C0392B' }}>🔴</span> 红丝: {redSilkCount}/3
              </div>
              <div style={{ color: redSilkCount >= 3 ? '#27AE60' : '#E74C3C', fontSize: '14px', fontWeight: 'bold' }}>
                {redSilkCount >= 3 ? '✓ 完成' : '还需' + (3 - redSilkCount) + '个'}
              </div>
            </div>
            <div style={{
              width: '100%',
              height: '12px',
              background: '#BDC3C7',
              borderRadius: '6px',
              overflow: 'hidden'
            }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(redSilkCount / 3) * 100}%` }}
                transition={{ duration: 0.3 }}
                style={{
                  height: '100%',
                  background: 'linear-gradient(to right, #F1948A, #C0392B)',
                  borderRadius: '6px'
                }}
              />
            </div>
          </div>
        </div>

        <div style={{ color: '#7D5D3B', fontSize: '14px', marginTop: '15px' }}>
          当前选择: {decorationTypes.find(d => d.id === selectedDecoration)?.name}
          <br/>
          点击花酥或盘子区域撒{selectedDecoration === 'sugar' ? '白糖' : '红丝'}
        </div>
      </div>

      {/* 装饰完成提示和按钮 */}
      {showCompletion && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'linear-gradient(135deg, rgba(39, 174, 96, 0.1), rgba(46, 204, 113, 0.1))',
            borderRadius: '12px',
            padding: '20px',
            border: '2px solid #27AE60',
            marginBottom: '20px'
          }}
        >
          <div style={{ color: '#27AE60', fontWeight: 'bold', fontSize: '18px', marginBottom: '10px' }}>
            ✨ 装饰完成！
          </div>
          <p style={{ color: '#7D5D3B', marginBottom: '15px' }}>
            白糖和红丝均已撒好，兰花酥装饰完成！<br/>
            点击下方按钮完成制作。
          </p>
          <motion.button
            whileTap={isCompleting ? undefined : { scale: 0.95 }}
            onClick={isCompleting ? undefined : handleComplete}
            disabled={isCompleting}
            style={{
              padding: '14px 35px',
              background: isCompleting
                ? 'linear-gradient(to bottom, #95A5A6, #7F8C8D)'
                : 'linear-gradient(to bottom, #27AE60, #2ECC71)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: isCompleting ? 'not-allowed' : 'pointer',
              boxShadow: isCompleting ? '0 4px 0 #6C7A7A' : '0 4px 0 #219653',
              opacity: isCompleting ? 0.7 : 1
            }}
          >
            {isCompleting ? '正在完成...' : '完成装饰'}
          </motion.button>
        </motion.div>
      )}

      {/* 装饰要点 */}
      <div style={{
        marginTop: '25px',
        padding: '15px',
        background: 'rgba(139, 69, 19, 0.05)',
        borderRadius: '12px',
        border: '1px solid #E8C28B'
      }}>
        <h4 style={{ color: '#5D2E0A', marginBottom: '8px', fontSize: '16px' }}>
          🎨 兰花酥装饰要点
        </h4>
        <ul style={{ color: '#7D5D3B', fontSize: '13px', paddingLeft: '20px', margin: 0, lineHeight: '1.5' }}>
          <li>先撒白糖，均匀分布在花酥表面和周围</li>
          <li>再撒红丝，点缀在白糖之上，形成对比</li>
          <li>红丝用量要适中，起到画龙点睛的作用</li>
          <li>整体布局要美观，体现兰花酥的高雅气质</li>
        </ul>
      </div>
    </div>
  );
};

// 主交互步骤组件
const InteractiveStep = ({
  step,
  onComplete,
  challengeMode = false
}: {
  step: FlowerCakeStep;
  onComplete: () => void;
  challengeMode?: boolean;
}) => {

  const { t } = useTranslation();
  // 解析步骤ID，获取花酥类型ID和步骤编号
  const [flowerId, stepNum] = step.id.split('-');
  const onCompleteRef = useRef(onComplete);
  const isMountedRef = useRef(true);

  // 保持onCompleteRef最新 - 同步更新
  onCompleteRef.current = onComplete;

  useEffect(() => {
    return () => {
      console.log('🗑️ InteractiveStep组件卸载');
      isMountedRef.current = false;
    };
  }, []);

  // 渲染不同的交互组件
  const renderInteraction = () => {
    // 安全检查：确保step存在
    if (!step) {
      console.error('❌ InteractiveStep: step为undefined或null');
      return (
        <div style={{
          padding: '40px 20px',
          textAlign: 'center',
          background: 'rgba(231, 76, 60, 0.1)',
          borderRadius: '12px',
          border: '2px dashed #E74C3C'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
          <h3 style={{ color: '#C0392B', marginBottom: '8px' }}>步骤数据错误</h3>
          <p style={{ color: '#7D5D3B' }}>步骤数据不存在，请返回重新开始制作。</p>
        </div>
      );
    }

    console.log('🔧 renderInteraction调用:', step.actionType);

    // 如果有自定义交互组件，优先使用
    if (step.interactionComponent) {
      console.log('🎨 使用自定义交互组件:', step.interactionComponent);
      switch (step.interactionComponent) {
        case 'DualRecipeInteraction':
          return <DualRecipeInteraction onComplete={onComplete} />;
        case 'OrchidShapeInteraction':
          return <OrchidShapeInteraction onComplete={onComplete} />;
        case 'OrchidDecorateInteraction':
          return <OrchidDecorateInteraction onComplete={onComplete} />;
        case 'ChrysanthemumCutInteraction':
          return <ChrysanthemumCutInteraction onComplete={onComplete} />;
        case 'ChrysanthemumTwistInteraction':
          return <ChrysanthemumTwistInteraction onComplete={onComplete} />;
        case 'FillInteraction':
          return <FillInteraction onComplete={onComplete} />;
        // 可以添加更多自定义组件映射
        default:
          console.warn('⚠️ 未知的自定义交互组件:', step.interactionComponent);
      }
    }

    switch (step.actionType) {
      case 'knead':
        console.log('🔄 渲染KneadDoughInteraction');
        return <KneadDoughInteraction onComplete={onComplete} />;
      case 'prepare':
        console.log('🔍 检查prepare步骤:', step.description);
        console.log('🔍 是否包含"醒发":', step.description.includes('醒发'));
        console.log('🔍 是否包含"发酵":', step.description.includes('发酵'));
        // 根据步骤描述判断是否醒发步骤
        if (step.description.includes('醒发') || step.description.includes('发酵')) {
          console.log('🌱 检测到醒发步骤，渲染FermentInteraction');
          console.log('🌱 传递给FermentInteraction的onComplete:', onComplete.toString().slice(0, 100) + '...');
          console.log('🌱 onComplete来源:', new Error().stack?.split('\n').slice(1, 3).join(' -> '));
          return <FermentInteraction onComplete={onComplete} />;
        } else {
          console.log('📝 普通准备步骤，渲染简单交互，步骤标题:', step.title, '步骤ID:', step.id);
          console.log('📝 onComplete函数:', onComplete.toString().slice(0, 80) + '...');
          // 其他准备步骤使用简单交互
          return (
            <div style={{ textAlign: 'center', padding: '30px 20px' }}>
              <h3 style={{ color: '#5D2E0A', marginBottom: '15px' }}>{t(`flowerCakeSteps.${flowerId}.${stepNum}.title`)}</h3>
              <p style={{ color: '#7D5D3B', marginBottom: '20px', lineHeight: '1.5' }}>{t(`flowerCakeSteps.${flowerId}.${stepNum}.description`)}</p>

              {/* 制作油酥动画插画 */}
              {step.title.includes('油酥') && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  style={{
                    width: '120px',
                    height: '120px',
                    margin: '0 auto 25px',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {/* 碗 */}
                  <div style={{
                    position: 'absolute',
                    width: '100%',
                    height: '60%',
                    bottom: '0',
                    background: 'radial-gradient(circle at 50% 0%, #F5F5F5, #E0E0E0)',
                    borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                    border: '3px solid #8B4513',
                    boxShadow: 'inset 0 5px 10px rgba(0,0,0,0.1), 0 4px 8px rgba(139, 69, 19, 0.2)',
                    zIndex: 1
                  }} />

                  {/* 面粉 */}
                  <motion.div
                    animate={{
                      y: [0, -10, 0],
                      scale: [1, 1.1, 1],
                      opacity: [0.8, 1, 0.8]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                    style={{
                      position: 'absolute',
                      width: '40px',
                      height: '40px',
                      background: 'radial-gradient(circle, #FFFFFF 30%, #F5F5F5 70%)',
                      borderRadius: '50%',
                      top: '20%',
                      left: '30%',
                      zIndex: 2,
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}
                  />

                  {/* 猪油 */}
                  <motion.div
                    animate={{
                      y: [0, -5, 0],
                      scale: [1, 1.05, 1],
                      opacity: [0.8, 1, 0.8]
                    }}
                    transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
                    style={{
                      position: 'absolute',
                      width: '35px',
                      height: '35px',
                      background: 'radial-gradient(circle, #FFE4B5 30%, #F5DEB3 70%)',
                      borderRadius: '50%',
                      top: '25%',
                      right: '30%',
                      zIndex: 2,
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}
                  />

                  {/* 混合效果 */}
                  <motion.div
                    animate={{
                      rotate: [0, 360],
                      scale: [0.5, 1, 0.5]
                    }}
                    transition={{ duration: 4, repeat: Infinity }}
                    style={{
                      position: 'absolute',
                      width: '50px',
                      height: '50px',
                      background: 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)',
                      borderRadius: '50%',
                      top: '30%',
                      left: '35%',
                      zIndex: 3,
                      filter: 'blur(2px)'
                    }}
                  />

                  {/* 油酥面团 */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1, 1] }}
                    transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                    style={{
                      position: 'absolute',
                      width: '50px',
                      height: '50px',
                      background: 'radial-gradient(circle, #FFEBCD 30%, #F5DEB3 70%)',
                      borderRadius: '50%',
                      top: '40%',
                      left: '35%',
                      zIndex: 4,
                      boxShadow: '0 3px 6px rgba(0,0,0,0.2)',
                      border: '2px solid #8B4513'
                    }}
                  />
                </motion.div>
              )}

              {step.tips && step.tips.length > 0 && (
                <div style={{
                  background: 'rgba(255, 253, 231, 0.7)',
                  padding: '15px',
                  borderRadius: '10px',
                  marginBottom: '20px',
                  border: '1px solid #E8C28B'
                }}>
                  <div style={{ color: '#8B4513', fontWeight: 'bold', marginBottom: '8px' }}>制作要点：</div>
                  <ul style={{ margin: 0, paddingLeft: '20px', color: '#5D2E0A', fontSize: '14px' }}>
                    {t(`flowerCakeSteps.${flowerId}.${stepNum}.tips`, { returnObjects: true }).map((tip, index) => (
                      <li key={index} style={{ marginBottom: '5px' }}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  console.log('✅ 普通准备步骤完成按钮点击，步骤标题:', step.title, '步骤ID:', step.id);
                  console.log('✅ onCompleteRef.current:', onCompleteRef.current !== null && onCompleteRef.current !== undefined ? '已设置' : '未设置');
                  try {
                    console.log('✅ 正在调用onCompleteRef.current()...');
                    onCompleteRef.current();
                    console.log('✅ onCompleteRef.current()调用成功');
                  } catch (error) {
                    console.error('❌ 调用onComplete失败:', error);
                  }
                }}
                style={{
                  padding: '15px 40px',
                  background: 'linear-gradient(135deg, #C0392B, #E74C3C, #C0392B)',
                  color: '#FFF8E1',
                  border: 'none',
                  borderRadius: '15px',
                  fontWeight: 'bold',
                  fontSize: '18px',
                  cursor: 'pointer',
                  boxShadow: '0 6px 0 #78281F, 0 8px 20px rgba(192, 57, 43, 0.3)',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.3)',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.3s ease'
                }}
                whileHover={{ scale: 1.05, boxShadow: '0 8px 0 #78281F, 0 12px 25px rgba(192, 57, 43, 0.4)' }}
                animate={{ background: ['linear-gradient(135deg, #C0392B, #E74C3C, #C0392B)', 'linear-gradient(135deg, #E74C3C, #C0392B, #E74C3C)', 'linear-gradient(135deg, #C0392B, #E74C3C, #C0392B)'] }}
                transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
              >
                准备完成
                {/* 按钮光泽效果 */}
                <motion.div
                  style={{
                    position: 'absolute',
                    top: '0',
                    left: '-100%',
                    width: '50%',
                    height: '100%',
                    background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
                    transform: 'skewX(-20deg)'
                  }}
                  animate={{ left: ['-100%', '200%'] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                />
              </motion.button>
            </div>
          );
        }
      case 'roll':
        console.log('🔄 渲染RollDoughInteraction');
        // 检查是否为兰花酥的开酥步骤（lanhua-2）
        const isLanhuaRoll = step.id === 'lanhua-2';
        console.log('🌼 是否为兰花酥开酥步骤:', isLanhuaRoll, '步骤ID:', step.id);
        return <RollDoughInteraction onComplete={onComplete} isLanhua={isLanhuaRoll} showFold={true} />;
      case 'cut':
        console.log('✂️ 渲染CutDoughInteraction');
        // 根据步骤描述确定切割模式
        let pattern: 'cross' | 'star' | 'flower' | 'free' | 'lanhua' = 'cross';
        if (step.description.includes('花瓣')) pattern = 'flower';
        if (step.description.includes('星形')) pattern = 'star';
        // 兰花酥切割步骤使用兰花模式（lanhua-3）
        if (step.id === 'lanhua-3') pattern = 'lanhua';
        console.log('📐 切割模式:', pattern);
        // 兰花酥需要3刀切割（三刀六瓣）
        const cuts = step.id === 'lanhua-3' ? 3 : undefined;
        return <CutDoughInteraction onComplete={onComplete} pattern={pattern} targetCuts={cuts} challengeMode={challengeMode} />;
      case 'fold':
        console.log('🔄 渲染fold步骤(使用FoldInteraction)');
        return <FoldInteraction onComplete={onComplete} />;
      case 'layer_fold':
        console.log('🔄 渲染layer_fold步骤(使用LayerFoldInteraction)');
        return <LayerFoldInteraction onComplete={onComplete} />;
      case 'fill':
        console.log('🥟 渲染fill步骤(使用FillInteraction)');
        // 检查是否为兰花酥的包馅步骤（注意：兰花酥没有包馅步骤）
        const isLanhuaFill = false; // 兰花酥没有包馅步骤
        console.log('🌼 是否为兰花酥包馅步骤:', isLanhuaFill, '步骤ID:', step.id);
        return <FillInteraction onComplete={onComplete} isLanhua={isLanhuaFill} />;
      case 'decorate':
        console.log('🎨 渲染DecorateInteraction');
        // 检查是否为兰花酥装饰步骤（lanhua-6）
        const isLanhuaDecorate = step.id === 'lanhua-6';
        console.log('🌼 是否为兰花酥装饰步骤:', isLanhuaDecorate, '步骤ID:', step.id);
        if (isLanhuaDecorate) {
          console.log('🎨 使用OrchidDecorateInteraction组件');
          return <OrchidDecorateInteraction onComplete={onComplete} />;
        }
        return <DecorateInteraction onComplete={onComplete} />;
      case 'bake':
        console.log('🔥 渲染烘烤步骤，step.id:', step.id);
        const temp = step.description.match(/(\d+)℃/) || step.description.match(/(\d+)°C/);
        const time = step.description.match(/(\d+)分钟/);
        console.log('🌡️ 烘烤参数: temp:', temp?.[1], 'time:', time?.[1]);

        // 检查是否为菊花酥的刷蛋液烘烤步骤 (juhua-5)
        const isJuhuaEggWashBake = step.id === 'juhua-5';
        console.log('🌼 是否为菊花酥刷蛋液烘烤步骤:', isJuhuaEggWashBake, '步骤ID:', step.id);

        if (isJuhuaEggWashBake) {
          console.log('🥚 使用EggWashBakeInteraction组件');
          return <EggWashBakeInteraction onComplete={onComplete} />;
        }

        // 检查是否为兰花酥的烘烤步骤（兰花酥没有烘烤步骤，只有油炸）
        const isLanhuaBake = false;
        console.log('🌼 是否为兰花酥烘烤步骤:', isLanhuaBake);
        return <BakeInteraction
          onComplete={onComplete}
          temperature={temp ? parseInt(temp[1]) : 180}
          time={time ? parseInt(time[1]) : 20}
          isLanhua={isLanhuaBake}
        />;
      case 'fry':
        console.log('🍳 渲染fry步骤(使用FryInteraction)');
        // 解析油炸温度和时间
        let fryTemp = 160; // 默认四成热
        let fryTime = 4; // 默认4分钟

        if (step.description.includes('四成热')) {
          fryTemp = 160;
        } else if (step.description.includes('五成热')) {
          fryTemp = 200;
        } else if (step.description.includes('六成热')) {
          fryTemp = 240;
        }

        // 从步骤时长计算时间（秒转分钟，限制在1-5分钟）
        if (step.duration) {
          fryTime = Math.max(1, Math.min(5, Math.floor(step.duration / 60)));
        }

        console.log('🍳 油炸参数: 温度', fryTemp, '°C, 时间', fryTime, '分钟');
        console.log('🍳 步骤描述:', step.description);

        return <FryInteraction
          onComplete={onComplete}
          temperature={fryTemp}
          time={fryTime}
        />;
      case 'steam':
        console.log('♨️ 渲染steam步骤(使用FermentInteraction)');
        // 蒸制组件（简化版）
        return <FermentInteraction onComplete={onComplete} />;
      default:
        console.log('❓ 未知actionType:', step.actionType);
        return (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <h3>{t(`flowerCakeSteps.${flowerId}.${stepNum}.title`)}</h3>
            <p>{t(`flowerCakeSteps.${flowerId}.${stepNum}.description`)}</p>
            <button onClick={onComplete}>完成此步骤</button>
          </div>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      style={{
        background: 'linear-gradient(135deg, #FFF8E1, #FFE4B5)',
        borderRadius: '16px',
        border: '2px solid #8B4513',
        marginBottom: '15px',
        boxShadow: '0 4px 12px rgba(139, 69, 19, 0.1)',
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      {/* 中式纹样背景底纹 */}
      <div style={{
        position: 'absolute',
        top: '0',
        left: '0',
        right: '0',
        bottom: '0',
        backgroundImage: `
          radial-gradient(circle at 20% 80%, rgba(192, 57, 43, 0.03) 2px, transparent 2px),
          radial-gradient(circle at 40% 20%, rgba(139, 69, 19, 0.03) 2px, transparent 2px),
          radial-gradient(circle at 80% 50%, rgba(241, 196, 15, 0.03) 2px, transparent 2px),
          radial-gradient(circle at 60% 70%, rgba(192, 57, 43, 0.03) 2px, transparent 2px)
        `,
        backgroundSize: '80px 80px, 100px 100px, 120px 120px, 90px 90px',
        opacity: 0.6,
        pointerEvents: 'none',
        zIndex: 0,
        borderRadius: '16px'
      }} />

      {/* 步骤标题和描述 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        style={{
          padding: '20px 20px 10px 20px',
          background: 'linear-gradient(to right, #C0392B, #E74C3C)',
          color: '#F1C40F',
          borderBottom: '2px solid #8B4513',
          boxShadow: '0 4px 8px rgba(139, 69, 19, 0.2)',
          position: 'relative',
          zIndex: 1
        }}
      >
        <h3 style={{ margin: 0, fontSize: '18px', textShadow: '1px 1px 2px rgba(0,0,0,0.3)' }}>{t(`flowerCakeSteps.${flowerId}.${stepNum}.title`)}</h3>
        <p style={{ margin: '5px 0 0 0', fontSize: '14px', opacity: 0.9, color: '#FFE4B5' }}>{t(`flowerCakeSteps.${flowerId}.${stepNum}.description`)}</p>
      </motion.div>

      {/* 交互内容 */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        style={{ position: 'relative', zIndex: 1 }}
      >
        {renderInteraction()}
      </motion.div>

      {/* 制作要点 */}
      {step?.tips && step.tips.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          style={{
            padding: '15px 20px',
            background: 'linear-gradient(135deg, rgba(255, 253, 231, 0.9), rgba(255, 248, 225, 0.8))',
            borderTop: '2px solid #8B4513',
            borderBottomLeftRadius: '16px',
            borderBottomRightRadius: '16px',
            position: 'relative',
            zIndex: 1
          }}
        >
          <div style={{ color: '#5D2E0A', fontWeight: 'bold', marginBottom: '10px', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#C0392B' }}>📝</span> 制作要点
          </div>
          <ul style={{ margin: 0, paddingLeft: '0px', color: '#5D2E0A', fontSize: '14px', listStyle: 'none' }}>
            {t(`flowerCakeSteps.${flowerId}.${stepNum}.tips`, { returnObjects: true }).map((tip, index) => (
              <motion.li
                key={index}
                whileTap={{ scale: 1.02 }}
                whileHover={{ scale: 1.01 }}
                style={{
                  padding: '10px 15px',
                  marginBottom: '8px',
                  background: 'rgba(255, 255, 255, 0.7)',
                  borderRadius: '10px',
                  borderLeft: '4px solid #C0392B',
                  boxShadow: '0 2px 4px rgba(139, 69, 19, 0.1)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onClick={() => {
                  // 点击反馈效果，可以添加自定义动画
                  console.log('点击要点:', tip);
                }}
              >
                {tip}
              </motion.li>
            ))}
          </ul>
        </motion.div>
      )}
    </motion.div>
  );
};

export default InteractiveStep;