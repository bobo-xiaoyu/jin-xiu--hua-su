import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function WalletPage() {
  const navigate = useNavigate();
  const currentId = localStorage.getItem('CURRENT_USER_ID') || '游客';
  const { t } = useTranslation();

  const [gold, setGold] = useState(0);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    // 1. 读取当前金币余额
    const savedGold = parseInt(localStorage.getItem(`USER_GOLD_${currentId}`) || '500');
    setGold(savedGold);

    // 2. 读取金币流转记录
    const savedHistory = JSON.parse(localStorage.getItem(`GOLD_HISTORY_${currentId}`) || '[]');
    
    // 【核心修复】：如果历史为空，生成实时的入驻奖励
    if (savedHistory.length === 0) {
      // 动态获取当前时间，格式为 YYYY-MM-DD
      const today = new Date().toISOString().split('T')[0]; 
      
      const initialHistory = [{ 
        id: 1, 
        type: 'IN', 
        reason: '新匠人入驻奖励', 
        amount: 500, 
        time: today // 👈 这里现在是实时的了
      }];
      
      setHistory(initialHistory);
      localStorage.setItem(`GOLD_HISTORY_${currentId}`, JSON.stringify(initialHistory));
    } else {
      // 因为商城里是按 [新记录, ...旧记录] 存的，所以这里直接显示即可，不需要 reverse()
      // 如果你发现显示顺序反了，再加回 .reverse()
      setHistory(savedHistory); 
    }
  }, [currentId]);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#2D1B12', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', fontFamily: 'serif' }}>
      <div style={{ width: '100%', maxWidth: '420px', height: '92vh', background: '#FDF5E6', borderRadius: '35px', border: '8px solid #3E2719', position: 'relative', display: 'flex', flexDirection: 'column' }}>
        
        {/* 顶部导航 */}
        <div style={{ padding: '20px', background: '#27AE60', color: 'white', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <button onClick={() => navigate('/profile')} style={{ background: 'none', border: 'none', color: 'white', fontSize: '20px', cursor: 'pointer' }}>←</button>
          <span style={{ fontWeight: 'bold' }}>💰 {t('wallet.title')}</span>
        </div>

        {/* 余额卡片 */}
        <div style={{ padding: '30px 20px', textAlign: 'center', background: 'white', borderBottom: '2px dashed #E0C9A6' }}>
          <div style={{ fontSize: '14px', color: '#999', marginBottom: '10px' }}>{t('wallet.currentBalance')}</div>
          <motion.div 
            initial={{ scale: 0.5 }} 
            animate={{ scale: 1 }} 
            style={{ fontSize: '48px', fontWeight: 'black', color: '#27AE60', fontFamily: 'monospace' }}
          >
            {gold}
          </motion.div>
        </div>

        {/* 流水明细 */}
        <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
          <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#8B4513', marginBottom: '15px' }}>📜 {t('wallet.transactionHistory')}</div>
          
          {history.length > 0 ? history.map((item, index) => (
            <div key={item.id || index} style={{ 
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
              padding: '12px 0', borderBottom: '1px solid #E0C9A6' 
            }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#3E2719' }}>{item.reason}</div>
                {/* 这里渲染的就是存入的动态日期 */}
                <div style={{ fontSize: '10px', color: '#999', marginTop: '4px' }}>{item.time}</div>
              </div>
              <div style={{ 
                fontSize: '16px', fontWeight: 'bold', 
                color: item.type === 'IN' ? '#27AE60' : '#E74C3C' 
              }}>
                {item.type === 'IN' ? '+' : '-'}{item.amount}
              </div>
            </div>
          )) : (
            <div style={{ textAlign: 'center', marginTop: '50px', color: '#BBB', fontSize: '12px' }}>{t('wallet.noTransactions')}</div>
          )}
        </div>

        {/* 底部贴心提示 */}
        <div style={{ padding: '20px', textAlign: 'center', fontSize: '11px', color: '#999', lineHeight: '1.6' }}>
          {t('wallet.tip')}
        </div>

      </div>
    </div>
  );
}