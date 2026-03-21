import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// 1. 引入跳转钩子
import { useNavigate } from 'react-router-dom';

// --- 资源配置：请确保这些图片位于项目的 public/assets/ 文件夹中 ---
const ASSETS = {
  // 1. 部件
  parts: [
    { id: 'p1', url: '/assets/bobowu.png', name: '饽饽屋' },
    { id: 'p2', url: '/assets/xiaorenwu.png', name: '小人物' },
    { id: 'p3', url: '/assets/ruyi.png', name: '如意' }
  ],
  // 2. 装饰
  decorations: [
    { id: 'd1', url: '/assets/fuguihua.png', name: '富贵花' },
    { id: 'd2', url: '/assets/jixiangdie.png', name: '吉祥蝶' }
  ]
};

// 形状样式配置 (保持文字控制 shapes)
const SHAPE_STYLES: Record<string, string> = {
  '圆饽饽': '50%',
  '长饽饽': '40% 40% 30% 30%',
  '寿桃型': '50% 50% 20% 20% / 80% 80% 20% 20%',
  '花瓣型': '40% 60% 40% 60% / 60% 40% 60% 40%'
};

export default function GuofengCraftPro() {
  // 2. 初始化导航
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('NONE');
  const [message, setMessage] = useState('欢迎制作你的国风面点'); 
  
  // 面团核心状态
  const [doughColor, setDoughColor] = useState('#F9F3E5');
  const [doughScale, setDoughScale] = useState({ x: 1, y: 1 });
  const [doughShape, setDoughShape] = useState('圆饽饽');
  const [cutCount, setCutCount] = useState(1);

  // 存储拖拽到面团上的部件，增加了 scale(大小) 属性
  const [placedItems, setPlacedItems] = useState<{id: number; url: string; name: string; scale: number}[]>([]);
  // 记录当前选中的部件ID，用于调节大小
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null); 
  
  // 动画状态
  const [isFermenting, setIsFermenting] = useState(false);
  const [isSteaming, setIsSteaming] = useState(false);

  const constraintsRef = useRef(null);

  // --- 逻辑修改：基于用户 ID 保存作品 ---
  const saveWork = () => {
    // 获取当前账号 ID
    const currentId = localStorage.getItem('CURRENT_USER_ID') || '游客';
    // 动态生成账号专属的柜子
    const userStorageKey = `MY_BOBO_WORKS_${currentId}`;

    const newWork = {
      id: Date.now(),
      name: `${doughShape}·珍藏`,
      date: new Date().toLocaleDateString(),
      doughColor: doughColor,
      doughShape: doughShape,
      placedItems: placedItems, // 抓取所有摆放部件的数据
      tag: "匠心作"
    };

    // 读取该账号的本地存储，合并新作品，再存回去
    const existingWorks = JSON.parse(localStorage.getItem(userStorageKey) || '[]');
    localStorage.setItem(userStorageKey, JSON.stringify([newWork, ...existingWorks]));
    
    console.log(`作品已成功保存至账号: ${currentId}`);
  };

  // --- 交互处理逻辑 ---
  const handleAction = (label: string) => {
    if (label === '发酵') {
      setIsFermenting(true);
      setMessage("发酵中...");
      setTimeout(() => { setIsFermenting(false); setMessage("发酵完成"); }, 2000);
    } else if (label === '蒸') {
      setIsSteaming(true);
      setMessage("正在蒸制...");
      setTimeout(() => { setIsSteaming(false); setMessage("蒸完成"); }, 2000);
    } else if (label === '组装') {
      setMessage("组装成功，进行下一步吧");
    } else if (label === '完成') {
      setMessage("评分：100分！巧夺天工，国风传承大师！");
      saveWork();
    }
    setSelectedItemId(null);
  };

  const handleRolling = () => {
    setDoughScale(prev => ({ x: prev.x + 0.1, y: prev.y - 0.05 }));
    setMessage("擀面中...");
    setSelectedItemId(null);
  };

  const addPart = (url: string, name: string) => {
    const newItem = { id: Date.now(), url, name, scale: 1 };
    setPlacedItems([...placedItems, newItem]);
    setMessage(`已添加${name}，点击它可拖拽或调节大小`);
    setSelectedItemId(newItem.id);
  };

  const handleItemScaleChange = (newScale: number) => {
    setPlacedItems(placedItems.map(item =>
      item.id === selectedItemId ? { ...item, scale: newScale } : item
    ));
  };

  const GuofengBtn = ({ label, tab }: { label: string, tab?: string }) => (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={() => tab ? setActiveTab(tab) : handleAction(label)}
      style={{
        width: '90px', height: '42px', margin: '6px 0', borderRadius: '12px',
        border: '2px solid #8B4513', background: 'linear-gradient(to bottom, #FFF8E1, #FFE4B5)',
        color: '#5D2E0A', fontWeight: 'bold', fontSize: '14px', boxShadow: '0 4px 0 #8B5A2B', cursor: 'pointer'
      }}
    >
      {label}
    </motion.button>
  );

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#2D1B12', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', fontFamily: 'sans-serif' }}>      
      <div style={{
        width: '100%', maxWidth: '420px', height: '92vh', background: '#FDF5E6',
        borderRadius: '35px', border: '8px solid #3E2719', position: 'relative', display: 'flex', flexDirection: 'column', overflow: 'hidden'
      }}>        
        <button
          onClick={() => navigate('/home')}
          style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 100, background: '#8B4513', color: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', outline: 'none', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
        >
          ←
        </button>

        <div style={{ textAlign: 'center', marginTop: '15px' }}>
          <div style={{ background: '#C0392B', color: '#F1C40F', display: 'inline-block', padding: '5px 30px', borderRadius: '5px 5px 15px 15px', border: '2px solid #F1C40F', fontWeight: 'bold' }}>花饰国风</div>
        </div>

        <div style={{ flex: 1, display: 'flex', padding: '15px', alignItems: 'center' }}>          
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {['发酵', '组装', '蒸'].map(l => <GuofengBtn key={l} label={l} />)}
            <GuofengBtn label="切割" tab="CUT" />
          </div>

          <div style={{
            flex: 1, height: '260px', margin: '0 12px', backgroundColor: 'rgba(255,255,255,0.6)',
            borderRadius: '24px', border: '2px dashed #8B4513', padding: '15px',
            display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', alignContent: 'center',
            overflowY: 'auto', position: 'relative', overflowX: 'hidden'
          }}>
            <AnimatePresence mode="wait">
              {activeTab === 'NONE' && <motion.div key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ color: '#8B4513', textAlign: 'center', fontWeight: 'bold' }}>{message}</motion.div>}
              {activeTab === 'COLOR' && ['#E74C3C', '#E67E22', '#F1C40F', '#27AE60', '#1ABC9C', '#3498DB', '#9B59B6'].map(c => (
                <div key={c} onClick={() => { setDoughColor(c); setActiveTab('NONE'); }} style={{ width: '35px', height: '35px', background: c, margin: '6px', borderRadius: '50%', border: '2px solid white', cursor: 'pointer' }} />
              ))}
              {activeTab === 'SHAPE' && Object.keys(SHAPE_STYLES).map(s => (
                <button key={s} onClick={() => { setDoughShape(s); setActiveTab('NONE'); setMessage(`已变更为${s}`); }}
                  style={{ margin: '6px', padding: '10px 15px', border: '1px solid #8B4513', borderRadius: '8px', background: '#FFF', fontWeight: 'bold', cursor: 'pointer', color: '#5D2E0A' }}>
                  {s}
                </button>
              ))}
              {(activeTab === 'PARTS' || activeTab === 'DECORATE') && (activeTab === 'PARTS' ? ASSETS.parts : ASSETS.decorations).map(p => (
                <motion.img
                  key={p.id} src={p.url} onClick={() => addPart(p.url, p.name)}
                  style={{ width: '55px', height: '55px', margin: '8px', cursor: 'pointer', background: '#fff', borderRadius: '10px', border: '1px solid #eee', padding: '2px' }}
                  alt={p.name}
                  onError={(e) => { e.currentTarget.style.display = 'none'; alert(`图片加载失败: ${p.url}`); }}
                />
              ))}
              {activeTab === 'FILLING' && ['豆沙', '芝麻', '枣泥', '五仁'].map(f => (
                <button key={f} onClick={() => { setMessage(`已设置成${f}馅料`); setActiveTab('NONE'); }} style={{ margin: '5px', padding: '8px', border: '1px solid #8B4513', borderRadius: '8px' }}>{f}</button>
              ))}
              {activeTab === 'CUT' && [2, 3, 4].map(n => (
                <button key={n} onClick={() => { setCutCount(n); setActiveTab('NONE'); setMessage(`已平均切割成${n}份`); }}
                  style={{ width: '50px', height: '50px', margin: '10px', borderRadius: '50%', background: '#8B4513', color: 'white', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>
                  {n}份
                </button>
              ))}
            </AnimatePresence>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <GuofengBtn label="面团颜色" tab="COLOR" />
            <GuofengBtn label="面团形状" tab="SHAPE" />
            <GuofengBtn label="部件" tab="PARTS" />
            <GuofengBtn label="馅料" tab="FILLING" />
            <GuofengBtn label="装饰" tab="DECORATE" />
            <GuofengBtn label="完成" />
          </div>
        </div>

        <div style={{ height: '300px', backgroundColor: '#D2B48C', borderTop: '6px solid #8B4513', position: 'relative' }}>          
          <motion.div whileTap={{ scale: 0.9 }} onClick={() => { setDoughColor('#FFFFFF'); setMessage("已撒完面粉"); setSelectedItemId(null); }}
            style={{ position: 'absolute', top: '15px', left: '25px', width: '60px', height: '60px', background: '#FFF', borderRadius: '50%', border: '2px solid #8B4513', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px', zIndex: 10 }}>面粉</motion.div>
          <motion.div whileTap={{ x: [-5, 5, -5], rotate: -20 }} onClick={handleRolling}
            style={{ position: 'absolute', top: '20px', right: '25px', width: '100px', height: '35px', background: '#A0522D', borderRadius: '20px', border: '3px solid #5D2E0A', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#FFF', fontWeight: 'bold', cursor: 'pointer', transform: 'rotate(-10deg)', zIndex: 10 }}>擀面杖</motion.div>
          
          <AnimatePresence>
            {selectedItemId && (
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                style={{ position: 'absolute', bottom: '15px', left: '25px', right: '25px', height: '40px', background: 'rgba(255, 248, 225, 0.9)', borderRadius: '20px', border: '2px solid #8B4513', display: 'flex', alignItems: 'center', padding: '0 15px', zIndex: 30, boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}
              >
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#5D2E0A', marginRight: '10px' }}>大小:</label>
                <input 
                  type="range" min="0.5" max="2.0" step="0.1" 
                  value={placedItems.find(item => item.id === selectedItemId)?.scale || 1} 
                  onChange={(e) => handleItemScaleChange(parseFloat(e.target.value))}
                  style={{ flex: 1, cursor: 'pointer', accentColor: '#C0392B' }}
                />
                <button onClick={() => setSelectedItemId(null)} style={{ marginLeft: '10px', background: '#C0392B', color: '#fff', border: 'none', borderRadius: '50%', width: '20px', height: '20px', fontSize: '12px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>×</button>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={constraintsRef} style={{ position: 'absolute', bottom: '60px', left: '0', right: '0', display: 'flex', justifyContent: 'center', gap: '4px', padding: '0 30px', alignItems: 'flex-end', zIndex: 5 }}>
            {Array.from({ length: cutCount }).map((_, idx) => (
              <motion.div
                key={idx}
                animate={{ 
                  scale: isFermenting ? [1, 1.25, 1.2] : 1,
                  backgroundColor: doughColor,
                  rotate: isSteaming ? [0, -1, 1, 0] : 0
                }}
                transition={{ duration: 2 }}
                style={{
                  flex: 1, 
                  height: cutCount > 1 ? '70px' : '140px',
                  borderRadius: cutCount > 1 ? '4px' : SHAPE_STYLES[doughShape],
                  border: '3px solid #8B4513',
                  position: 'relative',
                  scaleX: doughScale.x / cutCount,
                  scaleY: doughScale.y,
                  boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
                  overflow: 'visible', 
                  cursor: 'default',
                  zIndex: selectedItemId ? 1 : 10 
                }}
                onClick={() => {
                   if(!selectedItemId && activeTab === 'NONE') setMessage("请开启侧边面板，或点击已添加的部件");
                }}
              >
                {placedItems.map(item => (
                  <motion.img
                    key={item.id} src={item.url} alt={item.name} drag dragConstraints={constraintsRef}
                    animate={{ 
                      scale: item.scale,
                      border: selectedItemId === item.id ? '2px dashed #C0392B' : '0px solid transparent',
                      boxShadow: selectedItemId === item.id ? '0 0 10px rgba(192, 57, 43, 0.5)' : 'none'
                    }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    style={{ 
                      width: '45px', height: '45px', position: 'absolute', top: '20%', left: '30%', 
                      cursor: 'grab', zIndex: selectedItemId === item.id ? 20 : 15,
                      borderRadius: selectedItemId === item.id ? '5px' : '0', padding: selectedItemId === item.id ? '2px' : '0'
                    }}
                    onDragStart={() => setSelectedItemId(item.id)}
                    onClick={(e) => {
                      e.stopPropagation(); 
                      setSelectedItemId(item.id); 
                    }}
                  />
                ))}
                {isSteaming && (
                  <motion.div animate={{ y: [-10, -60], opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 0.8 }} 
                    style={{ position: 'absolute', top: 0, width: '100%', textAlign: 'center', fontSize: '30px', zIndex: 1 }}>♨️</motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}