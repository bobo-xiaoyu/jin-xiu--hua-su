import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function MessagesPage() {
  const navigate = useNavigate();
  const currentId = localStorage.getItem('CURRENT_USER_ID') || '游客';
  const { t } = useTranslation();
  
  // 模拟消息数据（实际开发中可以从 localStorage 的 MESSAGE_DB 读取）
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'SHOP',
      sender: '锦绣工坊',
      title: '包裹已发出',
      content: '您购买的【寿桃木模】已由工坊打包发出，正由顺丰镖局运送中。',
      time: '10:30',
      isRead: false,
      avatar: '📦'
    },
    {
      id: 2,
      type: 'COMMUNITY',
      sender: '威海王师傅',
      title: '作品获赞',
      content: '王师傅点赞了你的作品【龙凤呈祥】，并留言：手法精妙！',
      time: '昨天',
      isRead: true,
      avatar: '👨‍🍳'
    },
    {
      id: 3,
      type: 'SYSTEM',
      sender: '锦绣小助手',
      title: '名望提升',
      content: '恭喜！您的传承名望达到 Lv.2 略有小成。',
      time: '前天',
      isRead: true,
      avatar: '🏮'
    }
  ]);

  const markAsRead = (id: number) => {
    setMessages(messages.map(m => m.id === id ? { ...m, isRead: true } : m));
  };

  const deleteMessage = (id: number) => {
    setMessages(messages.filter(m => m.id !== id));
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#2D1B12', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', fontFamily: 'serif' }}>
      <div style={{
        width: '100%', maxWidth: '420px', height: '92vh', background: '#FDF5E6',
        borderRadius: '35px', border: '8px solid #3E2719', position: 'relative', display: 'flex', flexDirection: 'column'
      }}>
        
        {/* 顶部：书卷风格标题 */}
        <div style={{ 
          padding: '25px 20px', background: '#C0392B', color: 'white', 
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          borderRadius: '27px 27px 0 0', boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
        }}>
          <button onClick={() => navigate('/home')} style={{ background: 'none', border: 'none', color: 'white', fontSize: '20px', cursor: 'pointer' }}>←</button>
          <span style={{ fontSize: '20px', fontWeight: 'bold', letterSpacing: '2px' }}>{t('messages.title')}</span>
          <div style={{ width: '20px' }}></div>
        </div>

        {/* 消息列表 */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
          <AnimatePresence>
            {messages.length > 0 ? messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onClick={() => markAsRead(msg.id)}
                style={{
                  background: 'white', borderRadius: '15px', padding: '15px', marginBottom: '12px',
                  border: msg.isRead ? '1px solid #E0C9A6' : '2px solid #C0392B',
                  position: 'relative', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
                }}
              >
                {/* 未读红点 */}
                {!msg.isRead && (
                  <div style={{ position: 'absolute', top: '10px', right: '10px', width: '8px', height: '8px', background: '#C0392B', borderRadius: '50%' }}></div>
                )}

                <div style={{ display: 'flex', gap: '15px' }}>
                  <div style={{ fontSize: '30px', background: '#FDF5E6', width: '50px', height: '50px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', border: '1px solid #E0C9A6' }}>
                    {msg.avatar}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <span style={{ fontWeight: 'bold', color: '#3E2719', fontSize: '15px' }}>{msg.sender}</span>
                      <span style={{ fontSize: '11px', color: '#999' }}>{msg.time}</span>
                    </div>
                    <div style={{ fontWeight: 'bold', fontSize: '13px', color: '#C0392B', marginBottom: '4px' }}>{msg.title}</div>
                    <div style={{ fontSize: '12px', color: '#5D2E0A', lineHeight: '1.4' }}>{msg.content}</div>
                  </div>
                </div>

                {/* 滑动/点击删除按钮预览 */}
                <div 
                  onClick={(e) => { e.stopPropagation(); deleteMessage(msg.id); }}
                  style={{ textAlign: 'right', marginTop: '10px', fontSize: '12px', color: '#BBB' }}
                >
                  {t('messages.clearRecord')}
                </div>
              </motion.div>
            )) : (
              <div style={{ textAlign: 'center', marginTop: '100px', color: '#8B4513' }}>
                <div style={{ fontSize: '50px', marginBottom: '10px' }}>🍃</div>
                <p>{t('messages.noMessages')}</p>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* 底部提示 */}
        <div style={{ padding: '15px', textAlign: 'center', fontSize: '12px', color: '#8B4513', opacity: 0.7 }}>
          {t('messages.tip')}
        </div>
      </div>
    </div>
  );
}