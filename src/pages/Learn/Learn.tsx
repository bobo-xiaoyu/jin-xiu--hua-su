import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// ─── 关卡数据 ───────────────────────────────────────────────
const CHAPTERS: Chapter[] = [
  {
    name: 'learn.chapters.chapter1.name',
    levels: [
      {
        name: 'learn.chapters.chapter1.levels.level1.name',
        type: 'mcq',
        reward: 20,
        tag: 'learn.chapters.chapter1.levels.level1.tag',
        questions: [
          {
            q: 'learn.chapters.chapter1.levels.level1.questions.question1.q',
            opts: 'learn.chapters.chapter1.levels.level1.questions.question1.opts',
            ans: 0,
          },
          {
            q: 'learn.chapters.chapter1.levels.level1.questions.question2.q',
            opts: 'learn.chapters.chapter1.levels.level1.questions.question2.opts',
            ans: 1,
          },
          {
            q: 'learn.chapters.chapter1.levels.level1.questions.question3.q',
            opts: 'learn.chapters.chapter1.levels.level1.questions.question3.opts',
            ans: 2,
          },
        ],
      },
      {
        name: 'learn.chapters.chapter1.levels.level2.name',
        type: 'match',
        reward: 25,
        tag: 'learn.chapters.chapter1.levels.level2.tag',
        pairs: [
          { left: 'learn.chapters.chapter1.levels.level2.pairs.pair1.left',
            right: 'learn.chapters.chapter1.levels.level2.pairs.pair1.right' },
          { left: 'learn.chapters.chapter1.levels.level2.pairs.pair2.left',
            right: 'learn.chapters.chapter1.levels.level2.pairs.pair2.right' },
          { left: 'learn.chapters.chapter1.levels.level2.pairs.pair3.left',
            right: 'learn.chapters.chapter1.levels.level2.pairs.pair3.right' },
        ],
      },
      {
        name: 'learn.chapters.chapter1.levels.level3.name',
        type: 'fill',
        reward: 30,
        tag: 'learn.chapters.chapter1.levels.level3.tag',
        questions: [
          { q: 'learn.chapters.chapter1.levels.level3.questions.question1.q',
            ans: 'learn.chapters.chapter1.levels.level3.questions.question1.ans',
            hint: 'learn.chapters.chapter1.levels.level3.questions.question1.hint' },
          { q: 'learn.chapters.chapter1.levels.level3.questions.question2.q',
            ans: 'learn.chapters.chapter1.levels.level3.questions.question2.ans',
            hint: 'learn.chapters.chapter1.levels.level3.questions.question2.hint' },
          { q: 'learn.chapters.chapter1.levels.level3.questions.question3.q',
            ans: 'learn.chapters.chapter1.levels.level3.questions.question3.ans',
            hint: 'learn.chapters.chapter1.levels.level3.questions.question3.hint' },
        ],
      },
    ],
  },
  {
    name: 'learn.chapters.chapter2.name',
    levels: [
      {
        name: 'learn.chapters.chapter2.levels.level1.name',
        type: 'sort',
        reward: 25,
        tag: 'learn.chapters.chapter2.levels.level1.tag',
        items: 'learn.chapters.chapter2.levels.level1.items',
      },
      {
        name: 'learn.chapters.chapter2.levels.level2.name',
        type: 'mcq',
        reward: 20,
        tag: 'learn.chapters.chapter2.levels.level2.tag',
        questions: [
          {
            q: 'learn.chapters.chapter2.levels.level2.questions.question1.q',
            opts: 'learn.chapters.chapter2.levels.level2.questions.question1.opts',
            ans: 1,
          },
          {
            q: 'learn.chapters.chapter2.levels.level2.questions.question2.q',
            opts: 'learn.chapters.chapter2.levels.level2.questions.question2.opts',
            ans: 1,
          },
          {
            q: 'learn.chapters.chapter2.levels.level2.questions.question3.q',
            opts: 'learn.chapters.chapter2.levels.level2.questions.question3.opts',
            ans: 1,
          },
        ],
      },
      {
        name: 'learn.chapters.chapter2.levels.level3.name',
        type: 'match',
        reward: 25,
        tag: 'learn.chapters.chapter2.levels.level3.tag',
        pairs: [
          { left: 'learn.chapters.chapter2.levels.level3.pairs.pair1.left',
            right: 'learn.chapters.chapter2.levels.level3.pairs.pair1.right' },
          { left: 'learn.chapters.chapter2.levels.level3.pairs.pair2.left',
            right: 'learn.chapters.chapter2.levels.level3.pairs.pair2.right' },
          { left: 'learn.chapters.chapter2.levels.level3.pairs.pair3.left',
            right: 'learn.chapters.chapter2.levels.level3.pairs.pair3.right' },
        ],
      },
      {
        name: 'learn.chapters.chapter2.levels.level4.name',
        type: 'fill',
        reward: 30,
        tag: 'learn.chapters.chapter2.levels.level4.tag',
        questions: [
          { q: 'learn.chapters.chapter2.levels.level4.questions.question1.q',
            ans: 'learn.chapters.chapter2.levels.level4.questions.question1.ans',
            hint: 'learn.chapters.chapter2.levels.level4.questions.question1.hint' },
          { q: 'learn.chapters.chapter2.levels.level4.questions.question2.q',
            ans: 'learn.chapters.chapter2.levels.level4.questions.question2.ans',
            hint: 'learn.chapters.chapter2.levels.level4.questions.question2.hint' },
          { q: 'learn.chapters.chapter2.levels.level4.questions.question3.q',
            ans: 'learn.chapters.chapter2.levels.level4.questions.question3.ans',
            hint: 'learn.chapters.chapter2.levels.level4.questions.question3.hint' },
        ],
      },
    ],
  },
  {
    name: 'learn.chapters.chapter3.name',
    levels: [
      {
        name: 'learn.chapters.chapter3.levels.level1.name',
        type: 'mcq',
        reward: 20,
        tag: 'learn.chapters.chapter3.levels.level1.tag',
        questions: [
          {
            q: 'learn.chapters.chapter3.levels.level1.questions.question1.q',
            opts: 'learn.chapters.chapter3.levels.level1.questions.question1.opts',
            ans: 1,
          },
          {
            q: 'learn.chapters.chapter3.levels.level1.questions.question2.q',
            opts: 'learn.chapters.chapter3.levels.level1.questions.question2.opts',
            ans: 2,
          },
          {
            q: 'learn.chapters.chapter3.levels.level1.questions.question3.q',
            opts: 'learn.chapters.chapter3.levels.level1.questions.question3.opts',
            ans: 0,
          },
        ],
      },
      {
        name: 'learn.chapters.chapter3.levels.level2.name',
        type: 'match',
        reward: 25,
        tag: 'learn.chapters.chapter3.levels.level2.tag',
        pairs: [
          { left: 'learn.chapters.chapter3.levels.level2.pairs.pair1.left',
            right: 'learn.chapters.chapter3.levels.level2.pairs.pair1.right' },
          { left: 'learn.chapters.chapter3.levels.level2.pairs.pair2.left',
            right: 'learn.chapters.chapter3.levels.level2.pairs.pair2.right' },
          { left: 'learn.chapters.chapter3.levels.level2.pairs.pair3.left',
            right: 'learn.chapters.chapter3.levels.level2.pairs.pair3.right' },
        ],
      },
      {
        name: 'learn.chapters.chapter3.levels.level3.name',
        type: 'fill',
        reward: 30,
        tag: 'learn.chapters.chapter3.levels.level3.tag',
        questions: [
          { q: 'learn.chapters.chapter3.levels.level3.questions.question1.q',
            ans: 'learn.chapters.chapter3.levels.level3.questions.question1.ans',
            hint: 'learn.chapters.chapter3.levels.level3.questions.question1.hint' },
          { q: 'learn.chapters.chapter3.levels.level3.questions.question2.q',
            ans: 'learn.chapters.chapter3.levels.level3.questions.question2.ans',
            hint: 'learn.chapters.chapter3.levels.level3.questions.question2.hint' },
          { q: 'learn.chapters.chapter3.levels.level3.questions.question3.q',
            ans: 'learn.chapters.chapter3.levels.level3.questions.question3.ans',
            hint: 'learn.chapters.chapter3.levels.level3.questions.question3.hint' },
        ],
      },
    ],
  },
];

// ─── 类型定义 ────────────────────────────────────────────────
type MCQQuestion = { q: string; opts: string[] | string; ans: number };
type FillQuestion = { q: string; ans: string; hint: string };
type MatchPair = { left: string; right: string; leftKey?: string; rightKey?: string };

type Level =
  | { name: string; type: 'mcq'; reward: number; tag: string; questions: MCQQuestion[] }
  | { name: string; type: 'sort'; reward: number; tag: string; items: string[] | string }
  | { name: string; type: 'match'; reward: number; tag: string; pairs: MatchPair[] }
  | { name: string; type: 'fill'; reward: number; tag: string; questions: FillQuestion[] };

type Chapter = { name: string; levels: Level[] };

// ─── 样式常量 ────────────────────────────────────────────────
const S = {
  red: '#C0392B',
  gold: '#F1C40F',
  brown: '#8B4513',
  darkBrown: '#3E2719',
  bg: '#FDF5E6',
  card: '#FFF8EC',
  border: '#E8C28B',
  text: '#5D2E0A',
  muted: '#A07050',
  green: '#27AE60',
  greenBg: '#D4EFDF',
  redBg: '#FADBD8',
};

const btn = (extra?: React.CSSProperties): React.CSSProperties => ({
  padding: '10px 14px', borderRadius: 12,
  border: `1.5px solid ${S.border}`, background: S.card,
  fontSize: 13, color: S.text, cursor: 'pointer',
  textAlign: 'left', width: '100%', ...extra,
});

// ─── 主组件 ──────────────────────────────────────────────────
export default function LearnPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const currentId = localStorage.getItem('CURRENT_USER_ID') || '游客';
  const [coins, setCoins] = useState(() =>
    parseInt(localStorage.getItem(`USER_GOLD_${currentId}`) || '500')
  );
  const [chapterIdx, setChapterIdx] = useState(0);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [openLevel, setOpenLevel] = useState<{ ch: number; lv: number } | null>(null);

  const isUnlocked = (ch: number, lv: number) =>
    lv === 0 || !!completed[`${ch}_${lv - 1}`];
  const isDone = (ch: number, lv: number) => !!completed[`${ch}_${lv}`];

  const handleComplete = (ch: number, lv: number, reward: number) => {
    setCompleted(prev => ({ ...prev, [`${ch}_${lv}`]: true }));

    // 更新金币余额
    const newCoins = coins + reward;
    setCoins(newCoins);
    localStorage.setItem(`USER_GOLD_${currentId}`, String(newCoins));

    // 写入钱包流水记录
    const historyKey = `GOLD_HISTORY_${currentId}`;
    const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
    const record = {
      id: Date.now(),
      type: 'IN',
      reason: `知识闯关奖励 · ${CHAPTERS[ch].name} · ${CHAPTERS[ch].levels[lv].name}`,
      amount: reward,
      time: new Date().toISOString().split('T')[0],
    };
    localStorage.setItem(historyKey, JSON.stringify([record, ...history]));

    setOpenLevel(null);
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#2D1B12', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
      <div style={{ width: '100%', maxWidth: 420, height: '92vh', background: S.bg, borderRadius: 35, border: `8px solid ${S.darkBrown}`, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>

        {/* 顶栏 */}
        <div style={{ background: S.red, padding: '12px 20px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button onClick={() => navigate('/home', { replace: true })} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', width: 28, height: 28, borderRadius: '50%', fontSize: 14, cursor: 'pointer' }}>←</button>
          <span style={{ color: S.gold, fontSize: 15, fontWeight: 'bold' }}>{t('learn.title')}</span>
          <span style={{ background: S.gold, color: '#7a3a00', fontSize: 12, fontWeight: 'bold', padding: '3px 10px', borderRadius: 20 }}>{t('learn.coins')} {coins}</span>
        </div>

        {/* 章节 Tab */}
        <div style={{ display: 'flex', borderBottom: `2px solid ${S.border}`, background: '#FFF8EC' }}>
          {CHAPTERS.map((ch, i) => (
            <button key={i} onClick={() => setChapterIdx(i)} style={{
              flex: 1, padding: '10px 0', fontSize: 12, fontWeight: 'bold',
              color: chapterIdx === i ? S.red : S.muted,
              border: 'none', borderBottom: `3px solid ${chapterIdx === i ? S.red : 'transparent'}`,
              marginBottom: -2, background: chapterIdx === i ? S.bg : '#FFF8EC', cursor: 'pointer',
            }}>
              {t(ch.name)}
            </button>
          ))}
        </div>

        {/* 关卡列表 */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {CHAPTERS[chapterIdx].levels.map((lv, i) => {
            const unlocked = isUnlocked(chapterIdx, i);
            const done = isDone(chapterIdx, i);
            return (
              <div
                key={i}
                onClick={() => unlocked && setOpenLevel({ ch: chapterIdx, lv: i })}
                style={{
                  background: S.card, border: `1.5px solid ${S.border}`,
                  borderRadius: 14, padding: '12px 14px',
                  display: 'flex', alignItems: 'center', gap: 12,
                  cursor: unlocked ? 'pointer' : 'not-allowed',
                  opacity: unlocked ? 1 : 0.5,
                }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, fontWeight: 'bold',
                  background: done ? S.green : (unlocked ? S.red : '#D4C5B0'),
                  color: done ? '#fff' : (unlocked ? S.gold : '#fff'),
                }}>
                  {done ? '✓' : i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 'bold', color: S.text, marginBottom: 3 }}>{t(lv.name)}</div>
                  <div style={{ fontSize: 11, color: S.muted }}>{t(lv.tag)}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  {done && <div style={{ color: S.gold, fontSize: 13, marginBottom: 2 }}>★★★</div>}
                  <div style={{ fontSize: 11, color: S.red, fontWeight: 'bold' }}>+{lv.reward} {t('learn.coins')}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 底部装饰 */}
        <div style={{ height: 52, background: '#D2B48C', borderTop: `4px solid ${S.brown}`, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ fontSize: 11, color: S.text, opacity: 0.8 }}>{t('learn.heritagePath')}</div>
        </div>

        {/* 关卡面板（覆盖层） */}
        {openLevel && (
          <GamePanel
            level={CHAPTERS[openLevel.ch].levels[openLevel.lv]}
            coins={coins}
            onClose={() => setOpenLevel(null)}
            onComplete={(reward) => handleComplete(openLevel.ch, openLevel.lv, reward)}
          />
        )}
      </div>
    </div>
  );
}

// ─── 关卡面板容器 ────────────────────────────────────────────
function GamePanel({ level, coins, onClose, onComplete }: {
  level: Level; coins: number;
  onClose: () => void; onComplete: (reward: number) => void;
}) {
  const { t } = useTranslation();
  return (
    <div style={{ position: 'absolute', inset: 0, background: S.bg, display: 'flex', flexDirection: 'column', borderRadius: 28, overflow: 'hidden' }}>
      <div style={{ background: S.red, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', width: 28, height: 28, borderRadius: '50%', fontSize: 14, cursor: 'pointer' }}>←</button>
        <span style={{ color: S.gold, fontSize: 14, fontWeight: 'bold', flex: 1 }}>{t(level.name)}</span>
        <span style={{ background: S.gold, color: '#7a3a00', fontSize: 12, fontWeight: 'bold', padding: '3px 10px', borderRadius: 20 }}>{t('learn.coins')} {coins}</span>
      </div>
      {level.type === 'mcq'   && <MCQGame   level={level} onComplete={onComplete} />}
      {level.type === 'sort'  && <SortGame  level={level} onComplete={onComplete} />}
      {level.type === 'match' && <MatchGame level={level} onComplete={onComplete} />}
      {level.type === 'fill'  && <FillGame  level={level} onComplete={onComplete} />}
    </div>
  );
}

// ─── 结果屏 ──────────────────────────────────────────────────
function ResultScreen({ reward, onBack }: { reward: number; onBack: () => void }) {
  const { t } = useTranslation();
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 30 }}>
      <div style={{ fontSize: 64 }}>🏆</div>
      <div style={{ fontSize: 22, fontWeight: 'bold', color: S.red }}>{t('learn.congratulations')}</div>
      <div style={{ background: S.gold, color: '#7a3a00', fontSize: 16, fontWeight: 'bold', padding: '8px 24px', borderRadius: 24 }}>+ {reward} {t('learn.coins')}</div>
      <button onClick={onBack} style={{ marginTop: 8, padding: '13px 40px', borderRadius: 18, border: 'none', background: S.red, color: S.gold, fontSize: 15, fontWeight: 'bold', cursor: 'pointer' }}>
        {t('learn.backToLevels')}
      </button>
    </div>
  );
}

// ─── 进度条 ──────────────────────────────────────────────────
function ProgressBar({ cur, total }: { cur: number; total: number }) {
  return (
    <div style={{ height: 5, background: S.border }}>
      <div style={{ height: '100%', background: S.red, width: `${Math.round(cur / total * 100)}%`, transition: 'width 0.4s' }} />
    </div>
  );
}

// ─── MCQ 关卡 ────────────────────────────────────────────────
function MCQGame({ level, onComplete }: { level: Extract<Level, { type: 'mcq' }>; onComplete: (r: number) => void }) {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  if (done) return <ResultScreen reward={level.reward} onBack={() => onComplete(level.reward)} />;

  const q = level.questions[step];
  const total = level.questions.length;

  // 本地化问题和选项
  const questionText = typeof q.q === 'string' ? t(q.q) : q.q;
  const options = Array.isArray(q.opts) ? q.opts : t(q.opts, { returnObjects: true });

  const pick = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    setTimeout(() => {
      if (step + 1 >= total) setDone(true);
      else { setStep(s => s + 1); setSelected(null); }
    }, 1400);
  };

  return (
    <>
      <ProgressBar cur={step} total={total} />
      <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 12, color: S.muted }}>{t('learn.questionNumber', { current: step + 1, total })}</div>
        <div style={{ fontSize: 14, fontWeight: 'bold', color: S.darkBrown, lineHeight: 1.6 }}>{questionText}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {options.map((opt, i) => {
            let extra: React.CSSProperties = {};
            if (selected !== null) {
              if (i === q.ans) extra = { background: S.greenBg, borderColor: S.green, color: '#1a6e3a' };
              else if (i === selected) extra = { background: S.redBg, borderColor: '#E74C3C', color: '#922B21' };
            }
            return (
              <button key={i} onClick={() => pick(i)} disabled={selected !== null} style={btn(extra)}>
                {opt}
              </button>
            );
          })}
        </div>
        {selected !== null && (
          <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 'bold', padding: 8, borderRadius: 10, background: selected === q.ans ? S.greenBg : S.redBg, color: selected === q.ans ? '#1a6e3a' : '#922B21' }}>
            {selected === q.ans ? t('learn.correctAnswer') : t('learn.wrongAnswer')}
          </div>
        )}
      </div>
    </>
  );
}

// ─── SORT 关卡 ───────────────────────────────────────────────
function SortGame({ level, onComplete }: { level: Extract<Level, { type: 'sort' }>; onComplete: (r: number) => void }) {
  const { t } = useTranslation();

  // 本地化items
  const rawItems = typeof level.items === 'string' ? t(level.items, { returnObjects: true }) : level.items;

  const [items, setItems] = useState<{ text: string; origIdx: number }[]>(() =>
    rawItems.map((t, i) => ({ text: t, origIdx: i })).sort(() => Math.random() - 0.5)
  );
  const [feedback, setFeedback] = useState<'none' | 'ok' | 'bad'>('none');
  const [done, setDone] = useState(false);
  const dragIdx = useRef<number | null>(null);

  if (done) return <ResultScreen reward={level.reward} onBack={() => onComplete(level.reward)} />;

  const onDragStart = (i: number) => { dragIdx.current = i; };
  const onDrop = (i: number) => {
    if (dragIdx.current === null || dragIdx.current === i) return;
    const arr = [...items];
    const [moved] = arr.splice(dragIdx.current, 1);
    arr.splice(i, 0, moved);
    setItems(arr);
    dragIdx.current = null;
  };

  const check = () => {
    const correct = items.every((it, i) => it.origIdx === i);
    if (correct) {
      setFeedback('ok');
      setTimeout(() => setDone(true), 1200);
    } else {
      setFeedback('bad');
      setTimeout(() => setFeedback('none'), 1200);
    }
  };

  return (
    <>
      <ProgressBar cur={feedback === 'ok' ? 1 : 0} total={1} />
      <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 12, color: S.muted }}>{t('learn.dragSort')}</div>
        <div style={{ fontSize: 14, fontWeight: 'bold', color: S.darkBrown, lineHeight: 1.6 }}>{t('learn.dragSort')}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {items.map((it, i) => (
            <div
              key={it.origIdx}
              draggable
              onDragStart={() => onDragStart(i)}
              onDragOver={e => e.preventDefault()}
              onDrop={() => onDrop(i)}
              style={{ ...btn(), display: 'flex', alignItems: 'center', gap: 8, cursor: 'grab', background: feedback === 'ok' ? S.greenBg : S.card, borderColor: feedback === 'ok' ? S.green : S.border }}
            >
              <span style={{ color: S.muted, fontSize: 16 }}>☰</span>
              <span>{it.text}</span>
            </div>
          ))}
        </div>
        <button onClick={check} style={{ padding: 12, borderRadius: 14, border: 'none', background: S.red, color: S.gold, fontSize: 14, fontWeight: 'bold', cursor: 'pointer' }}>
          {t('learn.checkOrder')}
        </button>
        {feedback !== 'none' && (
          <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 'bold', padding: 8, borderRadius: 10, background: feedback === 'ok' ? S.greenBg : S.redBg, color: feedback === 'ok' ? '#1a6e3a' : '#922B21' }}>
            {feedback === 'ok' ? t('learn.orderCorrect') : t('learn.orderWrong')}
          </div>
        )}
      </div>
    </>
  );
}

// ─── MATCH 关卡 ──────────────────────────────────────────────
function MatchGame({ level, onComplete }: { level: Extract<Level, { type: 'match' }>; onComplete: (r: number) => void }) {
  const { t } = useTranslation();

  // 本地化pairs
  const localizedPairs = level.pairs.map(pair => ({
    left: typeof pair.left === 'string' ? t(pair.left) : pair.left,
    right: typeof pair.right === 'string' ? t(pair.right) : pair.right,
  }));

  const rights = useRef([...localizedPairs.map(p => p.right)].sort(() => Math.random() - 0.5));
  const [selLeft, setSelLeft] = useState<number | null>(null);
  const [selRight, setSelRight] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [wrongFlash, setWrongFlash] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  if (done) return <ResultScreen reward={level.reward} onBack={() => onComplete(level.reward)} />;

  const tryMatch = (leftIdx: number, rightIdx: number) => {
    const correct = localizedPairs[leftIdx].right === rights.current[rightIdx];
    if (correct) {
      setMatched(prev => {
        const next = new Set(prev);
        next.add('l' + leftIdx); next.add('r' + rightIdx);
        if (next.size === localizedPairs.length * 2) setTimeout(() => setDone(true), 600);
        return next;
      });
      setSelLeft(null); setSelRight(null);
    } else {
      setWrongFlash(['l' + leftIdx, 'r' + rightIdx]);
      setTimeout(() => { setWrongFlash([]); setSelLeft(null); setSelRight(null); }, 700);
    }
  };

  const pickLeft = (i: number) => {
    if (matched.has('l' + i)) return;
    setSelLeft(i);
    if (selRight !== null) { tryMatch(i, selRight); }
  };

  const pickRight = (i: number) => {
    if (matched.has('r' + i)) return;
    setSelRight(i);
    if (selLeft !== null) { tryMatch(selLeft, i); }
  };

  const itemStyle = (key: string, selected: boolean): React.CSSProperties => ({
    padding: '9px 10px', borderRadius: 10, fontSize: 12, color: S.text,
    cursor: 'pointer', textAlign: 'center',
    border: `1.5px solid ${matched.has(key) ? S.green : (wrongFlash.includes(key) ? '#E74C3C' : (selected ? S.red : S.border))}`,
    background: matched.has(key) ? S.greenBg : (wrongFlash.includes(key) ? S.redBg : (selected ? '#FFEFD8' : S.card)),
  });

  return (
    <>
      <ProgressBar cur={matched.size / 2} total={localizedPairs.length} />
      <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 12, color: S.muted }}>{t('learn.matchPairs')}</div>
        <div style={{ fontSize: 14, fontWeight: 'bold', color: S.darkBrown }}>{t('learn.matchPairs')}</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {localizedPairs.map((p, i) => (
              <div key={i} onClick={() => pickLeft(i)} style={itemStyle('l' + i, selLeft === i)}>{p.left}</div>
            ))}
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {rights.current.map((r, i) => (
              <div key={i} onClick={() => pickRight(i)} style={itemStyle('r' + i, selRight === i)}>{r}</div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// ─── FILL 关卡 ───────────────────────────────────────────────
function FillGame({ level, onComplete }: { level: Extract<Level, { type: 'fill' }>; onComplete: (r: number) => void }) {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const [value, setValue] = useState('');
  const [feedback, setFeedback] = useState<'none' | 'ok' | 'bad'>('none');
  const [done, setDone] = useState(false);

  if (done) return <ResultScreen reward={level.reward} onBack={() => onComplete(level.reward)} />;

  const total = level.questions.length;
  const q = level.questions[step];

  // 本地化问题和提示
  const questionText = typeof q.q === 'string' ? t(q.q) : q.q;
  const hintText = typeof q.hint === 'string' ? t(q.hint) : q.hint;
  const parts = questionText.split('____');

  const submit = () => {
    if (!value.trim()) return;
    const answerText = typeof q.ans === 'string' ? t(q.ans) : q.ans;
    const correct = value.trim() === answerText || value.trim().replace(/\s/g, '') === answerText.replace(/\s/g, '');
    setFeedback(correct ? 'ok' : 'bad');
    setTimeout(() => {
      setFeedback('none'); setValue('');
      if (step + 1 >= total) setDone(true);
      else setStep(s => s + 1);
    }, 1400);
  };

  return (
    <>
      <ProgressBar cur={step} total={total} />
      <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 12, color: S.muted }}>{t('learn.fillBlank')} {step + 1} / {total}</div>
        <div style={{ fontSize: 14, fontWeight: 'bold', color: S.darkBrown, lineHeight: 1.8 }}>
          {parts[0]}
          <span style={{ color: S.red, borderBottom: `2px solid ${S.red}`, padding: '0 8px' }}>____</span>
          {parts[1] || ''}
        </div>
        <div style={{ fontSize: 11, color: S.muted }}>{t('learn.fillBlank')}：{hintText}</div>
        <input
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()}
          placeholder={t('learn.fillBlank')}
          style={{ width: '100%', padding: '11px 14px', borderRadius: 12, border: `1.5px solid ${S.border}`, background: S.card, fontSize: 14, color: S.text, outline: 'none' }}
        />
        <button onClick={submit} style={{ padding: 12, borderRadius: 14, border: 'none', background: S.red, color: S.gold, fontSize: 14, fontWeight: 'bold', cursor: 'pointer' }}>
          {t('learn.submit')}
        </button>
        {feedback !== 'none' && (
          <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 'bold', padding: 8, borderRadius: 10, background: feedback === 'ok' ? S.greenBg : S.redBg, color: feedback === 'ok' ? '#1a6e3a' : '#922B21' }}>
            {feedback === 'ok' ? t('learn.fillCorrect') : t('learn.answerIs', { answer: typeof q.ans === 'string' ? t(q.ans) : q.ans })}
          </div>
        )}
      </div>
    </>
  );
}