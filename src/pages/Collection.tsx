import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function CollectionPage() {
  const navigate = useNavigate();
  const [activeType, setActiveType] = useState<'VOICE' | 'GENE' | 'JARGON'>('GENE');

  // 模拟收藏数据
  const myCollections = {
    GENE: [
      { id: 1, name: '如意纹', icon: '🌀', story: '寓意吉祥如意，常见于饽饽底座。' },
      { id: 2, name: '石榴红', icon: '🍎', story: '多子多福的色彩，纯天然色素。' }
    ],
    JARGON: [
      { id: 3, name: '“真俊”', icon: '🗣️', story: '胶东话，夸奖饽饽捏得生动传神。' },
      { id: 4, name: '“起发”', icon: '📈', story: '指面团发酵得好，寓意兴隆。' }
    ],
    VOICE: [
      { id: 5, name: '剪花声', icon: '✂️', story: '咔嚓咔嚓...指尖在花瓣上的舞蹈。' },
      { id: 6, name: '蒸汽声', icon: '💨', story: '呼—— 这一锅饽饽马上就要出炉。' }
    ]
  };

  return (
    <div style={{ 
      width: '100vw', height: '100vh', background: '#2D1B12', 
      display: 'flex', justifyContent: 'center', alignItems: 'center', 
      overflow: 'hidden', fontFamily: 'serif' 
    }}>
      {/* 手机容器：确保竖屏比例 */}
      <div style={{
        width: '100%', maxWidth: '420px', height: '92vh', background: '#FDF5E6',
        borderRadius: '35px', border: '8px solid #3E2719', position: 'relative', 
        display: 'flex', flexDirection: 'column', overflow: 'hidden'
      }}>
        
        {/* 1. 顶部导航栏：带返回按钮 */}
        <div style={{ 
          padding: '20px', background: '#C0392B', color: 'white', 
          display: 'flex', alignItems: 'center', gap: '15px' 
        }}>
          <button 
            onClick={() => navigate('/profile')} // 返回“我的”页面
            style={{ 
              background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', 
              width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer',
              display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '18px'
            }}
          >
            ←
          </button>
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '18px' }}>非遗·珍藏阁</div>
            <div style={{ fontSize: '10px', opacity: 0.8 }}>收录匠心瞬间</div>
          </div>
        </div>

        {/* 2. 顶部标签切换 */}
        <div style={{ 
          display: 'flex', gap: '8px', padding: '15px', 
          background: 'white', borderBottom: '1px solid #E0C9A6' 
        }}>
          {[
            { id: 'GENE', label: '纹样', icon: '🎨' },
            { id: 'JARGON', label: '切口', icon: '📜' },
            { id: 'VOICE', label: '音痕', icon: '🎧' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveType(tab.id as any)}
              style={{
                flex: 1, padding: '8px 0', borderRadius: '12px', fontSize: '11px',
                border: 'none',
                background: activeType === tab.id ? '#C0392B' : '#F5F5F5',
                color: activeType === tab.id ? 'white' : '#8B4513',
                fontWeight: 'bold', transition: '0.2s'
              }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* 3. 藏品展示区：可滚动 */}
        <div style={{ flex: 1, padding: '15px', overflowY: 'auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <AnimatePresence mode="wait">
              {myCollections[activeType].map(item => (
                <motion.div
                  key={item.id}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  style={{
                    background: 'white', padding: '15px', borderRadius: '20px',
                    boxShadow: '0 4px 10px rgba(139, 69, 19, 0.05)', 
                    border: '1px solid #E0C9A6', textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '40px', marginBottom: '8px' }}>{item.icon}</div>
                  <div style={{ fontWeight: 'bold', color: '#3E2719', fontSize: '13px', marginBottom: '4px' }}>{item.name}</div>
                  <div style={{ fontSize: '10px', color: '#8B4513', lineHeight: '1.4', opacity: 0.7 }}>{item.story}</div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div style={{ marginTop: '30px', textAlign: 'center', fontSize: '10px', color: '#BBB' }}>
            🏮 更多珍藏请前往工坊探索
          </div>
        </div>

      </div>
    </div>
  );
}