import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  // --- 逻辑：动态获取当前登录的 ID ---
  const [currentId, setCurrentId] = useState('游客');
  
  useEffect(() => {
    const savedId = localStorage.getItem('CURRENT_USER_ID') || '游客';
    setCurrentId(savedId);
  }, []);

  const CURRENT_USER = {
    id: currentId,
    name: t('profile.inheritor'),
    level: 2,
    avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Felix",
  };

  const MENU_ITEMS = [
    { id: 'backpack', label: t('profile.menu.backpack'), icon: '💼', path: '/Backpack' },
    { id: 'message', label: t('profile.menu.message'), icon: '💬', path: '/messages' },
    { id: 'orders', label: t('profile.menu.orders'), icon: '📜', path: '/Orders' },
    { id: 'tasks', label: t('profile.menu.tasks'), icon: '🏠', path: '/Task' },
    { id: 'decorate', label: t('profile.menu.decorate'), icon: '👍', path: '/DecoratePage' },
    { id: 'likes', label: t('profile.menu.likes'), icon: '❤️', path: '/LikesPage' },
    { id: 'collect', label: t('profile.menu.collect'), icon: '藏', path: '/Collection' },
    { id: 'wallet', label: t('profile.menu.wallet'), icon: '🏺', path: '/WalletPage' },
  ];

  const MenuBtn = ({ item }: { item: any }) => (
    <motion.div
      whileTap={{ scale: 0.9 }}
      onClick={() => item.path && navigate(item.path)}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}
    >
      <div style={{
        width: '70px', height: '70px', background: '#FFF3E0', borderRadius: '15px',
        border: '3px solid #D7CCC8', boxShadow: '0 4px 0 #BCAAA4',
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        fontSize: '30px', marginBottom: '8px'
      }}>
        {item.id === 'collect' ? <span style={{fontSize: '24px', color:'#8B4513', fontWeight:'bold'}}>{item.icon}</span> : item.icon}
      </div>
      <span style={{ fontSize: '14px', color: '#5D2E0A', fontWeight: 'bold' }}>{item.label}</span>
    </motion.div>
  );

  return (
    <div style={{ 
      width: '100vw', height: '100vh', 
      backgroundImage: 'url("/assets/background_wood.jpg")',
      backgroundSize: 'cover', backgroundPosition: 'center',
      display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' 
    }}>
      <div style={{
        width: '100%', maxWidth: '420px', height: '92vh', 
        background: 'rgba(253, 245, 230, 0.85)', backdropFilter: 'blur(5px)',
        borderRadius: '35px', border: '8px solid #3E2719', position: 'relative', display: 'flex', flexDirection: 'column'
      }}>
        
        {/* 返回按钮 */}
        <div style={{ padding: '20px 20px 0' }}>
          <button 
            onClick={() => navigate('/home')} 
            style={{ 
              background: '#8B4513', color: 'white', border: 'none', 
              borderRadius: '20px', padding: '5px 15px', fontSize: '12px', 
              cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center' 
            }}
          >
            {t('profile.returnHome')}
          </button>
        </div>

        {/* 头像信息区：已删除右侧图标 */}
        <div style={{ padding: '15px 20px', display: 'flex', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', border: '3px solid #FFF', overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.2)' }}>
              <img src={CURRENT_USER.avatar} alt="avatar" style={{ width: '100%' }} />
            </div>
            <div style={{ color: '#5D2E0A' }}>
              <div style={{ fontSize: '14px', fontWeight: 'bold' }}>{t('profile.level')} <span style={{color:'#F1C40F'}}>★ ★</span> ID</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', opacity: 0.8 }}>{CURRENT_USER.id}</div>
            </div>
          </div>
        </div>

        {/* 菜单网格 */}
        <div style={{ flex: 1, padding: '0 30px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px 10px', alignContent: 'start', marginTop: '20px' }}>
          {MENU_ITEMS.map(item => <MenuBtn key={item.id} item={item} />)}
        </div>

        {/* 底部操作区：已删除帮助中心、联系我们、个人设置 */}
        <div style={{ padding: '20px 30px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div 
            onClick={() => { localStorage.removeItem('CURRENT_USER_ID'); navigate('/login'); }}
            style={{ color: '#C0392B', fontSize: '14px', marginTop: '5px', cursor: 'pointer', fontWeight: 'bold', textShadow: '1px 1px 1px rgba(255,255,255,0.5)' }}
          >
            {t('profile.logout')}
          </div>
        </div>

        {/* 装饰图 */}
        <div style={{ height: '120px', padding: '0 20px', display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end', paddingBottom: '20px' }}>
           <img src="/assets/xiaorenwu.png" style={{ width: '60px' }} alt="" />
           <img src="/assets/bobowu.png" style={{ width: '80px' }} alt="" />
        </div>
      </div>
    </div>
  );
}