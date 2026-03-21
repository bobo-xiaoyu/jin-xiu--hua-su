import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// 1. 形状样式配置（确保与制作间一致）
const SHAPE_STYLES: Record<string, string> = {
  '圆饽饽': '50%',
  '长饽饽': '40% 40% 30% 30%',
  '寿桃型': '50% 50% 20% 20% / 80% 80% 20% 20%',
  '花瓣型': '40% 60% 40% 60% / 60% 40% 60% 40%'
};

export default function BackpackPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'WORKS' | 'ITEMS' | 'COUPONS'>('WORKS');
  const [works, setWorks] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [selectedWork, setSelectedWork] = useState<any>(null); // 用于放大查看

  const currentId = localStorage.getItem('CURRENT_USER_ID') || '游客';
  const assetsKey = `ASSETS_${currentId}`;

  useEffect(() => {
    // 加载杰作
    const worksKey = `MY_BOBO_WORKS_${currentId}`;
    setWorks(JSON.parse(localStorage.getItem(worksKey) || '[]'));

    // 加载资产（材料和奖券）
    const savedAssets = JSON.parse(localStorage.getItem(assetsKey) || '{"items":[], "coupons":[]}');
    setItems(savedAssets.items);
    setCoupons(savedAssets.coupons);
  }, [currentId]);

  // 作品微缩预览组件
  const BoboPreview = ({ work, size }: { work: any, size: string }) => (
    <div style={{ 
      width: size, height: size, backgroundColor: work.doughColor, 
      borderRadius: SHAPE_STYLES[work.doughShape] || '50%',
      border: '2px solid #8B4513', position: 'relative', overflow: 'hidden',
      display: 'flex', justifyContent: 'center', alignItems: 'center'
    }}>
      {work.placedItems?.map((item: any) => (
        <img key={item.id} src={item.url} style={{ position: 'absolute', width: '40%', transform: `scale(${item.scale})` }} alt="" />
      ))}
    </div>
  );

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#2D1B12', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', fontFamily: 'serif' }}>
      <div style={{
        width: '100%', maxWidth: '420px', height: '92vh', background: '#FDF5E6',
        borderRadius: '35px', border: '8px solid #3E2719', position: 'relative', display: 'flex', flexDirection: 'column'
      }}>
        
        {/* 顶部：返回 Profile */}
        <div style={{ padding: '20px', display: 'flex', alignItems: 'center', borderBottom: '2px solid #3E2719' }}>
          <button onClick={() => navigate('/profile')} style={{ background: '#8B4513', color: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}>←</button>
          <div style={{ flex: 1, textAlign: 'center', fontSize: '20px', fontWeight: 'bold', color: '#3E2719' }}>我的行囊</div>
        </div>

        {/* 导航 Tab */}
        <div style={{ display: 'flex', background: '#E0C9A6' }}>
          {[
            { id: 'WORKS', label: '杰作集', icon: '🎨' },
            { id: 'ITEMS', label: '材料库', icon: '🛠️' },
            { id: 'COUPONS', label: '奖券', icon: '🎫' }
          ].map(tab => (
            <div key={tab.id} onClick={() => setActiveTab(tab.id as any)}
              style={{ flex: 1, padding: '12px 0', textAlign: 'center', cursor: 'pointer', background: activeTab === tab.id ? '#FDF5E6' : 'transparent', fontWeight: 'bold' }}>
              {tab.label}
            </div>
          ))}
        </div>

        {/* 内容显示 */}
        <div style={{ flex: 1, padding: '15px', overflowY: 'auto' }}>
          <AnimatePresence mode="wait">
            {/* 1. 杰作集 */}
            {activeTab === 'WORKS' && (
              <motion.div key="works" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                {works.length === 0 ? <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#8B4513', marginTop: '40px' }}>行囊空空...</p> : 
                  works.map(work => (
                    <motion.div key={work.id} whileTap={{ scale: 0.95 }} onClick={() => setSelectedWork(work)}
                      style={{ background: '#FFF', borderRadius: '15px', border: '2px solid #8B4513', padding: '10px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}><BoboPreview work={work} size="60px" /></div>
                      <div style={{ fontSize: '12px', fontWeight: 'bold' }}>{work.name}</div>
                    </motion.div>
                  ))
                }
              </motion.div>
            )}

            {/* 2. 材料库 */}
            {activeTab === 'ITEMS' && (
              <motion.div key="items" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                {items.length === 0 ? <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#8B4513', marginTop: '40px' }}>暂无模具</p> : 
                  items.map(item => (
                    <div key={item.id} style={{ background: '#E0C9A6', borderRadius: '12px', border: '2px solid #8B4513', padding: '10px', textAlign: 'center' }}>
                      <div style={{ fontSize: '28px' }}>{item.icon}</div>
                      <div style={{ fontSize: '10px', fontWeight: 'bold' }}>{item.name}</div>
                    </div>
                  ))
                }
              </motion.div>
            )}

            {/* 3. 奖券 */}
            {activeTab === 'COUPONS' && (
              <motion.div key="coupons" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {coupons.length === 0 ? <p style={{ textAlign: 'center', color: '#8B4513', marginTop: '40px' }}>完成任务领取奖券</p> : 
                  coupons.map(cp => (
                    <div key={cp.id} style={{ background: 'white', border: '2px solid #C0392B', borderRadius: '10px', display: 'flex', marginBottom: '10px', overflow: 'hidden' }}>
                      <div style={{ background: '#C0392B', color: 'white', padding: '15px', display: 'flex', alignItems: 'center', fontWeight: 'bold' }}>奖</div>
                      <div style={{ padding: '8px 12px', flex: 1 }}>
                        <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{cp.name}</div>
                        <div style={{ fontSize: '10px', color: '#999' }}>有效期至: 2026-12-31</div>
                      </div>
                    </div>
                  ))
                }
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 详情查看弹窗 */}
        <AnimatePresence>
          {selectedWork && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedWork(null)}
              style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, borderRadius: '27px', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
              <div style={{ width: '90%', background: '#FDF5E6', borderRadius: '20px', padding: '30px', border: '5px solid #F1C40F' }} onClick={e => e.stopPropagation()}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#C0392B', marginBottom: '15px' }}>{selectedWork.name}</div>
                  <div style={{ display: 'inline-block', background: 'white', padding: '20px', borderRadius: '15px', border: '2px solid #8B4513' }}>
                    <BoboPreview work={selectedWork} size="150px" />
                  </div>
                  <p style={{ marginTop: '15px', color: '#8B4513' }}>创作日期: {selectedWork.date}</p>
                  <button onClick={() => setSelectedWork(null)} style={{ marginTop: '15px', background: '#C0392B', color: 'white', border: 'none', padding: '10px 30px', borderRadius: '20px' }}>收起</button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div style={{ padding: '15px', textAlign: 'center', background: '#D2B48C', borderTop: '4px solid #8B4513' }}>
           <div style={{ fontSize: '12px', color: '#5D2E0A', fontWeight: 'bold' }}>匠人: {currentId}</div>
        </div>
      </div>
    </div>
  );
}