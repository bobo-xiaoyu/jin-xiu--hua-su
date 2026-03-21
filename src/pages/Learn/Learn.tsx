import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// --- 知识与题目数据合体 ---
const CULTURE_DATA = [
  {
    id: 0,
    tab: "起源",
    title: "民俗起源",
    content: "胶东花饽饽源于山东烟台、威海，已有三百多年历史。它不仅是主食，更是非遗艺术品，象征生活红红火火。",
    img: "/assets/bobowu.png",
    question: "花饽饽起源于山东哪些地区？",
    options: ["烟台、威海", "济南、泰安", "青岛、潍坊"],
    correct: 0
  },
  {
    id: 1,
    tab: "工艺",
    title: "非遗工艺",
    content: "需经过发酵、揉捏、造型、蒸制等工序。手工艺人利用剪刀、梳子等工具，将面团化为栩栩如生的形象。",
    img: "/assets/xiaorenwu.png",
    question: "制作花饽饽时，增加面团韧性的关键是？",
    options: ["加入大量油", "反复揉搓并撒面粉", "用水冲洗"],
    correct: 1
  },
  {
    id: 2,
    tab: "寓意",
    title: "吉祥寓意",
    content: "造型考究：龙凤呈祥寓意婚嫁美满；寿桃象征长寿；如意代表事事顺心。每一道花纹都承载着祝福。",
    img: "/assets/ruyi.png",
    question: "花饽饽中“寿桃”造型的核心寓意是？",
    options: ["金榜题名", "健康长寿", "招财进宝"],
    correct: 1
  }
];

export default function CulturePage() {
  const navigate = useNavigate();
  const [activeIdx, setActiveIdx] = useState(0);
  const [mode, setMode] = useState<'STUDY' | 'QUIZ'>('STUDY'); // 学习模式或测试模式
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  // 处理答题逻辑
  const handleQuiz = (idx: number) => {
    setSelectedOpt(idx);
    setShowFeedback(true);
    setTimeout(() => {
      setShowFeedback(false);
      setSelectedOpt(null);
      // 答完自动切到下一节，如果到头了就提示完成
      if (activeIdx < CULTURE_DATA.length - 1) {
        setActiveIdx(activeIdx + 1);
        setMode('STUDY');
      } else {
        alert("太棒了！你已经完成了所有非遗知识的学习与挑战！");
        setMode('STUDY');
        setActiveIdx(0);
      }
    }, 1500);
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#2D1B12', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
      
      <div style={{
        width: '100%', maxWidth: '420px', height: '92vh', background: '#FDF5E6',
        borderRadius: '35px', border: '8px solid #3E2719', position: 'relative', display: 'flex', flexDirection: 'column'
      }}>
        
        {/* === 【唯一修正处】：确保跳转路径与 App.tsx 中 Home 的 path 一致 === */}
        <button 
          onClick={() => navigate('/home', { replace: true })} 
          style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 100, background: '#8B4513', color: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}
        >
          ←
        </button>

        {/* 标题 */}
        <div style={{ textAlign: 'center', marginTop: '15px' }}>
          <div style={{ background: '#C0392B', color: '#F1C40F', display: 'inline-block', padding: '5px 30px', borderRadius: '5px 5px 15px 15px', border: '2px solid #F1C40F', fontWeight: 'bold' }}>
            非遗研习社
          </div>
        </div>

        {/* 模式切换 (学习/测试) */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '15px' }}>
            {['STUDY', 'QUIZ'].map(m => (
                <button key={m} onClick={() => { setMode(m as any); setSelectedOpt(null); }} style={{
                    padding: '4px 15px', borderRadius: '10px', border: '2px solid #8B4513',
                    background: mode === m ? '#8B4513' : 'transparent',
                    color: mode === m ? '#FDF5E6' : '#8B4513',
                    fontSize: '12px', fontWeight: 'bold', cursor: 'pointer'
                }}>
                    {m === 'STUDY' ? '📖 典籍阅读' : '⚔️ 知识挑战'}
                </button>
            ))}
        </div>

        {/* 核心内容区 */}
        <div style={{ flex: 1, display: 'flex', padding: '15px', alignItems: 'flex-start' }}>
          
          {/* 左侧胶囊导航 */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {CULTURE_DATA.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => { setActiveIdx(idx); setMode('STUDY'); }}
                style={{
                  width: '80px', height: '40px', margin: '5px 0', borderRadius: '12px',
                  border: '2px solid #8B4513', fontWeight: 'bold', fontSize: '13px',
                  background: activeIdx === idx ? 'linear-gradient(to bottom, #F5A623, #D35400)' : '#FFF8E1',
                  color: activeIdx === idx ? '#FFF' : '#5D2E0A', cursor: 'pointer', boxShadow: '0 3px 0 #8B5A2B'
                }}
              >
                {item.tab}
              </button>
            ))}
          </div>

          {/* 右侧主面板 */}
          <div style={{ 
            flex: 1, height: '80%', margin: '0 0 0 10px', background: 'white', 
            borderRadius: '20px', border: '2px solid #D6A75E', padding: '15px',
            position: 'relative', boxShadow: 'inset 0 0 10px rgba(0,0,0,0.05)', overflow: 'hidden'
          }}>
            <AnimatePresence mode="wait">
              {mode === 'STUDY' ? (
                <motion.div key="study" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} style={{ height: '100%' }}>
                  <h3 style={{ color: '#C0392B', marginBottom: '10px' }}>{CULTURE_DATA[activeIdx].title}</h3>
                  <div style={{ width: '100%', height: '100px', display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
                    <img src={CULTURE_DATA[activeIdx].img} style={{ height: '100%', objectFit: 'contain' }} alt="pic" />
                  </div>
                  <p style={{ color: '#5D2E0A', fontSize: '14px', lineHeight: '1.6', textAlign: 'justify' }}>{CULTURE_DATA[activeIdx].content}</p>
                  <button onClick={() => setMode('QUIZ')} style={{ marginTop: '15px', width: '100%', padding: '8px', background: '#C0392B', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}>
                    去挑战该章节 →
                  </button>
                </motion.div>
              ) : (
                <motion.div key="quiz" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }}>
                  <h4 style={{ color: '#8B4513', marginBottom: '15px' }}>{CULTURE_DATA[activeIdx].question}</h4>
                  {CULTURE_DATA[activeIdx].options.map((opt, i) => {
                    let btnStyle: any = { background: '#FFF8E1', border: '1px solid #8B4513' };
                    if (selectedOpt === i) {
                        btnStyle.background = i === CULTURE_DATA[activeIdx].correct ? '#D4EFDF' : '#FADBD8';
                        btnStyle.border = i === CULTURE_DATA[activeIdx].correct ? '2px solid #27AE60' : '2px solid #E74C3C';
                    }
                    return (
                      <button key={i} onClick={() => handleQuiz(i)} style={{ 
                        width: '100%', padding: '10px', margin: '5px 0', borderRadius: '10px', 
                        fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', ...btnStyle 
                      }}>
                        {opt}
                      </button>
                    );
                  })}
                  {showFeedback && <div style={{ textAlign: 'center', marginTop: '10px', color: selectedOpt === CULTURE_DATA[activeIdx].correct ? '#27AE60' : '#E74C3C', fontWeight: 'bold' }}>
                    {selectedOpt === CULTURE_DATA[activeIdx].correct ? "回答正确！✨" : "再想想看哦~"}
                  </div>}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 底部木纹装饰 */}
        <div style={{ height: '100px', background: '#D2B48C', borderTop: '5px solid #8B4513', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ fontSize: '12px', color: '#5D2E0A', opacity: 0.8 }}>—— 胶东非遗传承之路 ——</div>
        </div>

      </div>
    </div>
  );
}