import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function DecoratePage() {
  const navigate = useNavigate();
  const currentId = localStorage.getItem('CURRENT_USER_ID') || t('community.guest');
  const { t } = useTranslation();
  
  const [activeTab, setActiveTab] = useState<'ROLE' | 'SCENE' | 'REAL'>('ROLE');
  const [gender, setGender] = useState<'BOY' | 'GIRL'>('BOY'); 
  const [currentEquipped, setCurrentEquipped] = useState<any>({});
  const [myDecorations, setMyDecorations] = useState<any[]>([]);

  useEffect(() => {
    // 1. 定义衣服，并为每件衣服关联一个“穿上后的完整形象”
    const mockDecorations = [
      { id: 'C01', type: 'ROLE', name: '蓝染围裙', icon: '🎽', isLocked: false, boyLook: '🧑‍🍳', girlLook: '👩‍🍳' },
      { id: 'C02', type: 'ROLE', name: '金纹锦袍', icon: '👘', isLocked: true, condition: '线下工坊体验解锁', boyLook: '👲', girlLook: '🧕' },
      { id: 'C03', type: 'ROLE', name: '红碎花裙', icon: '👗', isLocked: false, boyLook: '🤵', girlLook: '👰' }, // 示例映射
      { id: 'C04', type: 'ROLE', name: '云肩华服', icon: '🧥', isLocked: true, condition: '名望达到 Lv.5', boyLook: '🧛', girlLook: '👸' },
      
      { id: 'S01', type: 'SCENE', name: '老榆木案台', icon: '🪵', isLocked: false },
      { id: 'S02', type: 'SCENE', name: '年画背景', icon: '🖼️', isLocked: true, condition: '社区集赞活动奖励' },
      
      { id: 'W01', type: 'REAL', name: '龙凤摆件', icon: '🐲', isLocked: false },
    ];
    setMyDecorations(mockDecorations);

    // 初始装备
    setCurrentEquipped({ ROLE: 'C01', SCENE: 'S01', REAL: null });
  }, [currentId]);

  // 装备逻辑
  const handleEquip = (item: any) => {
    if (item.isLocked) {
      alert(t('decorate.lockedAlert', { condition: item.condition }));
      return;
    }
    setCurrentEquipped({ ...currentEquipped, [item.type]: item.id });
    
    // 同步到本地供首页读取
    localStorage.setItem(`EQUIPPED_${currentId}`, JSON.stringify({ ...currentEquipped, [item.type]: item.id, gender }));
  };

  const TABS = [
    { id: 'ROLE', label: t('decorate.tab.role'), icon: '👤' },
    { id: 'SCENE', label: t('decorate.tab.scene'), icon: '🖼️' },
    { id: 'REAL', label: t('decorate.tab.real'), icon: '🐲' },
  ];

  // 【关键函数】：根据当前装备的衣服 ID，获取应该显示的完整小人 Emoji
  const getDisplayCharacter = () => {
    const equippedRole = myDecorations.find(d => d.id === currentEquipped['ROLE']);
    if (!equippedRole) return gender === 'BOY' ? '🧑‍🍳' : '👩‍🍳';
    return gender === 'BOY' ? equippedRole.boyLook : equippedRole.girlLook;
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#2D1B12', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', fontFamily: 'serif' }}>
      <div style={{ width: '100%', maxWidth: '420px', height: '92vh', background: '#FDF5E6', borderRadius: '35px', border: '8px solid #3E2719', position: 'relative', display: 'flex', flexDirection: 'column' }}>
        
        {/* 顶部性别切换 */}
        <div style={{ padding: '20px 20px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button onClick={() => navigate('/profile')} style={{ background: '#8B4513', color: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px' }}>←</button>
          <div style={{ background: '#E0C9A6', padding: '4px', borderRadius: '20px', display: 'flex' }}>
            <button onClick={() => setGender('BOY')} style={{ border: 'none', padding: '4px 12px', borderRadius: '15px', background: gender === 'BOY' ? '#8B4513' : 'transparent', color: gender === 'BOY' ? 'white' : '#8B4513', fontSize: '11px', fontWeight: 'bold' }}>{t('decorate.gender.boy')}</button>
            <button onClick={() => setGender('GIRL')} style={{ border: 'none', padding: '4px 12px', borderRadius: '15px', background: gender === 'GIRL' ? '#C0392B' : 'transparent', color: gender === 'GIRL' ? 'white' : '#C0392B', fontSize: '11px', fontWeight: 'bold' }}>{t('decorate.gender.girl')}</button>
          </div>
          <div style={{ width: '32px' }}></div>
        </div>

        {/* 预览区：现在点击衣服会变了！ */}
        <div style={{ height: '240px', background: '#E0C9A6', margin: '0 20px 15px', borderRadius: '20px', border: '4px solid #8B4513', position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
          
          {/* 背景 (SCENE) */}
          <AnimatePresence>
            {currentEquipped['SCENE'] === 'S02' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '120px', opacity: 0.2 }}>🖼️</motion.div>
            )}
          </AnimatePresence>
          
          {/* 模拟案台 */}
          <div style={{ position: 'absolute', bottom: '0', width: '100%', height: '80px', background: '#D2B48C', borderTop: '4px solid #8B4513', zIndex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '50px' }}>🪵</div>
          
          {/* 动态显示的小人形象 */}
          <AnimatePresence mode="wait">
            <motion.div 
              key={getDisplayCharacter() + gender} // 只有 ID 或性别变了才触发动画
              initial={{ y: 20, opacity: 0 }} 
              animate={{ y: 0, opacity: 1 }} 
              exit={{ y: -20, opacity: 0 }}
              style={{ fontSize: '120px', position: 'relative', zIndex: 2, filter: 'drop-shadow(0 4px 4px rgba(0,0,0,0.2))' }}
            >
              {getDisplayCharacter()}
            </motion.div>
          </AnimatePresence>

          {/* 摆件 (REAL) */}
          {currentEquipped['REAL'] && (
            <div style={{ position: 'absolute', right: '40px', bottom: '90px', fontSize: '45px', zIndex: 3 }}>
              {myDecorations.find(d => d.id === currentEquipped['REAL'])?.icon}
            </div>
          )}
        </div>

        {/* 分类标签 */}
        <div style={{ display: 'flex', justifyContent: 'space-around', borderBottom: '2px solid #E0C9A6', background: 'white' }}>
          {TABS.map(tab => (
            <div key={tab.id} onClick={() => setActiveTab(tab.id as any)} style={{ padding: '12px 0', width: '30%', textAlign: 'center', cursor: 'pointer', position: 'relative', color: activeTab === tab.id ? '#C0392B' : '#8B4513' }}>
              <span style={{ fontSize: '13px', fontWeight: 'bold' }}>{tab.icon} {tab.label}</span>
              {activeTab === tab.id && <div style={{ position: 'absolute', bottom: 0, left: '20%', width: '60%', height: '3px', background: '#C0392B' }}></div>}
            </div>
          ))}
        </div>

        {/* 装饰列表 */}
        <div style={{ flex: 1, padding: '15px', overflowY: 'auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            {myDecorations.filter(d => d.type === activeTab).map(deco => (
              <motion.div 
                key={deco.id} 
                whileTap={{ scale: 0.95 }}
                onClick={() => handleEquip(deco)}
                style={{
                  background: 'white', borderRadius: '15px', padding: '12px', textAlign: 'center',
                  border: currentEquipped[deco.type] === deco.id ? '2px solid #C0392B' : '1px solid #D2B48C',
                  cursor: 'pointer', position: 'relative', opacity: deco.isLocked ? 0.7 : 1
                }}
              >
                {deco.isLocked && <div style={{ position: 'absolute', top: '5px', right: '5px', fontSize: '12px' }}>🔒</div>}
                <div style={{ fontSize: '38px', margin: '5px 0' }}>{deco.icon}</div>
                <div style={{ fontSize: '10px', fontWeight: 'bold' }}>{deco.name}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}