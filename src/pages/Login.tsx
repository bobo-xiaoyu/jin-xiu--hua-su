import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN'); // 模式切换
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPwd, setConfirmPwd] = useState(''); // 仅注册使用
  const navigate = useNavigate();

  // 随机生成 ID
  const generateRandomId = () => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setUserId(`匠人${randomNum}`);
  };

  // 核心逻辑：执行操作
  const handleSubmit = () => {
    const userDb = JSON.parse(localStorage.getItem('USERS_DB') || '{}');

    if (mode === 'REGISTER') {
      // --- 注册逻辑 ---
      if (!userId.trim() || !password.trim()) return alert("请填写完整信息");
      if (password !== confirmPwd) return alert("两次输入的密码不一致");
      if (userDb[userId]) return alert("该 ID 已被占用，请换一个或直接登录");

      userDb[userId] = password;
      localStorage.setItem('USERS_DB', JSON.stringify(userDb));
      alert("注册成功！已为您开启传承之路");
      loginSuccess(userId);
    } else {
      // --- 登录逻辑 ---
      if (!userDb[userId]) return alert("该账号不存在，请先注册");
      if (userDb[userId] !== password) return alert("密码错误，请核对后再试");
      
      loginSuccess(userId);
    }
  };

  const loginSuccess = (id: string) => {
    localStorage.setItem('CURRENT_USER_ID', id);
    navigate('/home');
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#2D1B12', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: 'serif' }}>
      <div style={{
        width: '100%', maxWidth: '420px', height: '92vh', background: '#FDF5E6',
        borderRadius: '35px', border: '8px solid #3E2719', position: 'relative', 
        display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '30px 20px'
      }}>
        
        {/* 顶部标题 */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ background: '#C0392B', color: '#F1C40F', padding: '8px 40px', borderRadius: '10px', border: '2px solid #F1C40F', fontWeight: 'bold', fontSize: '22px' }}>
            {mode === 'LOGIN' ? '老匠人回归' : '新匠人登门'}
          </div>
        </div>

        {/* 切换 Tab */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
          <button onClick={() => { setMode('LOGIN'); setUserId(''); setPassword(''); }} 
            style={{ padding: '5px 20px', borderRadius: '20px', border: '1px solid #8B4513', background: mode === 'LOGIN' ? '#8B4513' : 'transparent', color: mode === 'LOGIN' ? '#FFF' : '#8B4513', fontSize: '13px', fontWeight: 'bold' }}>
            登录
          </button>
          <button onClick={() => { setMode('REGISTER'); setUserId(''); setPassword(''); }} 
            style={{ padding: '5px 20px', borderRadius: '20px', border: '1px solid #8B4513', background: mode === 'REGISTER' ? '#8B4513' : 'transparent', color: mode === 'REGISTER' ? '#FFF' : '#8B4513', fontSize: '13px', fontWeight: 'bold' }}>
            注册
          </button>
        </div>

        {/* 输入表单 */}
        <div style={{ width: '85%', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
              <label style={{ color: '#5D2E0A', fontWeight: 'bold', fontSize: '14px' }}>匠人 ID</label>
              {mode === 'REGISTER' && <span onClick={generateRandomId} style={{ color: '#C0392B', fontSize: '12px', cursor: 'pointer', textDecoration: 'underline' }}>随机生成</span>}
            </div>
            <input type="text" value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="输入您的 ID"
              style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '2px solid #8B4513', background: '#FFF8E1' }} />
          </div>

          <div>
            <label style={{ display: 'block', color: '#5D2E0A', fontWeight: 'bold', fontSize: '14px', marginBottom: '5px' }}>密码</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="输入密码"
              style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '2px solid #8B4513', background: '#FFF8E1' }} />
          </div>

          <AnimatePresence>
            {mode === 'REGISTER' && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                <label style={{ display: 'block', color: '#5D2E0A', fontWeight: 'bold', fontSize: '14px', marginBottom: '5px' }}>确认密码</label>
                <input type="password" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} placeholder="再次输入密码"
                  style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '2px solid #8B4513', background: '#FFF8E1' }} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 提交按钮 */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleSubmit}
          style={{
            width: '85%', padding: '15px', background: 'linear-gradient(to bottom, #F5A623, #D35400)',
            color: 'white', border: 'none', borderRadius: '15px', fontWeight: 'bold', fontSize: '18px', cursor: 'pointer', boxShadow: '0 5px 0 #8B5A2B', marginTop: '30px'
          }}
        >
          {mode === 'LOGIN' ? '立即登录' : '创建账号'}
        </motion.button>

        {/* 底部装饰 */}
        <div style={{ marginTop: 'auto', textAlign: 'center', opacity: 0.6 }}>
           <img src="/assets/xiaorenwu.png" style={{ width: '40px', marginRight: '10px' }} alt="" />
           <img src="/assets/bobowu.png" style={{ width: '60px' }} alt="" />
           <p style={{ fontSize: '10px', color: '#8B4513', marginTop: '10px' }}>
             非遗传承·一人一号
           </p>
        </div>
      </div>
    </div>
  );
}