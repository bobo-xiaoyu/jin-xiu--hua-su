import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';

// 材料图标图片路径
const FLOUR_ICON = '/assets/materials/flour.jpg';
const OIL_ICON = '/assets/materials/oil.jpg';
const WATER_ICON = '/assets/materials/water.jpg';

// 材料类型定义
interface Material {
  id: string;
  name: string;
  image: string;
  targetWeight: number;
  currentWeight: number;
  unit: 'g';
}

// 配方类型定义
interface Recipe {
  id: 'oil-dough' | 'oil-flour';
  name: string;
  description: string;
  materials: Material[];
  isCompleted: boolean;
  isSuccess: boolean;
  message: string;
}

interface DualRecipeInteractionProps {
  onComplete: () => void;
}

// Q版刻度尺组件
const ScaleRuler = ({
  material,
  onWeightChange,
  onConfirm
}: {
  material: Material;
  onWeightChange: (weight: number) => void;
  onConfirm: () => void;
}) => {
  const { t } = useTranslation();
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [trackWidth, setTrackWidth] = useState(260);
  const dragStartLeftRef = useRef(0);
  const sliderWidth = 40;
  const trackPadding = 10;
  const borderWidth = 4; // 轨道边框宽度

  // 获取当前轨道宽度的函数（实时计算）
  const getCurrentTrackWidth = () => {
    if (!trackRef.current) return trackWidth;
    return trackRef.current.clientWidth - sliderWidth - trackPadding * 2;
  };

  // 更新轨道宽度状态
  useEffect(() => {
    const updateTrackWidth = () => {
      const width = getCurrentTrackWidth();
      if (width !== trackWidth) {
        setTrackWidth(width);
      }
    };

    // 初始更新
    updateTrackWidth();

    // 可以添加ResizeObserver，但为简单起见，我们依赖组件的重新渲染
    // 当轨道容器尺寸变化时，组件可能会重新渲染
  }, []);

  const handleDragStart = () => {
    setIsDragging(true);
    if (trackRef.current) {
      const currentWidth = getCurrentTrackWidth();
      dragStartLeftRef.current = (material.currentWeight / 300) * currentWidth;
    }
  };

  const handleDrag = (_event: any, info: any) => {
    if (!trackRef.current) return;
    const currentWidth = getCurrentTrackWidth();
    const newSliderLeft = Math.max(0, Math.min(currentWidth, dragStartLeftRef.current + info.offset.x));
    const newWeight = Math.round((newSliderLeft / currentWidth) * 300);
    onWeightChange(newWeight);
  };

  const handleDragEnd = () => setIsDragging(false);

  // 点击轨道直接设置重量
  const handleTrackClick = (event: React.MouseEvent) => {
    if (!trackRef.current) return;
    const currentWidth = getCurrentTrackWidth();
    // 计算轨道左侧位置：元素左边缘 + 边框 + 内边距
    const trackLeft = trackRef.current.getBoundingClientRect().left + borderWidth + trackPadding;
    const clickX = event.clientX - trackLeft;
    const clampedX = Math.max(0, Math.min(currentWidth, clickX));
    const newWeight = Math.round((clampedX / currentWidth) * 300);
    onWeightChange(newWeight);
  };

  // 动态计算滑块位置
  const sliderLeft = (material.currentWeight / 300) * trackWidth;
  const diff = Math.abs(material.currentWeight - material.targetWeight);
  const isAccurate = diff <= 10;

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      style={{
        padding: '25px',
        background: 'linear-gradient(145deg, #FFF8E1, #FFE4B5)',
        borderRadius: '20px',
        border: '3px solid #8B4513',
        margin: '20px auto',
        maxWidth: '340px',
        textAlign: 'center',
        boxShadow: '0 10px 30px rgba(139, 69, 19, 0.3)'
      }}
    >
      <motion.h4
        style={{ color: '#5D2E0A', marginBottom: '20px', fontSize: '20px' }}
        initial={{ y: -10 }}
        animate={{ y: 0 }}
      >
        {t('craft.dualRecipeInteraction.adjustWeight', { name: t(material.name) })}
      </motion.h4>

      <div style={{ marginBottom: '25px' }}>
        {/* 当前重量显示 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '15px',
          background: 'rgba(139, 69, 19, 0.1)',
          padding: '10px 15px',
          borderRadius: '12px',
          border: '1px solid #E8C28B'
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{
              width: '20px',
              height: '20px',
              background: '#C0392B',
              borderRadius: '50%',
              marginRight: '10px',
              border: '2px solid #8B4513'
            }} />
            <div style={{ color: '#7D5D3B', fontSize: '15px' }}>
              {t('craft.dualRecipeInteraction.current')}: <strong style={{ fontSize: '18px', color: '#C0392B' }}>{material.currentWeight}g</strong>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{
              width: '20px',
              height: '20px',
              background: '#27AE60',
              borderRadius: '50%',
              marginRight: '10px',
              border: '2px solid #8B4513'
            }} />
            <div style={{ color: '#7D5D3B', fontSize: '15px' }}>
              {t('craft.dualRecipeInteraction.target')}: <strong style={{ fontSize: '18px', color: '#27AE60' }}>{material.targetWeight}g</strong>
            </div>
          </div>
        </div>

        {/* 刻度条轨道 */}
        <div
          ref={trackRef}
          onClick={handleTrackClick}
          style={{
            height: '90px',
            background: 'linear-gradient(to right, #F5D7A1, #E8C28B)',
            borderRadius: '45px',
            position: 'relative',
            marginBottom: '15px',
            border: '4px solid #8B4513',
            overflow: 'hidden',
            boxShadow: 'inset 0 2px 10px rgba(139, 69, 19, 0.3)',
            cursor: 'pointer'
          }}
        >
          {/* 刻度线 - 精确位置计算 */}
          <div style={{
            position: 'absolute',
            top: '0',
            bottom: '0',
            left: trackPadding,
            right: trackPadding
          }}>
            {[0, 50, 100, 150, 200, 250, 300].map((mark) => {
              const markPosition = (mark / 300) * trackWidth;
              return (
                <div
                  key={mark}
                  style={{
                    position: 'absolute',
                    left: `${markPosition}px`,
                    top: '0',
                    bottom: '0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <div style={{
                    width: '2px',
                    height: mark % 100 === 0 ? '40px' : '20px',
                    background: '#8B4513',
                    opacity: 0.8
                  }} />
                  {mark % 100 === 0 && (
                    <div style={{
                      position: 'absolute',
                      top: '-30px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      color: '#5D2E0A',
                      fontSize: '13px',
                      fontWeight: 'bold',
                      background: '#FFF8E1',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: '1px solid #E8C28B',
                      whiteSpace: 'nowrap'
                    }}>
                      {mark}g
                    </div>
                  )}
                </div>
              );
            })}
          </div>


          {/* 滑块 */}
          <motion.div
            drag="x"
            dragConstraints={{ left: trackPadding, right: trackPadding + trackWidth }}
            dragElastic={0}
            dragMomentum={false}
            onDragStart={handleDragStart}
            onDrag={handleDrag}
            onDragEnd={handleDragEnd}
            style={{
              position: 'absolute',
              top: '15px',
              left: `${trackPadding + sliderLeft}px`,
              width: `${sliderWidth}px`,
              height: '60px',
              background: isDragging
                ? 'linear-gradient(to bottom, #C0392B, #A93226)'
                : 'linear-gradient(to bottom, #E74C3C, #C0392B)',
              borderRadius: '20px',
              cursor: 'grab',
              border: '3px solid #8B4513',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '16px',
              boxShadow: isDragging
                ? '0 5px 15px rgba(192, 57, 43, 0.8)'
                : '0 3px 10px rgba(0, 0, 0, 0.3)',
              zIndex: 2
            }}
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
          >
            {material.currentWeight}
          </motion.div>
        </div>

        {/* 准确度指示器 */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '20px'
        }}>
          <div style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: isAccurate ? '#27AE60' : '#F39C12',
            marginRight: '10px',
            animation: isAccurate ? 'pulse 1.5s infinite' : 'none'
          }} />
          <div style={{
            color: isAccurate ? '#27AE60' : '#F39C12',
            fontSize: '14px',
            fontWeight: 'bold'
          }}>
            {isAccurate ? t('craft.dualRecipeInteraction.weightAccurate') : t('craft.dualRecipeInteraction.needAdjustment', { diff })}
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
        <motion.button
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.05 }}
          onClick={() => onWeightChange(material.targetWeight)}
          style={{
            padding: '12px 25px',
            background: 'linear-gradient(to bottom, #3498DB, #2980B9)',
            color: 'white',
            border: 'none',
            borderRadius: '25px',
            fontSize: '15px',
            fontWeight: 'bold',
            cursor: 'pointer',
            borderBottom: '4px solid #1F618D',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
            flex: 1
          }}
        >
          {t('craft.dualRecipeInteraction.preciseSet')}
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.05 }}
          onClick={onConfirm}
          style={{
            padding: '12px 25px',
            background: 'linear-gradient(to bottom, #27AE60, #2ECC71)',
            color: 'white',
            border: 'none',
            borderRadius: '25px',
            fontSize: '15px',
            fontWeight: 'bold',
            cursor: 'pointer',
            borderBottom: '4px solid #219653',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
            flex: 1
          }}
        >
          {t('craft.dualRecipeInteraction.confirmAdd')}
        </motion.button>
      </div>

      {/* 提示 */}
      <div style={{
        marginTop: '15px',
        color: '#7D5D3B',
        fontSize: '12px',
        opacity: 0.8
      }}>
        {t('craft.dualRecipeInteraction.dragHint')}
      </div>

      {/* 动画样式 */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </motion.div>
  );
};

const DualRecipeInteraction: React.FC<DualRecipeInteractionProps> = ({ onComplete }) => {
  const { t } = useTranslation();
  // 初始化配方数据
  const [recipes, setRecipes] = useState<Recipe[]>([
    {
      id: 'oil-dough',
      name: 'craft.dualRecipeInteraction.recipe.oilDough.name',
      description: 'craft.dualRecipeInteraction.recipe.oilDough.description',
      materials: [
        { id: 'flour-oildough', name: 'craft.dualRecipeInteraction.material.flour', image: FLOUR_ICON, targetWeight: 150, currentWeight: 0, unit: 'g' },
        { id: 'oil-oildough', name: 'craft.dualRecipeInteraction.material.oil', image: OIL_ICON, targetWeight: 75, currentWeight: 0, unit: 'g' }
      ],
      isCompleted: false,
      isSuccess: false,
      message: ''
    },
    {
      id: 'oil-flour',
      name: 'craft.dualRecipeInteraction.recipe.oilFlour.name',
      description: 'craft.dualRecipeInteraction.recipe.oilFlour.description',
      materials: [
        { id: 'flour-oilflour', name: 'craft.dualRecipeInteraction.material.flour', image: FLOUR_ICON, targetWeight: 250, currentWeight: 0, unit: 'g' },
        { id: 'oil-oilflour', name: 'craft.dualRecipeInteraction.material.oil', image: OIL_ICON, targetWeight: 50, currentWeight: 0, unit: 'g' },
        { id: 'water-oilflour', name: 'craft.dualRecipeInteraction.material.water', image: WATER_ICON, targetWeight: 75, currentWeight: 0, unit: 'g' }
      ],
      isCompleted: false,
      isSuccess: false,
      message: ''
    }
  ]);

  const [measuringRecipeId, setMeasuringRecipeId] = useState<string | null>(null);
  const [measuringMaterialId, setMeasuringMaterialId] = useState<string | null>(null);
  const [showCompletion, setShowCompletion] = useState(false);

  const onCompleteRef = useRef(onComplete);
  const isMountedRef = useRef(true);

  // 保持onCompleteRef最新
  useEffect(() => {
    console.log('🔄 DualRecipeInteraction: onComplete updated', onComplete);
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    console.log('📌 DualRecipeInteraction: 组件挂载');
    return () => {
      console.log('🗑️ DualRecipeInteraction: 组件卸载');
      isMountedRef.current = false;
    };
  }, []);

  // 监听recipes变化，检查是否全部完成
  useEffect(() => {
    const allRecipesCompleted = recipes.every(r => r.isCompleted);
    const allRecipesSuccess = recipes.every(r => r.isSuccess);

    if (allRecipesCompleted && allRecipesSuccess) {
      // 不再自动显示完成动画，显示手动按钮代替
      // setShowCompletion(true);
    }
  }, [recipes]);

  // 获取当前测量的材料和配方
  const getCurrentMaterial = () => {
    if (!measuringRecipeId || !measuringMaterialId) return null;
    const recipe = recipes.find(r => r.id === measuringRecipeId);
    if (!recipe) return null;
    return recipe.materials.find(m => m.id === measuringMaterialId) || null;
  };

  // 处理重量变化
  const handleWeightChange = (weight: number) => {
    if (!measuringRecipeId || !measuringMaterialId) return;

    console.log('⚖️ DualRecipeInteraction: handleWeightChange', {
      measuringRecipeId,
      measuringMaterialId,
      weight
    });

    setRecipes(prev => prev.map(recipe => {
      if (recipe.id === measuringRecipeId) {
        const updatedMaterials = recipe.materials.map(material => {
          if (material.id === measuringMaterialId) {
            return { ...material, currentWeight: weight };
          }
          return material;
        });
        return { ...recipe, materials: updatedMaterials };
      }
      return recipe;
    }));
  };

  // 确认材料重量
  const handleConfirmMaterial = () => {
    if (!measuringRecipeId || !measuringMaterialId) return;

    console.log('🔧 DualRecipeInteraction: handleConfirmMaterial调用', {
      measuringRecipeId,
      measuringMaterialId,
      recipes: recipes.map(r => ({
        id: r.id,
        isCompleted: r.isCompleted,
        isSuccess: r.isSuccess,
        materials: r.materials.map(m => ({ id: m.id, currentWeight: m.currentWeight, targetWeight: m.targetWeight }))
      }))
    });

    setRecipes(prev => prev.map(recipe => {
      if (recipe.id === measuringRecipeId) {
        const updatedMaterials = recipe.materials.map(material => {
          if (material.id === measuringMaterialId) {
            return { ...material };
          }
          return material;
        });

        // 检查配方是否所有材料都已完成（当前重量>0）
        const allMaterialsMeasured = updatedMaterials.every(m => m.currentWeight > 0);
        let isCompleted = recipe.isCompleted;
        let isSuccess = recipe.isSuccess;
        let message = recipe.message;

        if (allMaterialsMeasured) {
          // 验证配方
          const isValid = updatedMaterials.every(material => {
            const diff = Math.abs(material.currentWeight - material.targetWeight);
            return diff <= 10; // ±10克浮动
          });

          isCompleted = true;
          isSuccess = isValid;
          message = isValid ? 'craft.dualRecipeInteraction.recipeSuccess' : 'craft.dualRecipeInteraction.recipeFailure';
        }

        return {
          ...recipe,
          materials: updatedMaterials,
          isCompleted,
          isSuccess,
          message
        };
      }
      return recipe;
    }));

    // 调试：打印更新后的recipes状态
    console.log('📊 DualRecipeInteraction: handleConfirmMaterial完成，更新后的recipes状态将在下次渲染时显示');

    // 退出测量模式
    setMeasuringRecipeId(null);
    setMeasuringMaterialId(null);
  };

  // 重新调整配方
  const handleRetryRecipe = (recipeId: string) => {
    setRecipes(prev => prev.map(recipe => {
      if (recipe.id === recipeId) {
        const resetMaterials = recipe.materials.map(material => ({
          ...material,
          currentWeight: 0
        }));
        return {
          ...recipe,
          materials: resetMaterials,
          isCompleted: false,
          isSuccess: false,
          message: ''
        };
      }
      return recipe;
    }));
  };

  const currentMaterial = getCurrentMaterial();

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h3 style={{ color: '#5D2E0A', marginBottom: '20px' }}>{t('craft.dualRecipeInteraction.title')}</h3>
      <p style={{ color: '#7D5D3B', marginBottom: '30px', lineHeight: '1.5' }}>
        {t('craft.dualRecipeInteraction.description')}
      </p>

      {/* 配方区域 */}
      <div style={{ display: 'grid', gap: '20px', marginBottom: '30px' }}>
        {recipes.map((recipe) => (
          <motion.div
            key={recipe.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              padding: '20px',
              background: recipe.isCompleted
                ? (recipe.isSuccess
                    ? 'linear-gradient(135deg, rgba(39, 174, 96, 0.1), rgba(46, 204, 113, 0.1))'
                    : 'linear-gradient(135deg, rgba(231, 76, 60, 0.1), rgba(192, 57, 43, 0.1))')
                : 'linear-gradient(135deg, #FFF8E1, #FFE4B5)',
              borderRadius: '16px',
              border: recipe.isCompleted
                ? (recipe.isSuccess ? '2px solid #27AE60' : '2px solid #C0392B')
                : '2px solid #E8C28B',
              position: 'relative'
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '15px'
            }}>
              <h4 style={{
                color: recipe.isCompleted
                  ? (recipe.isSuccess ? '#27AE60' : '#C0392B')
                  : '#5D2E0A',
                margin: 0
              }}>
                {t(recipe.name)}
              </h4>
              <div style={{
                fontSize: '14px',
                color: '#7D5D3B',
                fontWeight: 'bold'
              }}>
                {t(recipe.description)}
              </div>
            </div>

            {/* 材料图标 */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '20px',
              marginBottom: '15px',
              flexWrap: 'wrap'
            }}>
              {recipe.materials.map((material) => (
                <motion.div
                  key={material.id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    if (!recipe.isCompleted) {
                      setMeasuringRecipeId(recipe.id);
                      setMeasuringMaterialId(material.id);
                    }
                  }}
                  style={{
                    width: '80px',
                    height: '80px',
                    background: '#FFE4B5',
                    borderRadius: '50%',
                    border: '3px solid #8B4513',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: recipe.isCompleted ? 'default' : 'pointer',
                    opacity: recipe.isCompleted ? 0.7 : 1,
                    position: 'relative'
                  }}
                >
                  {/* 图片 - 使用JPG图片，填满整个圆框 */}
                  <div style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {material.image.startsWith('/') || material.image.includes('.') ? (
                      <img
                        src={material.image}
                        alt={material.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          background: 'white',
                          border: '1px solid rgba(139, 69, 19, 0.3)'
                        }}
                      />
                    ) : (
                      <div style={{
                        fontSize: '30px',
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {material.image}
                      </div>
                    )}
                  </div>
                  <div style={{
                    position: 'absolute',
                    bottom: '5px',
                    left: '0',
                    right: '0',
                    fontSize: '12px',
                    color: '#5D2E0A',
                    fontWeight: 'bold',
                    textAlign: 'center',
                    background: 'rgba(255, 255, 255, 0.7)',
                    padding: '2px 4px',
                    borderRadius: '8px',
                    margin: '0 5px',
                    backdropFilter: 'blur(2px)',
                    zIndex: 2
                  }}>
                    {t(material.name)}
                  </div>

                  {/* 当前重量显示 */}
                  {material.currentWeight > 0 && (
                    <div style={{
                      position: 'absolute',
                      bottom: '-20px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: '#8B4513',
                      color: 'white',
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      whiteSpace: 'nowrap'
                    }}>
                      {material.currentWeight}g
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* 配方状态 */}
            {recipe.isCompleted && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                  padding: '10px',
                  background: recipe.isSuccess
                    ? 'rgba(39, 174, 96, 0.2)'
                    : 'rgba(192, 57, 43, 0.2)',
                  borderRadius: '10px',
                  marginTop: '10px'
                }}
              >
                <div style={{
                  color: recipe.isSuccess ? '#27AE60' : '#C0392B',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  marginBottom: '5px'
                }}>
                  {recipe.isSuccess ? '✓ ' : '✗ '}{t(recipe.message)}
                </div>
                {!recipe.isSuccess && (
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleRetryRecipe(recipe.id)}
                    style={{
                      padding: '8px 16px',
                      background: '#E8C28B',
                      color: '#5D2E0A',
                      border: 'none',
                      borderRadius: '15px',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    {t('craft.dualRecipeInteraction.retry')}
                  </motion.button>
                )}
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      {/* 手动进行下一步按钮 */}
      {(() => {
        const allCompleted = recipes.every(r => r.isCompleted);
        const allSuccess = recipes.every(r => r.isSuccess);
        const showButton = allCompleted && allSuccess;
        console.log('🔍 DualRecipeInteraction按钮检查:', {
          allCompleted,
          allSuccess,
          showButton,
          recipes: recipes.map(r => ({ id: r.id, isCompleted: r.isCompleted, isSuccess: r.isSuccess }))
        });
        return showButton;
      })() && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            marginBottom: '30px',
            textAlign: 'center'
          }}
        >
          <motion.button
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.05 }}
            onClick={() => {
              console.log('🟢 DualRecipeInteraction: 进行下一步按钮点击');
              console.log('📞 onCompleteRef.current:', onCompleteRef.current);
              console.log('🔌 isMountedRef.current:', isMountedRef.current);
              // 直接检查onCompleteRef.current是否存在，如果存在就调用
              // 即使组件正在卸载，父组件的onComplete回调应该仍然有效
              if (onCompleteRef.current) {
                console.log('✅ 调用onComplete回调');
                try {
                  onCompleteRef.current();
                } catch (error) {
                  console.error('❌ 调用onComplete时出错:', error);
                }
              } else {
                console.error('❌ onComplete回调为undefined或null');
              }
            }}
            style={{
              padding: '15px 40px',
              background: 'linear-gradient(to bottom, #F1C40F, #F39C12)',
              color: '#5D2E0A',
              border: 'none',
              borderRadius: '30px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: 'pointer',
              borderBottom: '4px solid #D68910',
              textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
              boxShadow: '0 6px 20px rgba(241, 196, 15, 0.4)'
            }}
          >
            ✅ {t('craft.dualRecipeInteraction.proceedNextStep')}
          </motion.button>
          <p style={{ color: '#7D5D3B', fontSize: '14px', marginTop: '10px' }}>
            {t('craft.dualRecipeInteraction.completionHint')}
          </p>
        </motion.div>
      )}

      {/* 测量模态框 */}
      <AnimatePresence>
        {currentMaterial && (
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
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: '20px'
            }}
          >
            <ScaleRuler
              material={currentMaterial}
              onWeightChange={handleWeightChange}
              onConfirm={handleConfirmMaterial}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 完成动画 */}
      <AnimatePresence>
        {showCompletion && (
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
              zIndex: 1001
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
              🎉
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
              {t('craft.dualRecipeInteraction.completionTitle')}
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
              {t('craft.dualRecipeInteraction.completionMessage')}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 操作提示 */}
      <div style={{
        color: '#7D5D3B',
        fontSize: '12px',
        marginTop: '20px',
        lineHeight: '1.4',
        background: 'rgba(139, 69, 19, 0.05)',
        padding: '10px',
        borderRadius: '8px',
        border: '1px dashed #8B4513'
      }}>
        <div style={{ fontWeight: 'bold', marginBottom: '3px' }}>{t('craft.dualRecipeInteraction.tipsTitle')}</div>
        <div>{t('craft.dualRecipeInteraction.tip1')}</div>
        <div>{t('craft.dualRecipeInteraction.tip2')}</div>
        <div>{t('craft.dualRecipeInteraction.tip3')}</div>
        <div>{t('craft.dualRecipeInteraction.tip4')}</div>
        <div>{t('craft.dualRecipeInteraction.tip5')}</div>
      </div>
    </div>
  );
};

export default DualRecipeInteraction;