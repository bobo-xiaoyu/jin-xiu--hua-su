import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';


export default function TasksPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const currentId = localStorage.getItem('CURRENT_USER_ID') || '游客';
  const tasksKey = `TASKS_STATUS_${currentId}`;
  const assetsKey = `ASSETS_${currentId}`;

  const [tasks, setTasks] = useState<any[]>([]);
  const [userStats, setUserStats] = useState({ workCount: 0, hasSigned: false });

  // 任务数据定义（从翻译获取）
  const INITIAL_TASKS = [
    { id: 't1', title: t('tasks.tasks.0.title'), desc: t('tasks.tasks.0.desc'), goal: 1, rewardType: 'COUPON', rewardName: t('tasks.tasks.0.rewardName'), rewardVal: '🎫' },
    { id: 't2', title: t('tasks.tasks.1.title'), desc: t('tasks.tasks.1.desc'), goal: 1, rewardType: 'GOLD', rewardName: t('tasks.tasks.1.rewardName'), rewardVal: 50 },
    { id: 't3', title: t('tasks.tasks.2.title'), desc: t('tasks.tasks.2.desc'), goal: 5, rewardType: 'ITEM', rewardName: t('tasks.tasks.2.rewardName'), rewardVal: '🌸' },
  ];

  // 1. 初始化加载任务状态和用户成就
  useEffect(() => {
    // 获取用户作品数
    const works = JSON.parse(localStorage.getItem(`MY_BOBO_WORKS_${currentId}`) || '[]');
    const savedStatus = JSON.parse(localStorage.getItem(tasksKey) || '{}');
    
    setUserStats({ workCount: works.length, hasSigned: savedStatus.hasSigned || false });
    
    // 合并任务进度
    const updatedTasks = INITIAL_TASKS.map(task => {
      let progress = 0;
      if (task.id === 't1') progress = works.length >= 1 ? 1 : 0;
      if (task.id === 't2') progress = savedStatus.hasSigned ? 1 : 0;
      if (task.id === 't3') progress = works.length;

      return {
        ...task,
        progress,
        isCompleted: progress >= task.goal,
        isClaimed: savedStatus[task.id] || false
      };
    });
    setTasks(updatedTasks);
  }, [currentId]);

  // 2. 领取奖励逻辑
  const claimReward = (task: any) => {
    if (task.isClaimed || !task.isCompleted) return;

    // 更新任务状态
    const savedStatus = JSON.parse(localStorage.getItem(tasksKey) || '{}');
    savedStatus[task.id] = true;
    localStorage.setItem(tasksKey, JSON.stringify(savedStatus));

    // 发放资产到背包
    const assets = JSON.parse(localStorage.getItem(assetsKey) || '{"items":[], "coupons":[]}');
    if (task.rewardType === 'COUPON') {
      assets.coupons.push({ id: Date.now(), name: task.rewardName, value: '¥5', date: '2026-12-31' });
    } else if (task.rewardType === 'ITEM') {
      assets.items.push({ id: Date.now(), name: task.rewardName, icon: task.rewardVal, desc: t('tasks.rewardDesc') });
    }
    localStorage.setItem(assetsKey, JSON.stringify(assets));

    // 更新本地状态显示
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, isClaimed: true } : t));
    alert(t('tasks.rewardSuccess', { reward: task.rewardName }));
  };

  // 3. 签到逻辑
  const handleSignIn = () => {
    const savedStatus = JSON.parse(localStorage.getItem(tasksKey) || '{}');
    savedStatus.hasSigned = true;
    localStorage.setItem(tasksKey, JSON.stringify(savedStatus));
    window.location.reload(); // 刷新以更新任务列表
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#2D1B12', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: 'serif' }}>
      <div style={{
        width: '100%', maxWidth: '420px', height: '92vh', background: '#FDF5E6',
        borderRadius: '35px', border: '8px solid #3E2719', position: 'relative', display: 'flex', flexDirection: 'column'
      }}>
        
        {/* 顶部 */}
        <div style={{ padding: '20px', display: 'flex', alignItems: 'center', borderBottom: '2px solid #3E2719', background: '#C0392B', borderRadius: '27px 27px 0 0' }}>
          <button onClick={() => navigate('/profile')} style={{ background: 'white', color: '#C0392B', border: 'none', borderRadius: '50%', width: '30px', height: '30px', fontWeight: 'bold' }}>←</button>
          <div style={{ flex: 1, textAlign: 'center', fontSize: '20px', fontWeight: 'bold', color: 'white' }}>{t('tasks.title')}</div>
        </div>

        {/* 统计栏 */}
        <div style={{ padding: '15px', background: '#E0C9A6', display: 'flex', justifyContent: 'space-around', fontSize: '13px', color: '#5D2E0A', fontWeight: 'bold' }}>
          <span>{t('tasks.stats.totalWorks')} {userStats.workCount}</span>
          <span>{t('tasks.stats.currentRole')} {t('tasks.stats.roleArtisan')}</span>
        </div>

        {/* 任务列表 */}
        <div style={{ flex: 1, padding: '15px', overflowY: 'auto' }}>
          {tasks.map(task => (
            <div key={task.id} style={{ 
              background: 'white', borderRadius: '15px', padding: '15px', marginBottom: '15px',
              border: '2px solid #8B4513', boxShadow: '0 4px 0 #D2B48C',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 'bold', color: '#C0392B', fontSize: '16px' }}>{task.title}</div>
                <div style={{ fontSize: '12px', color: '#8B4513' }}>{task.desc}</div>
                <div style={{ fontSize: '11px', color: '#999', marginTop: '5px' }}>
                  {t('tasks.progress')} {task.progress} / {task.goal}
                </div>
              </div>

              <div style={{ textAlign: 'center', marginLeft: '10px' }}>
                <div style={{ fontSize: '20px', marginBottom: '5px' }}>{task.rewardVal}</div>
                {task.isClaimed ? (
                  <button disabled style={{ background: '#CCC', color: '#999', border: 'none', padding: '5px 12px', borderRadius: '10px', fontSize: '12px' }}>{t('tasks.claimed')}</button>
                ) : task.isCompleted ? (
                  <motion.button 
                    whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                    onClick={() => claimReward(task)}
                    style={{ background: '#C0392B', color: 'white', border: 'none', padding: '5px 12px', borderRadius: '10px', fontSize: '12px', cursor: 'pointer', fontWeight: 'bold' }}
                  >
                    {t('tasks.claimReward')}
                  </motion.button>
                ) : (
                  task.id === 't2' ? (
                    <button onClick={handleSignIn} style={{ background: '#F1C40F', color: '#8B4513', border: 'none', padding: '5px 12px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold' }}>{t('tasks.goSignIn')}</button>
                  ) : (
                    <button onClick={() => navigate('/craft')} style={{ background: '#8B4513', color: 'white', border: 'none', padding: '5px 12px', borderRadius: '10px', fontSize: '12px' }}>{t('tasks.goComplete')}</button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>

        {/* 底部小提示 */}
        <div style={{ padding: '15px', textAlign: 'center', color: '#8B4513', fontSize: '11px', opacity: 0.7 }}>
          {t('tasks.tip')}
        </div>
      </div>
    </div>
  );
}