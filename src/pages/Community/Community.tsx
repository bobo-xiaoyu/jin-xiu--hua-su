import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../../components/Common/LanguageSwitcher';

export default function CommunityPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const currentId = localStorage.getItem('CURRENT_USER_ID') || t('community.guest');

  // --- 状态管理 ---
  const [activeOverlay, setActiveOverlay] = useState<'NONE' | 'POST' | 'EVENT_DETAIL'>('NONE');
  const [posts, setPosts] = useState<any[]>([]);
  const [commentingId, setCommentingId] = useState<number | null>(null);
  const [newComment, setNewComment] = useState('');
  const [myWorks, setMyWorks] = useState<any[]>([]); 
  const [likedPosts, setLikedPosts] = useState<number[]>([]); 

  // 1. 初始化数据
  useEffect(() => {
    const savedPosts = JSON.parse(localStorage.getItem('COMMUNITY_POSTS') || '[]');
    setPosts(savedPosts);

    const savedWorksKey = `MY_BOBO_WORKS_${currentId}`;
    const savedWorks = JSON.parse(localStorage.getItem(savedWorksKey) || '[]');
    setMyWorks(savedWorks);

    // 读取点赞过的 ID 列表
    const savedLikes = JSON.parse(localStorage.getItem(`MY_LIKES_${currentId}`) || '[]');
    // 提取 ID 供页面渲染状态使用
    setLikedPosts(savedLikes.map((item: any) => item.id));
  }, [currentId]);

  // 2. 【核心修改】真实点赞逻辑同步
  const handleLike = (id: number) => {
    let newPosts = [...posts];
    // 此时从本地获取完整的点赞对象数组，而不仅仅是 ID
    const storageKey = `MY_LIKES_${currentId}`;
    let savedLikeObjects = JSON.parse(localStorage.getItem(storageKey) || '[]');

    const postToLike = newPosts.find(p => p.id === id);
    if (!postToLike) return;

    if (likedPosts.includes(id)) {
      // --- 取消点赞 ---
      newPosts = newPosts.map(p => p.id === id ? { ...p, likes: p.likes - 1 } : p);
      // 从 ID 列表移除
      setLikedPosts(likedPosts.filter(itemId => itemId !== id));
      // 从详细对象列表移除，保持 LikesPage 同步
      savedLikeObjects = savedLikeObjects.filter((item: any) => item.id !== id);
    } else {
      // --- 增加点赞 ---
      newPosts = newPosts.map(p => p.id === id ? { ...p, likes: p.likes + 1 } : p);
      // 加入 ID 列表
      setLikedPosts([...likedPosts, id]);
      // 【新增】：构建完整作品对象存入详情列表
      const newLikeEntry = {
        id: postToLike.id,
        author: postToLike.user,
        title: postToLike.content.slice(0, 15) + "...", // 截取部分内容作为标题
        image: postToLike.image,
        time: new Date().toLocaleDateString()
      };
      savedLikeObjects.push(newLikeEntry);
    }

    setPosts(newPosts);
    localStorage.setItem('COMMUNITY_POSTS', JSON.stringify(newPosts));
    localStorage.setItem(storageKey, JSON.stringify(savedLikeObjects));
  };

  // 3. 删除自己的作品 (保留原样)
  const handleDelete = (id: number) => {
    if (window.confirm(t('community.confirmDelete'))) {
      const updated = posts.filter(p => p.id !== id);
      setPosts(updated);
      localStorage.setItem('COMMUNITY_POSTS', JSON.stringify(updated));
    }
  };

  const handleComment = (id: number) => {
    if (!newComment.trim()) return;
    const updated = posts.map(p => {
      if (p.id === id) {
        return { ...p, comments: [...p.comments, { user: currentId, text: newComment }] };
      }
      return p;
    });
    setPosts(updated);
    localStorage.setItem('COMMUNITY_POSTS', JSON.stringify(updated));
    setNewComment('');
    setCommentingId(null);
  };

  // 4. 发布作品（保留原样）
  const publishWork = (work: any) => {
    const newPost = {
      id: Date.now(),
      user: currentId,
      avatar: "👤",
      content: t('community.newWorkPost', { name: work.name }),
      image: work.image || "🍑", 
      likes: 0,
      comments: []
    };
    const updated = [newPost, ...posts];
    setPosts(updated);
    localStorage.setItem('COMMUNITY_POSTS', JSON.stringify(updated));
    setActiveOverlay('NONE');
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#2D1B12', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', fontFamily: 'serif' }}>
      <div style={{ width: '100%', maxWidth: '420px', height: '92vh', background: '#FDF5E6', borderRadius: '35px', border: '8px solid #3E2719', position: 'relative', display: 'flex', flexDirection: 'column' }}>
        
        {/* 顶部栏：标题、语言切换和关闭按钮 */}
        <div style={{ padding: '15px 20px', background: '#C0392B', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <span style={{ fontWeight: 'bold', fontSize: '18px', flex: '1 1 auto', minWidth: '150px' }}>{t('community.title')}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <LanguageSwitcher />
            <button onClick={() => navigate('/home')} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '20px', flexShrink: 0 }}>×</button>
          </div>
        </div>

        {/* 热门活动 */}
        <div style={{ padding: '15px' }}>
          <div onClick={() => setActiveOverlay('EVENT_DETAIL')} style={{ background: '#E0C9A6', padding: '12px', borderRadius: '15px', border: '2px solid #8B4513', cursor: 'pointer', textAlign: 'center' }}>
            <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#5D2E0A' }}>🏮 {t('community.popularEvent')}</div>
            <div style={{ fontSize: '10px', color: '#8B4513' }}>{t('community.viewRules')}</div>
          </div>
        </div>

        {/* 帖子流 (保留原样) */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 15px' }}>
          {posts.map(post => (
            <div key={post.id} style={{ background: 'white', borderRadius: '20px', padding: '15px', marginBottom: '15px', border: '1px solid #E0C9A6', position: 'relative' }}>
              
              {post.user === currentId && (
                <button onClick={() => handleDelete(post.id)} style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', color: '#999', cursor: 'pointer' }}>🗑️</button>
              )}

              <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#FDF5E6', border: '2px solid #C0392B', textAlign: 'center', lineHeight: '36px', fontSize: '20px' }}>{post.avatar}</div>
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{post.user}</div>
                  <div style={{ fontSize: '10px', color: '#999' }}>{t('community.justPosted')}</div>
                </div>
              </div>

              <p style={{ fontSize: '14px', marginBottom: '10px', color: '#3E2719' }}>{post.content}</p>
              
              <div style={{ width: '100%', height: '180px', background: '#F9F3E5', borderRadius: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '60px', border: '1px solid #eee' }}>
                {post.image}
              </div>
              
              <div style={{ display: 'flex', gap: '20px', marginTop: '12px', color: '#8B4513', fontSize: '14px' }}>
                <span onClick={() => handleLike(post.id)} style={{ cursor: 'pointer', fontWeight: likedPosts.includes(post.id) ? 'bold' : 'normal', color: likedPosts.includes(post.id) ? '#C0392B' : '#8B4513' }}>
                  {likedPosts.includes(post.id) ? '❤️' : '🤍'} {post.likes}
                </span>
                <span onClick={() => setCommentingId(post.id)} style={{ cursor: 'pointer' }}>💬 {post.comments.length}</span>
              </div>

              {post.comments.length > 0 && (
                <div style={{ marginTop: '10px', background: '#FDF5E6', padding: '10px', borderRadius: '10px', fontSize: '12px' }}>
                  {post.comments.map((c: any, idx: number) => (
                    <div key={idx} style={{ marginBottom: '4px' }}>
                      <b style={{ color: '#C0392B' }}>{c.user}:</b> {c.text}
                    </div>
                  ))}
                </div>
              )}

              {commentingId === post.id && (
                <div style={{ marginTop: '10px', display: 'flex', gap: '5px' }}>
                  <input value={newComment} onChange={e => setNewComment(e.target.value)} placeholder={t('community.commentPlaceholder')} style={{ flex: 1, padding: '5px 12px', borderRadius: '15px', border: '1px solid #8B4513', outline: 'none' }} />
                  <button onClick={() => handleComment(post.id)} style={{ background: '#8B4513', color: 'white', border: 'none', borderRadius: '10px', padding: '0 10px' }}>{t('community.send')}</button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 底部按钮 (保留原样) */}
        <div style={{ padding: '15px', textAlign: 'center' }}>
          <button onClick={() => setActiveOverlay('POST')} style={{ background: '#C0392B', color: 'white', border: 'none', padding: '12px 50px', borderRadius: '25px', fontWeight: 'bold', boxShadow: '0 4px 0 #8C261A', cursor: 'pointer' }}>
            {t('community.shareMyWork')}
          </button>
        </div>

        {/* --- 浮层 (保留原样) --- */}
        <AnimatePresence>
          {activeOverlay === 'EVENT_DETAIL' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
              <div style={{ background: '#FDF5E6', borderRadius: '25px', padding: '25px', border: '4px solid #8B4513', textAlign: 'center' }}>
                <h3 style={{ color: '#C0392B' }}>🏮 {t('community.likeChallengeRules')}</h3>
                <p style={{ fontSize: '13px', lineHeight: '1.8', color: '#5D2E0A' }}>
                  {t('community.rule1')}<br/>
                  {t('community.rule2')}<br/>
                  {t('community.rule3')}
                </p>
                <button onClick={() => setActiveOverlay('NONE')} style={{ marginTop: '20px', width: '100%', background: '#8B4513', color: 'white', border: 'none', padding: '10px', borderRadius: '10px' }}>{t('community.understood')}</button>
              </div>
            </motion.div>
          )}

          {activeOverlay === 'POST' && (
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} style={{ position: 'absolute', inset: 0, background: '#FDF5E6', zIndex: 100, padding: '25px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#3E2719' }}>{t('community.selectFromWorks')}</span>
                <button onClick={() => setActiveOverlay('NONE')} style={{ border: 'none', background: 'none', fontSize: '24px' }}>×</button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                {myWorks.length > 0 ? myWorks.map((work: any) => (
                  <motion.div 
                    key={work.id} 
                    whileTap={{ scale: 0.95 }}
                    onClick={() => publishWork(work)} 
                    style={{ background: 'white', borderRadius: '15px', padding: '15px', textAlign: 'center', border: '2px solid #E0C9A6', cursor: 'pointer' }}
                  >
                    {work.image && work.image.startsWith('/') ? (
                      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60px' }}>
                        <img src={work.image} alt={work.name} style={{ maxWidth: '80%', maxHeight: '60px', objectFit: 'contain' }} />
                      </div>
                    ) : (
                      <div style={{ fontSize: '40px' }}>{work.image || "🍑"}</div>
                    )}
                    <div style={{ fontSize: '12px', fontWeight: 'bold', marginTop: '5px' }}>{work.name}</div>
                  </motion.div>
                )) : (
                  <div style={{ gridColumn: 'span 2', textAlign: 'center', marginTop: '50px', color: '#8B4513' }}>
                    <p>{t('community.emptyWorks')}</p>
                    <p style={{ fontSize: '12px' }}>{t('community.goMakeWork')}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}