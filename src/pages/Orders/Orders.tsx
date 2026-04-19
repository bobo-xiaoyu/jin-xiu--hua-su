import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function OrdersPage() {
  const navigate = useNavigate();
  const currentId = localStorage.getItem('CURRENT_USER_ID') || '游客';
  const { t } = useTranslation();

  // 状态：线上/线下切换、搜索编号
  const [activeTab, setActiveTab] = useState<'ONLINE' | 'OFFLINE'>('ONLINE');
  const [searchId, setSearchId] = useState('');
  
  // 数据：模拟线上 NPC 订单
  const [onlineOrders] = useState([
    { id: 'ORD5973', customer: '李大婶', demand: '红色的寿桃 (过寿用)', reward: 150, status: '待交付', icon: '👵' },
    { id: 'ORD6688', customer: '王掌柜', demand: '如意圆饽饽 (开业庆)', reward: 300, status: '进行中', icon: '👨‍💼' },
    { id: 'ORD1234', customer: '小书童', demand: '白色的长饽饽 (练手用)', reward: 50, status: '已完成', icon: '👦' },
  ]);

  // 数据：动态获取线下购物记录 (从商城买的东西)
  const [offlineRecords, setOfflineRecords] = useState<any[]>([]);

  useEffect(() => {
    // 从行囊资产里反推购物记录，或者直接从商城购买逻辑里存的记录里读
    const assetsKey = `ASSETS_${currentId}`;
    const assets = JSON.parse(localStorage.getItem(assetsKey) || '{"items":[]}');
    // 过滤出从商城购买的物品作为“线下订单/记录”
    setOfflineRecords(assets.items.filter((i: any) => i.desc === '工坊直供').reverse());
  }, [currentId]);

  // 搜索过滤
  const displayOnline = onlineOrders.filter(o => o.id.includes(searchId) || o.customer.includes(searchId));

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#2D1B12', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', fontFamily: 'serif' }}>
      <div style={{
        width: '100%', maxWidth: '420px', height: '92vh', background: '#FDF5E6',
        borderRadius: '35px', border: '8px solid #3E2719', position: 'relative', display: 'flex', flexDirection: 'column'
      }}>
        
        {/* 顶部：返回 Profile */}
        <div style={{ padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #3E2719' }}>
          <button onClick={() => navigate('/profile')} style={{ background: '#8B4513', color: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}>←</button>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#3E2719' }}>{t('orders.title')}</div>
          <div style={{ width: '32px' }}></div> {/* 占位平衡 */}
        </div>

        {/* 线上线下切换 */}
        <div style={{ display: 'flex', margin: '15px 20px', background: '#E0C9A6', borderRadius: '15px', padding: '4px' }}>
          <div 
            onClick={() => setActiveTab('ONLINE')}
            style={{ flex: 1, textAlign: 'center', padding: '10px', borderRadius: '12px', cursor: 'pointer', background: activeTab === 'ONLINE' ? '#C0392B' : 'transparent', color: activeTab === 'ONLINE' ? 'white' : '#5D2E0A', fontWeight: 'bold' }}
          >
            {t('orders.online')}
          </div>
          <div 
            onClick={() => setActiveTab('OFFLINE')}
            style={{ flex: 1, textAlign: 'center', padding: '10px', borderRadius: '12px', cursor: 'pointer', background: activeTab === 'OFFLINE' ? '#C0392B' : 'transparent', color: activeTab === 'OFFLINE' ? 'white' : '#5D2E0A', fontWeight: 'bold' }}
          >
            {t('orders.offline')}
          </div>
        </div>

        {/* 搜索编号 */}
        <div style={{ padding: '0 20px 15px' }}>
          <div style={{ display: 'flex', background: 'white', borderRadius: '20px', border: '2px solid #8B4513', padding: '8px 15px' }}>
            <span style={{ marginRight: '10px' }}>🔍</span>
            <input 
              type="text" 
              placeholder={t('orders.searchPlaceholder')} 
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              style={{ border: 'none', outline: 'none', flex: 1, fontSize: '14px', background: 'transparent' }}
            />
          </div>
        </div>

        {/* 列表区 */}
        <div style={{ flex: 1, padding: '0 20px', overflowY: 'auto' }}>
          <AnimatePresence mode="wait">
            {activeTab === 'ONLINE' ? (
              <motion.div key="online" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {displayOnline.map(order => (
                  <div key={order.id} style={{ background: 'white', border: '2px solid #8B4513', borderRadius: '20px', padding: '15px', marginBottom: '15px', boxShadow: '0 4px 0 #D2B48C' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontWeight: 'bold' }}>{order.icon} {order.customer}</span>
                      <span style={{ fontSize: '10px', color: '#999' }}>#{order.id}</span>
                    </div>
                    <div style={{ fontSize: '13px', background: '#FDF5E6', padding: '10px', borderRadius: '10px', border: '1px dashed #D2B48C', color: '#5D2E0A' }}>
                      {t('orders.demand')}{order.demand}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                      <span style={{ color: '#C0392B', fontWeight: 'bold' }}>{t('orders.reward', { reward: order.reward })}</span>
                      <button 
                        onClick={() => navigate('/craft')}
                        style={{ background: '#8B4513', color: 'white', border: 'none', padding: '5px 15px', borderRadius: '15px', fontSize: '12px' }}
                      >
                        {order.status === '已完成' ? t('orders.makeAgain') : t('orders.goCraft')}
                      </button>
                    </div>
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.div key="offline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {offlineRecords.length === 0 ? (
                  <div style={{ textAlign: 'center', marginTop: '50px', color: '#8B4513' }}>
                    <div style={{ fontSize: '40px' }}>🛍️</div>
                    <p>{t('orders.noPurchases')}</p>
                  </div>
                ) : (
                  offlineRecords.map((rec, idx) => (
                    <div key={idx} style={{ background: 'white', borderRadius: '15px', border: '2px solid #D2B48C', padding: '15px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <div style={{ fontSize: '30px' }}>{rec.icon}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{rec.name}</div>
                        <div style={{ fontSize: '10px', color: '#999' }}>{t('orders.workshopStub')}</div>
                      </div>
                      <div style={{ fontSize: '12px', color: '#27AE60', fontWeight: 'bold' }}>{t('orders.stored')}</div>
                    </div>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 底部：名望系统 */}
        <div style={{ padding: '20px', background: '#D2B48C', borderTop: '4px solid #8B4513', borderRadius: '0 0 27px 27px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '5px', fontWeight: 'bold' }}>
            <span>{t('orders.reputation')}</span>
            <span>{t('orders.level2')}</span>
          </div>
          <div style={{ height: '8px', background: 'white', borderRadius: '4px', overflow: 'hidden' }}>
            <motion.div initial={{ width: 0 }} animate={{ width: '65%' }} style={{ height: '100%', background: '#C0392B' }} />
          </div>
        </div>

      </div>
    </div>
  );
}