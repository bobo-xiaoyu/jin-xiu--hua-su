import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const ASSETS = {
  bgWood: '/assets/background_wood.jpg',
  iconActivity: '🧧',
  iconBuy: '📝',
  iconQuiz: '🎁',
  iconRedeem: '🗺️',
};

export default function ShopPage() {
  const navigate = useNavigate();
  const currentId = localStorage.getItem('CURRENT_USER_ID') || '游客';

  // --- 状态管理 ---
  const [gold, setGold] = useState(0);
  const [activeOverlay, setActiveOverlay] = useState<'NONE' | 'QUIZ' | 'REDEEM' | 'BUY_CONFIRM' | 'EVENT'>('NONE');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [redeemCode, setRedeemCode] = useState('');
  const [quizCount, setQuizCount] = useState(0); 
  const [currentQuiz, setCurrentQuiz] = useState<any>(null);

  useEffect(() => {
    // 初始化金币
    const savedGold = parseInt(localStorage.getItem(`USER_GOLD_${currentId}`) || '500');
    setGold(savedGold);

    // 初始化每日答题状态 (修正为2026动态判定)
    const today = new Date().toLocaleDateString();
    const quizStatus = JSON.parse(localStorage.getItem(`QUIZ_STATUS_${currentId}`) || '{"date":"","count":0,"resolved":[]}');
    
    if (quizStatus.date !== today) {
      localStorage.setItem(`QUIZ_STATUS_${currentId}`, JSON.stringify({ date: today, count: 0, resolved: quizStatus.resolved || [] }));
      setQuizCount(0);
    } else {
      setQuizCount(quizStatus.count);
    }
  }, [currentId]);

  // --- 【新增：核心账单同步函数】 ---
  const recordTransaction = (type: 'IN' | 'OUT', amount: number, reason: string) => {
    // 1. 更新金币
    const newGold = type === 'IN' ? gold + amount : gold - amount;
    setGold(newGold);
    localStorage.setItem(`USER_GOLD_${currentId}`, newGold.toString());

    // 2. 记录流水
    const historyKey = `GOLD_HISTORY_${currentId}`;
    const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
    
    // 动态生成 2026 时间格式
    const now = new Date();
    const timeString = `${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}`;

    const newRecord = {
      id: Date.now(),
      type,
      reason,
      amount,
      time: timeString
    };

    localStorage.setItem(historyKey, JSON.stringify([newRecord, ...history]));
  };

  // --- 逻辑处理 ---
  const pickNewQuiz = () => {
    const QUIZ_BANK = [
      { id: 1, q: "“胶东花饽饽”主要靠什么工具捏塑造型？", options: ["剪刀和梳子", "模床和车床"], correct: 0 },
      { id: 2, q: "在民俗中，龙凤饽饽通常用于什么场合？", options: ["满月酒", "婚礼大典"], correct: 1 },
      { id: 3, q: "花饽饽表面的亮光通常是刷了什么？", options: ["蛋清或糖水", "清漆"], correct: 0 },
      { id: 4, q: "线下“锦绣工坊”第一家体验店在哪个城市？", options: ["威海", "广州"], correct: 0 }
    ];
    const quizStatus = JSON.parse(localStorage.getItem(`QUIZ_STATUS_${currentId}`) || '{}');
    const unresolved = QUIZ_BANK.filter(q => !(quizStatus.resolved || []).includes(q.id));
    return unresolved.length === 0 ? null : unresolved[Math.floor(Math.random() * unresolved.length)];
  };

  const handleQuizAnswer = (index: number) => {
    const quizStatus = JSON.parse(localStorage.getItem(`QUIZ_STATUS_${currentId}`) || '{}');
    if (index === currentQuiz.correct) {
      // 【修改】：使用账单记录函数增加金币
      recordTransaction('IN', 50, '每日研修奖励');
      quizStatus.resolved = [...(quizStatus.resolved || []), currentQuiz.id];
      alert("锦囊妙计！回答正确，金币 +50");
    } else {
      alert("差之毫厘！再去线下工坊请教师傅吧。");
    }
    quizStatus.count += 1;
    localStorage.setItem(`QUIZ_STATUS_${currentId}`, JSON.stringify(quizStatus));
    setQuizCount(quizStatus.count);
    setActiveOverlay('NONE');
  };

  const handleRedeem = () => {
    const code = redeemCode.toUpperCase().trim();
    if (!code) return;

    const usedCodesKey = `USED_REDEEM_CODES_${currentId}`;
    const usedCodes = JSON.parse(localStorage.getItem(usedCodesKey) || '[]');

    if (usedCodes.includes(code)) {
      alert("🏮 此秘令已在工坊兑换过，无法重复领取哦！");
      setRedeemCode('');
      return;
    }

    let success = false;
    if (code === 'WEIHAI_WORKSHOP') {
      // 【修改】：使用账单记录函数增加金币
      recordTransaction('IN', 500, '威海工坊认证奖励');
      alert("✨ 线下威海工坊认证成功！获得 500 金币传承基金！");
      success = true;
    } else if (code === 'SECRET_RECIPE') {
      alert("📖 成功解锁线下绝学：如意纹捏塑法！已存入行囊。");
      success = true;
    } else {
      alert("秘令无效，请前往线下门店获取。");
    }

    if (success) {
      usedCodes.push(code);
      localStorage.setItem(usedCodesKey, JSON.stringify(usedCodes));
    }

    setRedeemCode('');
    setActiveOverlay('NONE');
  };

  const handleFinalPurchase = () => {
    if (gold < selectedItem.price) return alert("金币不足！");
    
    // 【修改】：使用账单记录函数扣除金币，并记账
    recordTransaction('OUT', selectedItem.price, `购买装饰：${selectedItem.name}`);

    const assetsKey = `ASSETS_${currentId}`;
    const assets = JSON.parse(localStorage.getItem(assetsKey) || '{"items":[], "coupons":[]}');
    
    assets.items.push({ 
      id: Date.now(), 
      name: selectedItem.name, 
      icon: selectedItem.img, 
      desc: selectedItem.isDirect ? '工坊直供' : '普通材料' 
    });
    
    localStorage.setItem(assetsKey, JSON.stringify(assets));
    alert(`${selectedItem.name} 购买成功！${selectedItem.isDirect ? '已生成线下订单存根。' : ''}`);
    setActiveOverlay('NONE');
  };

  // --- 以下渲染逻辑完全保留原样 ---
  const SHOP_NAV = [
    { id: 'activity', label: '工坊活动', icon: ASSETS.iconActivity, action: () => setActiveOverlay('EVENT') },
    { id: 'buy', label: '支付购买', icon: ASSETS.iconBuy, action: () => alert("请在下方货架选购") },
    { id: 'quiz', label: '答题奖励', icon: ASSETS.iconQuiz, action: () => {
      if (quizCount >= 3) return alert("今日精气神已耗尽，请明日再来。");
      const q = pickNewQuiz();
      if (!q) return alert("题库已被你答完啦！");
      setCurrentQuiz(q);
      setActiveOverlay('QUIZ');
    }},
    { id: 'redeem', label: '工坊秘令', icon: ASSETS.iconRedeem, action: () => setActiveOverlay('REDEEM') },
  ];

  return (
    <div style={{ width: '100vw', height: '100vh', backgroundImage: `url(${ASSETS.bgWood})`, backgroundSize: 'cover', backgroundPosition: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', fontFamily: 'serif' }}>
      <div style={{ width: '100%', maxWidth: '420px', height: '90vh', backgroundColor: '#FDF5E6', borderRadius: '30px', border: '8px solid #3E2719', position: 'relative', display: 'flex', flexDirection: 'column', padding: '20px', overflow: 'hidden' }}>
        
        <div style={{ position: 'relative', textAlign: 'center', marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ background: '#8B4513', color: '#F1C40F', padding: '4px 12px', borderRadius: '15px', fontSize: '14px', fontWeight: 'bold' }}>💰 {gold}</div>
          <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#5D2E0A' }}>锦绣商城</span>
          <button onClick={() => navigate('/home')} style={{ background: '#C0392B', color: 'white', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer' }}>×</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '20px' }}>
          {SHOP_NAV.map((nav) => (
            <motion.div key={nav.id} whileTap={{ scale: 0.9 }} onClick={() => nav.action && nav.action()} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
              <div style={{ width: '65px', height: '65px', background: 'linear-gradient(to bottom, #FFE4B5, #F5DEB3)', borderRadius: '15px', border: '3px solid #8B4513', boxShadow: '0 4px 0 #5D2E0A', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '30px' }}>
                {nav.icon}
              </div>
              <span style={{ fontSize: '11px', color: '#5D2E0A', fontWeight: 'bold', marginTop: '8px', textAlign: 'center' }}>{nav.label}</span>
            </motion.div>
          ))}
        </div>

        <div style={{ flex: 1, overflowY: 'auto', paddingBottom: '10px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {[
              { id: 1, name: '上等精面粉', price: 50, img: '🌾', tag: '基础', isDirect: false },
              { id: 2, name: '寿桃木模', price: 120, img: '🍑', tag: '工坊直供', isDirect: true },
              { id: 3, name: '蝶恋花模', price: 150, img: '🦋', tag: '工坊直供', isDirect: true },
              { id: 4, name: '甜菜红色素', price: 30, img: '🧪', tag: '天然', isDirect: false },
              { id: 5, name: '如意挂件', price: 80, img: '📿', tag: '装饰', isDirect: false },
              { id: 6, name: '金箔装饰', price: 200, img: '✨', tag: '工坊直供', isDirect: true },
            ].map(item => (
              <motion.div key={item.id} whileHover={{ scale: 1.03 }} style={{ 
                background: 'white', borderRadius: '15px', 
                border: item.isDirect ? '2px solid #D4AF37' : '2px solid #8B4513', 
                padding: '12px', position: 'relative', textAlign: 'center', 
                boxShadow: item.isDirect ? '0 4px 0 #B8860B' : '0 4px 0 #D2B48C' 
              }}>
                <div style={{ position: 'absolute', top: '-5px', left: '-5px', background: item.isDirect ? '#C0392B' : '#7F8C8D', color: 'white', fontSize: '10px', padding: '2px 6px', borderRadius: '5px', zIndex: 1, fontWeight: 'bold' }}>{item.tag}</div>
                <div style={{ fontSize: '35px', margin: '5px 0' }}>{item.img}</div>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: item.isDirect ? '#B8860B' : '#5D2E0A' }}>{item.name}</div>
                <div style={{ color: '#C0392B', fontWeight: 'bold', fontSize: '13px', marginTop: '5px' }}>💰 {item.price}</div>
                <button onClick={() => { setSelectedItem(item); setActiveOverlay('BUY_CONFIRM'); }} style={{ marginTop: '8px', width: '100%', background: item.isDirect ? '#B8860B' : '#8B4513', color: 'white', border: 'none', borderRadius: '8px', padding: '4px 0', fontSize: '11px', cursor: 'pointer' }}>购买</button>
              </motion.div>
            ))}
          </div>
        </div>

        {/* 弹窗逻辑保持原样 */}
        <AnimatePresence>
          {activeOverlay !== 'NONE' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
              
              {activeOverlay === 'QUIZ' && currentQuiz && (
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} style={{ width: '90%', background: '#FDF5E6', borderRadius: '20px', padding: '25px', border: '4px solid #8B4513', textAlign: 'center' }}>
                  <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#C0392B', marginBottom: '10px' }}>每日研修 (次数:{quizCount}/3)</div>
                  <p style={{ color: '#5D2E0A', fontWeight: 'bold', marginBottom: '20px' }}>{currentQuiz.q}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {currentQuiz.options.map((opt: string, i: number) => (
                      <button key={i} onClick={() => handleQuizAnswer(i)} style={{ padding: '12px', background: '#FFF8E1', border: '2px solid #8B4513', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}>{opt}</button>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeOverlay === 'REDEEM' && (
                <motion.div initial={{ y: 50 }} animate={{ y: 0 }} style={{ width: '90%', background: '#FDF5E6', borderRadius: '20px', padding: '25px', border: '4px solid #8B4513', textAlign: 'center' }}>
                  <h3 style={{ color: '#8B4513' }}>🗺️ 输入线下秘令</h3>
                  <input type="text" value={redeemCode} onChange={e => setRedeemCode(e.target.value)} placeholder="试一下 WEIHAI_WORKSHOP" style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '2px solid #8B4513', marginBottom: '15px', textAlign: 'center' }} />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={handleRedeem} style={{ flex: 1, padding: '12px', background: '#C0392B', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold' }}>验证</button>
                    <button onClick={() => setActiveOverlay('NONE')} style={{ flex: 1, padding: '12px', background: '#999', color: 'white', border: 'none', borderRadius: '10px' }}>取消</button>
                  </div>
                </motion.div>
              )}

              {activeOverlay === 'BUY_CONFIRM' && selectedItem && (
                <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} style={{ width: '90%', background: '#FFF', borderRadius: '20px', padding: '25px', border: '4px solid #C0392B', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: '#999' }}>—— {selectedItem.isDirect ? '工坊订单凭证' : '普通物品支付'} ——</div>
                  <div style={{ fontSize: '50px', margin: '15px 0' }}>{selectedItem.img}</div>
                  <div style={{ fontWeight: 'bold' }}>{selectedItem.name}</div>
                  <div style={{ fontSize: '24px', color: '#C0392B', fontWeight: 'bold', margin: '10px 0' }}>💰 {selectedItem.price}</div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={handleFinalPurchase} style={{ flex: 1, padding: '12px', background: '#C0392B', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold' }}>确认支付</button>
                    <button onClick={() => setActiveOverlay('NONE')} style={{ flex: 1, padding: '12px', background: '#eee', color: '#333', border: 'none', borderRadius: '10px' }}>取消</button>
                  </div>
                </motion.div>
              )}

              {activeOverlay === 'EVENT' && (
                <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} style={{ position: 'absolute', inset: 0, background: '#FDF5E6', padding: '30px', display: 'flex', flexDirection: 'column' }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
                      <span style={{ fontSize: '22px', fontWeight: 'bold', color: '#C0392B' }}>🏮 工坊限时活动</span>
                      <button onClick={() => setActiveOverlay('NONE')} style={{ background: '#8B4513', color: 'white', border: 'none', borderRadius: '50%', width: '30px', height: '30px' }}>×</button>
                   </div>
                   <div style={{ background: 'linear-gradient(135deg, #C0392B 0%, #E74C3C 100%)', padding: '25px', borderRadius: '20px', color: 'white', textAlign: 'center' }}>
                      <h2 style={{ margin: '0 0 10px 0' }}>匠心锦簇包</h2>
                      <div style={{ fontSize: '28px', fontWeight: 'bold', margin: '15px 0' }}>💰 199</div>
                      <button onClick={() => alert("请前往线下门店抢购！")} style={{ background: '#F1C40F', color: '#C0392B', border: 'none', padding: '12px 30px', borderRadius: '25px', fontWeight: 'bold' }}>立即抢购</button>
                   </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}