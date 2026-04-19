import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const ASSETS = {
  bgWood: '/assets/background_wood.jpg',
  iconActivity: '🧧',
  iconBuy: '📝',
  iconQuiz: '🎁',
  iconRedeem: '🗺️',
};

export default function ShopPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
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
      {
        id: 1,
        q: t('shop.quiz.question1'),
        options: [t('shop.quiz.question1Option1'), t('shop.quiz.question1Option2')],
        correct: 0
      },
      {
        id: 2,
        q: t('shop.quiz.question2'),
        options: [t('shop.quiz.question2Option1'), t('shop.quiz.question2Option2')],
        correct: 1
      },
      {
        id: 3,
        q: t('shop.quiz.question3'),
        options: [t('shop.quiz.question3Option1'), t('shop.quiz.question3Option2')],
        correct: 0
      },
      {
        id: 4,
        q: t('shop.quiz.question4'),
        options: [t('shop.quiz.question4Option1'), t('shop.quiz.question4Option2')],
        correct: 0
      }
    ];
    const quizStatus = JSON.parse(localStorage.getItem(`QUIZ_STATUS_${currentId}`) || '{}');
    const unresolved = QUIZ_BANK.filter(q => !(quizStatus.resolved || []).includes(q.id));
    return unresolved.length === 0 ? null : unresolved[Math.floor(Math.random() * unresolved.length)];
  };

  const handleQuizAnswer = (index: number) => {
    const quizStatus = JSON.parse(localStorage.getItem(`QUIZ_STATUS_${currentId}`) || '{}');
    if (index === currentQuiz.correct) {
      // 【修改】：使用账单记录函数增加金币
      recordTransaction('IN', 50, t('shop.dailyQuizReward'));
      quizStatus.resolved = [...(quizStatus.resolved || []), currentQuiz.id];
      alert(t('shop.quizCorrect'));
    } else {
      alert(t('shop.quizIncorrect'));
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
      alert(t('shop.redeemUsed'));
      setRedeemCode('');
      return;
    }

    let success = false;
    if (code === 'WEIHAI_WORKSHOP') {
      // 【修改】：使用账单记录函数增加金币
      recordTransaction('IN', 500, t('shop.workshopCertificationReward'));
      alert(t('shop.workshopCertificationSuccess'));
      success = true;
    } else if (code === 'SECRET_RECIPE') {
      alert(t('shop.secretRecipeUnlocked'));
      success = true;
    } else {
      alert(t('shop.redeemInvalid'));
    }

    if (success) {
      usedCodes.push(code);
      localStorage.setItem(usedCodesKey, JSON.stringify(usedCodes));
    }

    setRedeemCode('');
    setActiveOverlay('NONE');
  };

  const handleFinalPurchase = () => {
    if (gold < selectedItem.price) return alert(t('common.insufficientCoins'));

    const itemName = selectedItem.nameKey ? t(selectedItem.nameKey) : '';
    // 【修改】：使用账单记录函数扣除金币，并记账
    recordTransaction('OUT', selectedItem.price, t('shop.purchaseDecoration', { item: itemName }));

    const assetsKey = `ASSETS_${currentId}`;
    const assets = JSON.parse(localStorage.getItem(assetsKey) || '{"items":[], "coupons":[]}');

    assets.items.push({
      id: Date.now(),
      name: itemName,
      icon: selectedItem.img,
      desc: selectedItem.isDirect ? t('shop.workshopDirectSupply') : t('shop.ordinaryMaterial')
    });

    localStorage.setItem(assetsKey, JSON.stringify(assets));
    alert(`${itemName} ${t('common.purchaseSuccess')}${selectedItem.isDirect ? t('common.workshopOrderGenerated') : ''}`);
    setActiveOverlay('NONE');
  };

  // --- 以下渲染逻辑完全保留原样 ---
  const SHOP_NAV = [
    { id: 'activity', label: t('shop.activity'), icon: ASSETS.iconActivity, action: () => setActiveOverlay('EVENT') },
    { id: 'buy', label: t('shop.purchase'), icon: ASSETS.iconBuy, action: () => alert(t('shop.pleaseSelectBelow')) },
    { id: 'quiz', label: t('shop.quiz'), icon: ASSETS.iconQuiz, action: () => {
      if (quizCount >= 3) return alert(t('shop.dailyQuizLimitReached'));
      const q = pickNewQuiz();
      if (!q) return alert(t('shop.quizBankEmpty'));
      setCurrentQuiz(q);
      setActiveOverlay('QUIZ');
    }},
    { id: 'redeem', label: t('shop.redeem'), icon: ASSETS.iconRedeem, action: () => setActiveOverlay('REDEEM') },
  ];

  return (
    <div style={{ width: '100vw', height: '100vh', backgroundImage: `url(${ASSETS.bgWood})`, backgroundSize: 'cover', backgroundPosition: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', fontFamily: 'serif' }}>
      <div style={{ width: '100%', maxWidth: '420px', height: '90vh', backgroundColor: '#FDF5E6', borderRadius: '30px', border: '8px solid #3E2719', position: 'relative', display: 'flex', flexDirection: 'column', padding: '20px', overflow: 'hidden' }}>
        
        <div style={{ position: 'relative', textAlign: 'center', marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ background: '#8B4513', color: '#F1C40F', padding: '4px 12px', borderRadius: '15px', fontSize: '14px', fontWeight: 'bold', flexShrink: 0 }}>💰 {gold}</div>
          <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#5D2E0A', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden', maxWidth: '200px' }}>{t('shop.title')}</span>
          <button onClick={() => navigate('/home')} style={{ background: '#C0392B', color: 'white', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', flexShrink: 0 }}>×</button>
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
              { id: 1, nameKey: 'shop.flour', price: 50, img: '🌾', tagKey: 'shop.basic', isDirect: false },
              { id: 2, nameKey: 'shop.peonyMold', price: 120, img: '🌸', tagKey: 'shop.direct', isDirect: true },
              { id: 3, nameKey: 'shop.lotusMold', price: 150, img: '🪷', tagKey: 'shop.direct', isDirect: true },
              { id: 4, nameKey: 'shop.juice', price: 30, img: '🧃', tagKey: 'shop.natural', isDirect: false },
              { id: 5, nameKey: 'shop.honey', price: 80, img: '🍯', tagKey: 'shop.special', isDirect: false },
              { id: 6, nameKey: 'shop.lard', price: 200, img: '🎁', tagKey: 'shop.direct', isDirect: true },
            ].map(item => (
              <motion.div key={item.id} whileHover={{ scale: 1.03 }} style={{ 
                background: 'white', borderRadius: '15px', 
                border: item.isDirect ? '2px solid #D4AF37' : '2px solid #8B4513', 
                padding: '12px', position: 'relative', textAlign: 'center', 
                boxShadow: item.isDirect ? '0 4px 0 #B8860B' : '0 4px 0 #D2B48C' 
              }}>
                <div style={{ position: 'absolute', top: '-5px', left: '-5px', background: item.isDirect ? '#C0392B' : '#7F8C8D', color: 'white', fontSize: '10px', padding: '2px 6px', borderRadius: '5px', zIndex: 1, fontWeight: 'bold' }}>{t(item.tagKey)}</div>
                <div style={{ fontSize: '35px', margin: '5px 0' }}>{item.img}</div>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: item.isDirect ? '#B8860B' : '#5D2E0A', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden', padding: '0 4px' }}>{t(item.nameKey)}</div>
                <div style={{ color: '#C0392B', fontWeight: 'bold', fontSize: '13px', marginTop: '5px' }}>💰 {item.price}</div>
                <button onClick={() => { setSelectedItem(item); setActiveOverlay('BUY_CONFIRM'); }} style={{ marginTop: '8px', width: '100%', background: item.isDirect ? '#B8860B' : '#8B4513', color: 'white', border: 'none', borderRadius: '8px', padding: '4px 0', fontSize: '11px', cursor: 'pointer' }}>{t('common.buy')}</button>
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
                  <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#C0392B', marginBottom: '10px' }}>{t('shop.dailyQuizWithCount', { count: quizCount })}</div>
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
                  <h3 style={{ color: '#8B4513' }}>🗺️ {t('shop.redeemCode')}</h3>
                  <input type="text" value={redeemCode} onChange={e => setRedeemCode(e.target.value)} placeholder={t('shop.redeemPlaceholder')} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '2px solid #8B4513', marginBottom: '15px', textAlign: 'center' }} />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={handleRedeem} style={{ flex: 1, padding: '12px', background: '#C0392B', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold' }}>{t('common.verify')}</button>
                    <button onClick={() => setActiveOverlay('NONE')} style={{ flex: 1, padding: '12px', background: '#999', color: 'white', border: 'none', borderRadius: '10px' }}>{t('common.cancel')}</button>
                  </div>
                </motion.div>
              )}

              {activeOverlay === 'BUY_CONFIRM' && selectedItem && (
                <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} style={{ width: '90%', background: '#FFF', borderRadius: '20px', padding: '25px', border: '4px solid #C0392B', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: '#999' }}>—— {selectedItem.isDirect ? t('shop.workshopOrder') : t('shop.ordinaryItem')} ——</div>
                  <div style={{ fontSize: '50px', margin: '15px 0' }}>{selectedItem.img}</div>
                  <div style={{ fontWeight: 'bold' }}>{selectedItem.nameKey ? t(selectedItem.nameKey) : ''}</div>
                  <div style={{ fontSize: '24px', color: '#C0392B', fontWeight: 'bold', margin: '10px 0' }}>💰 {selectedItem.price}</div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={handleFinalPurchase} style={{ flex: 1, padding: '12px', background: '#C0392B', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold' }}>{t('common.confirmPurchase')}</button>
                    <button onClick={() => setActiveOverlay('NONE')} style={{ flex: 1, padding: '12px', background: '#eee', color: '#333', border: 'none', borderRadius: '10px' }}>{t('common.cancel')}</button>
                  </div>
                </motion.div>
              )}

              {activeOverlay === 'EVENT' && (
                <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} style={{ position: 'absolute', inset: 0, background: '#FDF5E6', padding: '30px', display: 'flex', flexDirection: 'column' }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
                      <span style={{ fontSize: '22px', fontWeight: 'bold', color: '#C0392B' }}>🏮 {t('shop.workshopEvent')}</span>
                      <button onClick={() => setActiveOverlay('NONE')} style={{ background: '#8B4513', color: 'white', border: 'none', borderRadius: '50%', width: '30px', height: '30px' }}>×</button>
                   </div>
                   <div style={{ background: 'linear-gradient(135deg, #C0392B 0%, #E74C3C 100%)', padding: '25px', borderRadius: '20px', color: 'white', textAlign: 'center' }}>
                      <h2 style={{ margin: '0 0 10px 0' }}>{t('shop.giftBox')}</h2>
                      <div style={{ fontSize: '28px', fontWeight: 'bold', margin: '15px 0' }}>💰 199</div>
                      <button onClick={() => alert(t('shop.pleaseGoToWorkshop'))} style={{ background: '#F1C40F', color: '#C0392B', border: 'none', padding: '12px 30px', borderRadius: '25px', fontWeight: 'bold' }}>{t('shop.buyNow')}</button>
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