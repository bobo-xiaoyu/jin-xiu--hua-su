import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// 形状样式配置（需与Craft页保持一致）
const SHAPE_STYLES: Record<string, string> = {
  '圆花酥': '50%',
  '长花酥': '40% 40% 30% 30%',
  '寿桃型': '50% 50% 20% 20% / 80% 80% 20% 20%',
  '花瓣型': '40% 60% 40% 60% / 60% 40% 60% 40%'
};

export default function GalleryPage() {
  const navigate = useNavigate();
  const [selectedWork, setSelectedWork] = useState<any>(null);
  const [works, setWorks] = useState<any[]>([]);
  const { t } = useTranslation();

  // 动态获取当前账号的存储键名
  const currentId = localStorage.getItem('CURRENT_USER_ID') || '游客';
  const userStorageKey = `MY_BOBO_WORKS_${currentId}`;

  // 页面加载时读取当前账号的作品
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(userStorageKey) || '[]');
    setWorks(saved);
  }, [userStorageKey]);

  // 删除作品逻辑
  const deleteWork = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (window.confirm(t('story.deleteConfirm'))) {
      const updatedWorks = works.filter(work => work.id !== id);
      localStorage.setItem(userStorageKey, JSON.stringify(updatedWorks));
      setWorks(updatedWorks);
    }
  };

  // 内部小组件：用于渲染微缩版作品预览
  const BoboPreview = ({ work, size }: { work: any, size: string }) => {
    // 如果有图片，直接显示图片
    if (work.image) {
      return (
        <div style={{
          width: size, height: size,
          borderRadius: SHAPE_STYLES[work.doughShape] || '50%',
          border: '2px solid #8B4513',
          position: 'relative', overflow: 'hidden',
          display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <img
            src={work.image}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              pointerEvents: 'none'
            }}
            alt={work.name}
          />
        </div>
      );
    }

    // 否则显示面团颜色和放置的物品
    return (
      <div style={{
        width: size, height: size,
        backgroundColor: work.doughColor,
        borderRadius: SHAPE_STYLES[work.doughShape] || '50%',
        border: '2px solid #8B4513',
        position: 'relative', overflow: 'hidden',
        display: 'flex', justifyContent: 'center', alignItems: 'center'
      }}>
        {work.placedItems?.map((item: any) => (
          <img
            key={item.id}
            src={item.url}
            style={{
              position: 'absolute',
              width: '40%',
              transform: `scale(${item.scale})`,
              pointerEvents: 'none'
            }}
            alt=""
          />
        ))}
      </div>
    );
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#2D1B12', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', fontFamily: 'serif' }}>
      
      <div style={{
        width: '100%', maxWidth: '420px', height: '92vh', background: '#FDF5E6',
        borderRadius: '35px', border: '8px solid #3E2719', position: 'relative', display: 'flex', flexDirection: 'column'
      }}>
        
        {/* --- 修改处：返回按钮跳转到 Home --- */}
        <button 
          onClick={() => navigate('/home')} 
          style={{ position: 'absolute', top: '22px', left: '22px', zIndex: 100, background: '#8B4513', color: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
        >
          ←
        </button>

        <div style={{ textAlign: 'center', marginTop: '15px' }}>
          <div style={{ background: '#C0392B', color: '#F1C40F', display: 'inline-block', padding: '5px 25px', borderRadius: '8px 8px 20px 20px', border: '2px solid #F1C40F', fontWeight: 'bold' }}>
            {t('story.title', { user: currentId })}
          </div>
        </div>

        {/* 多宝阁网格区 */}
        <div style={{ 
          flex: 1, padding: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', 
          gap: '15px', overflowY: 'auto', alignContent: 'start' 
        }}>
          {works.length === 0 ? (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', color: '#8B4513', marginTop: '50px' }}>
              {t('story.empty')}
            </div>
          ) : (
            works.map((work) => (
              <motion.div
                key={work.id}
                whileHover={{ scale: 1.05 }}
                onClick={() => setSelectedWork(work)}
                style={{
                  aspectRatio: '1/1', background: 'transparent', borderRadius: '15px',
                  border: '3px solid #8B4513', position: 'relative', overflow: 'hidden',
                  display: 'flex', justifyContent: 'center', alignItems: 'center',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.1)', cursor: 'pointer'
                }}
              >
                <div 
                  onClick={(e) => deleteWork(e, work.id)}
                  style={{ 
                    position: 'absolute', top: '5px', right: '5px', 
                    width: '20px', height: '20px', background: '#C0392B', 
                    color: 'white', borderRadius: '4px', display: 'flex', 
                    justifyContent: 'center', alignItems: 'center', 
                    fontSize: '14px', zIndex: 12, fontWeight: 'bold'
                  }}
                >
                  ×
                </div>

                <div style={{ position: 'absolute', top: '5px', left: '5px', background: '#D6A75E', color: 'white', fontSize: '10px', padding: '2px 6px', borderRadius: '4px', zIndex: 10 }}>
                  {t('story.craftsmanship')}
                </div>
                
                <BoboPreview work={work} size="70px" />
                
                <div style={{ position: 'absolute', bottom: 0, width: '100%', background: 'rgba(139,69,19,0.8)', color: 'white', fontSize: '11px', textAlign: 'center', padding: '4px 0' }}>
                  {work.name}
                </div>
              </motion.div>
            ))
          )}
        </div>

        <div style={{ height: '80px', background: '#D2B48C', borderTop: '6px solid #8B4513', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ fontSize: '12px', color: '#5D2E0A', opacity: 0.7 }}>{t('story.currentArtisan', { user: currentId })}</div>
        </div>

        {/* 详情查看弹窗 */}
        <AnimatePresence>
          {selectedWork && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 200, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}
              onClick={() => setSelectedWork(null)}
            >
              <motion.div
                initial={{ scale: 0.8 }} animate={{ scale: 1 }}
                style={{ width: '90%', background: '#FDF5E6', borderRadius: '25px', border: '5px solid #F1C40F', padding: '30px', textAlign: 'center' }}
                onClick={(e) => e.stopPropagation()}
              >
                <div style={{ color: '#C0392B', fontSize: '22px', fontWeight: 'bold', marginBottom: '10px' }}>{selectedWork.name}</div>
                <div style={{ width: '100%', height: '180px', background: 'transparent', borderRadius: '15px', border: '2px solid #8B4513', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '15px' }}>
                  <BoboPreview work={selectedWork} size="140px" />
                </div>
                <div style={{ color: '#5D2E0A', fontSize: '14px' }}>{t('story.creationDate', { date: selectedWork.date })}</div>
                <button 
                  onClick={() => setSelectedWork(null)}
                  style={{ marginTop: '20px', padding: '10px 30px', background: '#C0392B', color: 'white', border: 'none', borderRadius: '20px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  {t('story.close')}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}