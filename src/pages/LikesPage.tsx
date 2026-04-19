import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function LikesPage() {
  const navigate = useNavigate();
  const currentId = localStorage.getItem('CURRENT_USER_ID') || '游客';
  const { t } = useTranslation();
  const [likes, setLikes] = useState<any[]>([]);

  // 【核心】：从本地存储实时抓取你的点赞记录
  useEffect(() => {
    const storageKey = `MY_LIKES_${currentId}`;
    const realLikes = JSON.parse(localStorage.getItem(storageKey) || '[]');
    setLikes(realLikes);
  }, [currentId]);

  // 取消点赞的功能（直接在列表里删）
  const removeLike = (id: number) => {
    const storageKey = `MY_LIKES_${currentId}`;
    const updated = likes.filter(item => item.id !== id);
    setLikes(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#2D1B12', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
      <div style={{ width: '100%', maxWidth: '420px', height: '92vh', background: '#FDF5E6', borderRadius: '35px', border: '8px solid #3E2719', display: 'flex', flexDirection: 'column' }}>
        
        {/* 顶部导航 */}
        <div style={{ padding: '20px', background: '#E74C3C', color: 'white', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <button onClick={() => navigate('/profile')} style={{ background: 'none', border: 'none', color: 'white', fontSize: '20px', cursor: 'pointer' }}>←</button>
          <span style={{ fontWeight: 'bold' }}>❤️ {t('likes.title')}</span>
        </div>

        {/* 动态列表 */}
        <div style={{ flex: 1, padding: '15px', overflowY: 'auto' }}>
          {likes.length > 0 ? (
            likes.map((item) => (
              <motion.div
                key={item.id}
                layout // 增加平滑删除动画
                style={{
                  background: 'white', borderRadius: '15px', padding: '12px', marginBottom: '10px',
                  display: 'flex', alignItems: 'center', border: '1px solid #E0C9A6'
                }}
              >
                <div style={{ fontSize: '30px', marginRight: '15px' }}>{item.image}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#333' }}>{item.title}</div>
                  <div style={{ fontSize: '11px', color: '#999' }}>{t('likes.author')}: {item.author}</div>
                </div>
                {/* 允许在这里直接取消点赞 */}
                <button 
                  onClick={() => removeLike(item.id)}
                  style={{ background: 'none', border: 'none', color: '#E74C3C', cursor: 'pointer', fontSize: '18px' }}
                >
                  ❤️
                </button>
              </motion.div>
            ))
          ) : (
            <div style={{ textAlign: 'center', marginTop: '100px', opacity: 0.5 }}>
              <div style={{ fontSize: '40px' }}>🏜️</div>
              <p>{t('likes.empty')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}