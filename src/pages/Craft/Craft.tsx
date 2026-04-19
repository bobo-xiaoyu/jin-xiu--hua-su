import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FLOWER_CAKE_TYPES, type FlowerCakeType } from '../../data/flowerCakeTypes';
import { useGameStore } from '../../store/useGameStore';
import InteractiveStep from '../../components/Craft/InteractiveStep';


// 花酥选择组件
const FlowerCakeSelection = ({ onSelect }: { onSelect: (type: FlowerCakeType) => void }) => {
  const { t } = useTranslation();
  return (
    <div style={{
      padding: '20px',
      height: '100%',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <h2 style={{
        textAlign: 'center',
        color: '#5D2E0A',
        marginBottom: '25px',
        fontSize: '24px',
        textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
      }}>
        {t('craft.selection.title')}
      </h2>

      <div style={{ display: 'grid', gap: '15px' }}>
        {FLOWER_CAKE_TYPES.map((type) => (
          <motion.div
            key={type.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(type)}
            style={{
              padding: '20px',
              background: 'linear-gradient(135deg, #FDF5E6, #F9F3E5)',
              borderRadius: '16px',
              border: '2px solid #E8C28B',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(139, 69, 19, 0.1)',
              display: 'flex',
              alignItems: 'center',
              gap: '15px'
            }}
          >
            <div style={{
              width: '60px',
              height: '60px',
              background: '#FFE4B5',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              border: '2px solid #8B4513'
            }}>
              {type.icon}
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                <h3 style={{ margin: 0, color: '#5D2E0A', fontSize: '18px' }}>{t(`flowerCakes.${type.id}.name`)}</h3>
                <div style={{
                  fontSize: '12px',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  background: type.difficulty === 1 ? '#27AE60' :
                            type.difficulty === 2 ? '#F39C12' :
                            '#C0392B',
                  color: 'white'
                }}>
                  {type.difficulty === 1 ? t('craft.selection.difficulty.easy') : type.difficulty === 2 ? t('craft.selection.difficulty.medium') : t('craft.selection.difficulty.hard')}
                </div>
              </div>

              <p style={{ color: '#7D5D3B', fontSize: '14px', marginBottom: '8px', lineHeight: '1.4' }}>
                {t(`flowerCakes.${type.id}.description`)}
              </p>

              <div style={{ color: '#8B4513', fontSize: '12px', fontWeight: 'bold' }}>
                {t(`flowerCakes.${type.id}.culturalMeaning`)}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div style={{
        marginTop: '25px',
        padding: '15px',
        background: 'rgba(139, 69, 19, 0.05)',
        borderRadius: '12px',
        border: '1px dashed #8B4513'
      }}>
        <h4 style={{ color: '#5D2E0A', marginBottom: '8px', fontSize: '16px' }}>{t('craft.selection.instructions.title')}</h4>
        <p style={{ color: '#7D5D3B', fontSize: '14px', lineHeight: '1.5', margin: 0 }}>
          {t('craft.selection.instructions.description')}
        </p>
      </div>
    </div>
  );
};

// 制作过程组件
const CraftingProcess = ({
  cakeType,
  onBack,
  onComplete
}: {
  cakeType: FlowerCakeType;
  onBack: () => void;
  onComplete: () => void;
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isCrafting, setIsCrafting] = useState(false);
  const [showFryConfirm, setShowFryConfirm] = useState(false);
  const { t } = useTranslation();
  const addToBackpack = useGameStore(state => state.addToBackpack);
  const isMountedRef = useRef(true);

  // 监听showFryConfirm状态变化
  useEffect(() => {
    console.log('🎯 showFryConfirm状态变化:', showFryConfirm);
  }, [showFryConfirm]);

  useEffect(() => {
    console.log('🏗️ CraftingProcess组件挂载，初始状态:', {
      currentStep,
      步骤总数: cakeType.steps.length,
      第一步ID: cakeType.steps[0]?.id,
      第二步ID: cakeType.steps[1]?.id,
      第三步ID: cakeType.steps[2]?.id,
      所有步骤: cakeType.steps.map(s => s.id)
    });
    return () => {
      console.log('🗑️ CraftingProcess组件卸载');
      isMountedRef.current = false;
    };
  }, []);

  const currentStepData = cakeType.steps[currentStep];

  // 同步调试日志
  console.log('🔍 CraftingProcess步骤数据同步:', {
    当前步骤索引: currentStep,
    步骤总数: cakeType.steps.length,
    步骤ID: currentStepData?.id,
    步骤标题: currentStepData?.title,
    步骤类型: currentStepData?.actionType,
    交互组件: currentStepData?.interactionComponent,
    步骤对象: currentStepData
  });

  // 调试日志：记录当前步骤信息
  useEffect(() => {
    console.log('🔍 CraftingProcess步骤更新:', {
      当前步骤索引: currentStep,
      步骤总数: cakeType.steps.length,
      步骤ID: currentStepData?.id,
      步骤标题: currentStepData?.title,
      步骤类型: currentStepData?.actionType,
      交互组件: currentStepData?.interactionComponent
    });
  }, [currentStep, cakeType, currentStepData]);

  const handleStepComplete = () => {
    console.log('🚀🚀🚀🚀🚀 CraftingProcess: handleStepComplete被调用 - 兰花酥装饰步骤完成 🚀🚀🚀🚀🚀');
    console.log('🚀 CraftingProcess: handleStepComplete被调用');
    console.log('📊 当前花酥类型:', cakeType.id, cakeType.name);
    console.log('📊 当前步骤索引:', currentStep, '/', cakeType.steps.length);
    console.log('📊 当前步骤数据:', cakeType.steps[currentStep]);
    console.log('📊 所有步骤列表:', cakeType.steps.map((s, i) => `${i}: ${s.id} - ${s.title}`));
    console.log('🔍 步骤信息:', cakeType.steps[currentStep]?.title, cakeType.steps[currentStep]?.id);
    console.log('🔍 步骤ID:', cakeType.steps[currentStep]?.id);

    // 检查是否为兰花酥的步骤4（造型完成，需要确认油炸）
    const currentStepId = cakeType.steps[currentStep]?.id;
    console.log('🔍 检查步骤ID:', currentStepId, '===', 'lanhua-4', '?', currentStepId === 'lanhua-4');
    if (currentStepId === 'lanhua-4') {
      console.log('🎯 兰花酥造型步骤完成，显示油炸确认对话框');
      console.log('🎯 设置showFryConfirm为true');
      setShowFryConfirm(true);
      return; // 不进入下一步，等待用户确认
    }

    // 步骤完成，准备进入下一步

    // 检查是否为最后一步
    const isLastStepNow = currentStep === cakeType.steps.length - 1;
    console.log('🎯 是否为最后一步:', isLastStepNow);
    console.log('🎯 当前步骤索引:', currentStep, '总步骤数:', cakeType.steps.length);
    console.log('🎯 步骤ID:', currentStepId, '是否是兰花酥装饰步骤:', currentStepId === 'lanhua-6');

    // 如果是兰花酥装饰步骤，添加额外日志
    if (currentStepId === 'lanhua-6') {
      console.log('🌸 兰花酥装饰步骤完成，应显示完成动画');
    }

    if (isLastStepNow) {
      console.log('🏁 最后一步完成，显示完成动画');
      // 最后一步完成，显示完成动画
      console.log('🎬 设置isCrafting为true，应显示完成动画');
      setIsCrafting(true);
      console.log('🎬 isCrafting状态已更新');
      // 完成制作，给予金币奖励
      const goldAmount = 100 * cakeType.difficulty;
      // 更新金币余额
      const currentId = localStorage.getItem('CURRENT_USER_ID') || '游客';
      const goldKey = `USER_GOLD_${currentId}`;
      const currentGold = parseInt(localStorage.getItem(goldKey) || '0');
      const newGold = currentGold + goldAmount;
      localStorage.setItem(goldKey, newGold.toString());
      // 记录交易历史
      const historyKey = `GOLD_HISTORY_${currentId}`;
      const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
      const now = new Date();
      const timeString = `${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}`;
      const newRecord = {
        id: Date.now(),
        type: 'IN',
        reason: t('common.makingWithName', { name: cakeType.name }),
        amount: goldAmount,
        time: timeString
      };
      localStorage.setItem(historyKey, JSON.stringify([newRecord, ...history]));

      // 添加到背包
      addToBackpack({
        id: `flowercake_${cakeType.id}_${Date.now()}`,
        name: cakeType.name,
        image: '', // 实际项目中应该有图片
        count: 1,
        type: 'flowercake',
        icon: cakeType.icon,
        desc: t('common.carefullyMadeWithDescription', { name: cakeType.name, description: cakeType.culturalMeaning })
      });

      // 保存到作品集（杰作集）
      const worksKey = `MY_BOBO_WORKS_${currentId}`;
      const existingWorks = JSON.parse(localStorage.getItem(worksKey) || '[]');

      // 创建作品对象，兼容Backpack页面和社区页面的期望结构
      const newWork = {
        id: `flowercake_${cakeType.id}_${Date.now()}`,
        name: cakeType.name,
        doughColor: '#FFE4B5', // 默认面团颜色（浅黄色）
        doughShape: '圆饽饽', // 默认形状
        placedItems: [], // 花酥没有放置物品，留空
        date: new Date().toLocaleDateString('zh-CN'),
        icon: cakeType.icon,
        image: cakeType.image || cakeType.icon, // 优先使用图片路径，否则使用图标
        type: 'flowercake',
        difficulty: cakeType.difficulty,
        culturalMeaning: cakeType.culturalMeaning
      };

      const updatedWorks = [newWork, ...existingWorks];
      localStorage.setItem(worksKey, JSON.stringify(updatedWorks));
      console.log('🖼️ 作品保存详细信息:');
      console.log('  花酥类型ID:', cakeType.id);
      console.log('  花酥名称:', cakeType.name);
      console.log('  图片路径:', cakeType.image);
      console.log('  图片路径类型:', typeof cakeType.image);
      console.log('  完整作品对象:', newWork);
      console.log('💾 作品已保存到作品集:', newWork);

      setTimeout(() => {
        setIsCrafting(false);
        onComplete();
      }, 2000);
    } else {
      console.log('⏭️ 进入下一步');
      // 进入下一步
      // 直接更新当前步骤，不使用setTimeout
      setCurrentStep(prev => {
        const newStep = prev + 1;
        // 确保不超过最大步骤数
        if (newStep >= cakeType.steps.length) {
          console.warn('⚠️ 步骤索引超出范围，保持在最后一步');
          return prev;
        }
        console.log('🔄 更新步骤:', prev, '->', newStep);
        return newStep;
      });
    }
  };

  // 确认油炸，进入下一步
  const handleConfirmFry = () => {
    console.log('✅ 用户确认油炸，进入下一步');
    console.log('✅ 设置showFryConfirm为false');
    setShowFryConfirm(false);
    // 进入下一步（油炸步骤）
    setCurrentStep(prev => {
      const newStep = prev + 1;
      // 确保不超过最大步骤数
      if (newStep >= cakeType.steps.length) {
        console.warn('⚠️ 步骤索引超出范围，保持在最后一步');
        return prev;
      }
      console.log('🔄 更新步骤:', prev, '->', newStep);
      return newStep;
    });
  };

  // 取消油炸，停留在当前步骤
  const handleCancelFry = () => {
    console.log('❌ 用户取消油炸，停留在当前步骤');
    setShowFryConfirm(false);
  };

  const progressPercentage = ((currentStep + 1) / cakeType.steps.length) * 100;


  return (
    <div style={{ padding: '20px', height: '100%', overflowY: 'auto' }}>
      {/* 返回按钮和进度条 */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onBack}
          style={{
            background: '#8B4513',
            color: 'white',
            border: 'none',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            marginRight: '15px'
          }}
        >
          ←
        </motion.button>

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
            <h2 style={{ margin: 0, color: '#5D2E0A', fontSize: '20px' }}>{cakeType.name}</h2>
            <div style={{ color: '#8B4513', fontWeight: 'bold' }}>
              {t('craft.process.step')} {currentStep + 1}{t('craft.process.of')}{cakeType.steps.length}
            </div>
          </div>

          <div style={{
            height: '8px',
            background: '#E8C28B',
            borderRadius: '4px',
            overflow: 'hidden'
          }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 0.5 }}
              style={{
                height: '100%',
                background: 'linear-gradient(to right, #27AE60, #2ECC71)',
                borderRadius: '4px'
              }}
            />
          </div>
        </div>
      </div>


      {/* 花酥信息卡片 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          padding: '15px',
          background: 'linear-gradient(135deg, #FFF8E1, #FFE4B5)',
          borderRadius: '12px',
          border: '2px solid #E8C28B',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '15px'
        }}
      >
        <div style={{
          width: '50px',
          height: '50px',
          background: '#FFE4B5',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px',
          border: '2px solid #8B4513'
        }}>
          {cakeType.icon}
        </div>

        <div style={{ flex: 1 }}>
          <h3 style={{ margin: 0, color: '#5D2E0A', fontSize: '16px' }}>{cakeType.name}</h3>
          <p style={{ color: '#7D5D3B', fontSize: '14px', margin: '4px 0' }}>{cakeType.culturalMeaning}</p>

          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <div style={{ fontSize: '12px', color: '#8B4513', background: '#FFE4B5', padding: '4px 8px', borderRadius: '10px' }}>
              {cakeType.ingredients.length}{t('craft.process.ingredients')}
            </div>
            <div style={{ fontSize: '12px', color: '#8B4513', background: '#FFE4B5', padding: '4px 8px', borderRadius: '10px' }}>
              {cakeType.difficulty === 1 ? t('craft.process.difficulty.easy') : cakeType.difficulty === 2 ? t('craft.process.difficulty.medium') : t('craft.process.difficulty.hard')}
            </div>
          </div>
        </div>
      </motion.div>

      {/* 当前步骤 */}
      {currentStepData ? (
        <InteractiveStep
          key={`step-${currentStep}`}
          step={currentStepData}
          onComplete={handleStepComplete}
        />
      ) : (
        <div style={{
          padding: '40px 20px',
          textAlign: 'center',
          background: 'rgba(231, 76, 60, 0.1)',
          borderRadius: '12px',
          border: '2px dashed #E74C3C',
          marginTop: '20px'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
          <h3 style={{ color: '#C0392B', marginBottom: '8px' }}>{t('craft.stepLoadError.title')}</h3>
          <p style={{ color: '#7D5D3B', marginBottom: '20px' }}>
{t('craft.stepLoadError.description')}
          </p>
          <button
            onClick={onBack}
            style={{
              padding: '10px 20px',
              background: '#8B4513',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              cursor: 'pointer'
            }}
          >
{t('craft.stepLoadError.backButton')}
          </button>
        </div>
      )}

      {/* 材料准备提醒 */}
      {currentStepData && currentStepData.actionType === 'prepare' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            padding: '15px',
            background: 'rgba(52, 152, 219, 0.1)',
            borderRadius: '12px',
            border: '2px dashed #3498DB',
            marginTop: '20px'
          }}
        >
          <h4 style={{ color: '#2980B9', marginBottom: '8px' }}>🛒 {t('craft.process.materials.title')}</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {cakeType.ingredients.map((ingredient, index) => (
              <div key={index} style={{
                padding: '6px 12px',
                background: 'white',
                borderRadius: '20px',
                border: '1px solid #3498DB',
                color: '#2C3E50',
                fontSize: '14px'
              }}>
                {ingredient}
              </div>
            ))}
          </div>

          {cakeType.tools.length > 0 && (
            <>
              <h4 style={{ color: '#2980B9', marginTop: '15px', marginBottom: '8px' }}>🔧 {t('craft.process.tools.title')}</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {cakeType.tools.map((tool, index) => (
                  <div key={index} style={{
                    padding: '6px 12px',
                    background: 'white',
                    borderRadius: '20px',
                    border: '1px solid #E67E22',
                    color: '#2C3E50',
                    fontSize: '14px'
                  }}>
                    {tool}
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      )}

      {/* 烘烤/油炸提醒 */}
      {currentStepData && (currentStepData.actionType === 'bake' || currentStepData.actionType === 'fry') && cakeType.bakingTime && cakeType.bakingTemp && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            padding: '15px',
            background: 'rgba(231, 76, 60, 0.1)',
            borderRadius: '12px',
            border: '2px dashed #E74C3C',
            marginTop: '20px'
          }}
        >
          <h4 style={{ color: '#C0392B', marginBottom: '8px' }}>🔥 {t('craft.process.heating.title')}</h4>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '12px', color: '#7F8C8D' }}>{t('craft.process.heating.temperature')}</div>
              <div style={{ fontSize: '18px', color: '#C0392B', fontWeight: 'bold' }}>{cakeType.bakingTemp}°C</div>
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#7F8C8D' }}>{t('craft.process.heating.time')}</div>
              <div style={{ fontSize: '18px', color: '#C0392B', fontWeight: 'bold' }}>{cakeType.bakingTime}分钟</div>
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#7F8C8D' }}>{t('craft.process.heating.method')}</div>
              <div style={{ fontSize: '18px', color: '#C0392B', fontWeight: 'bold' }}>
                {currentStepData?.actionType === 'bake' ? t('craft.process.heating.bake') : t('craft.process.heating.fry')}
              </div>
            </div>
          </div>
          <p style={{ color: '#7D5D3B', fontSize: '14px', marginTop: '10px' }}>
            {t('craft.process.heating.note')}
          </p>
        </motion.div>
      )}

      {/* 制作完成动画 */}
      <AnimatePresence>
        {isCrafting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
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
              transition={{
                duration: 2,
                repeat: Infinity
              }}
              style={{
                fontSize: '80px',
                marginBottom: '20px'
              }}
            >
              {cakeType.icon}
            </motion.div>

            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              style={{
                color: '#F1C40F',
                fontSize: '32px',
                marginBottom: '10px'
              }}
            >
              {t('craft.completion.title')}
            </motion.h2>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7 }}
              style={{
                color: 'white',
                fontSize: '18px',
                textAlign: 'center',
                maxWidth: '80%'
              }}
            >
{t('craft.completion.message', { name: cakeType.name, amount: 100 * cakeType.difficulty })}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 油炸确认对话框 */}
      {showFryConfirm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '24px',
            width: '100%',
            maxWidth: '400px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '48px', color: '#FF6B6B', marginBottom: '16px' }}>🍳</div>
              <h3 style={{ color: '#5D2E0A', marginBottom: '8px', fontSize: '20px' }}>{t('craft.fryConfirm.title')}</h3>
              <p style={{ color: '#7D5D3B', fontSize: '14px', lineHeight: '1.6', marginBottom: '20px' }}>
                {t('craft.fryConfirm.message', { temperature: cakeType.bakingTemp ? `${cakeType.bakingTemp}°C` : '四成热（约160°C）' })}
              </p>
              <div style={{
                background: '#FFF9E6',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '24px',
                border: '1px solid #FFE082'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ color: '#7D5D3B' }}>{t('craft.fryConfirm.temperature')}</span>
                  <span style={{ color: '#C0392B', fontWeight: 'bold' }}>
                    {cakeType.bakingTemp ? `${cakeType.bakingTemp}°C` : '四成热（约160°C）'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#7D5D3B' }}>{t('craft.fryConfirm.time')}</span>
                  <span style={{ color: '#C0392B', fontWeight: 'bold' }}>
                    {cakeType.bakingTime ? `${cakeType.bakingTime}分钟` : '3-4分钟'}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={handleCancelFry}
                  style={{
                    flex: 1,
                    padding: '12px',
                    border: '2px solid #E8C28B',
                    background: 'white',
                    color: '#5D2E0A',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  {t('craft.fryConfirm.checkAgain')}
                </button>
                <button
                  onClick={handleConfirmFry}
                  style={{
                    flex: 1,
                    padding: '12px',
                    border: 'none',
                    background: 'linear-gradient(to right, #27AE60, #2ECC71)',
                    color: 'white',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  {t('craft.fryConfirm.confirmFry')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 主组件
export default function GuofengCraftPro() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'select' | 'craft'>('select');
  const [selectedCakeType, setSelectedCakeType] = useState<FlowerCakeType | null>(null);
  const { t } = useTranslation();

  const handleSelectCakeType = (type: FlowerCakeType) => {
    setSelectedCakeType(type);
    setMode('craft');
  };

  const handleBackToSelection = () => {
    setMode('select');
    setSelectedCakeType(null);
  };

  const handleCraftComplete = () => {
    setMode('select');
    setSelectedCakeType(null);
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: '#2D1B12',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
      fontFamily: '"Noto Serif SC", serif, sans-serif'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '420px',
        height: '92vh',
        background: '#FDF5E6',
        borderRadius: '35px',
        border: '8px solid #3E2719',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* 返回首页按钮 */}
        <button
          onClick={() => navigate('/home')}
          style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            zIndex: 100,
            background: '#8B4513',
            color: 'white',
            border: 'none',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            cursor: 'pointer',
            outline: 'none',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            fontSize: '18px',
            boxShadow: '0 3px 6px rgba(0,0,0,0.2)'
          }}
        >
          ←
        </button>

        {/* 标题区域 */}
        <div style={{
          textAlign: 'center',
          padding: '20px 0 10px 0',
          background: 'linear-gradient(to bottom, #8B4513, #5D2E0A)',
          color: '#F1C40F',
          position: 'relative',
          zIndex: 10
        }}>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            style={{
              background: '#C0392B',
              color: '#F1C40F',
              display: 'inline-block',
              padding: '8px 35px',
              borderRadius: '5px 5px 15px 15px',
              border: '3px solid #F1C40F',
              fontWeight: 'bold',
              fontSize: '20px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
            }}
          >
            {t('craft.header.title')}
          </motion.div>

          <div style={{
            fontSize: '14px',
            color: '#FFE4B5',
            marginTop: '5px',
            opacity: 0.9
          }}>
            {t('craft.header.subtitle')}
          </div>
        </div>

        {/* 主要内容区域 */}
        <div style={{
          flex: 1,
          overflow: 'hidden',
          position: 'relative'
        }}>
          <AnimatePresence mode="wait">
            {mode === 'select' && (
              <motion.div
                key="selection"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                style={{ height: '100%' }}
              >
                <FlowerCakeSelection onSelect={handleSelectCakeType} />
              </motion.div>
            )}

            {mode === 'craft' && selectedCakeType && (
              <motion.div
                key="crafting"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                style={{ height: '100%' }}
              >
                <CraftingProcess
                  cakeType={selectedCakeType}
                  onBack={handleBackToSelection}
                  onComplete={handleCraftComplete}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 底部装饰 */}
        <div style={{
          height: '20px',
          background: 'linear-gradient(to bottom, #5D2E0A, #3E2719)',
          borderTop: '2px solid #8B4513'
        }} />
      </div>

      {/* 全局样式 */}
      <style>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
          100% { transform: translateY(0px); }
        }

        .craft-step {
          animation: float 3s ease-in-out infinite;
        }

        /* 自定义滚动条 */
        ::-webkit-scrollbar {
          width: 6px;
        }

        ::-webkit-scrollbar-track {
          background: #F9F3E5;
          border-radius: 3px;
        }

        ::-webkit-scrollbar-thumb {
          background: #8B4513;
          border-radius: 3px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: #5D2E0A;
        }
      `}</style>
    </div>
  );
}