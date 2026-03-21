import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate(); // 路由跳转钩子

  return (
    <div style={{ 
      width: '100vw', height: '100vh', background: '#2D1B12', 
      display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' 
    }}>
      {/* 竖屏手机容器 */}
      <div className="page-container" style={{ 
        width: '100%', maxWidth: '420px', height: '92vh', 
        borderRadius: '35px', border: '8px solid #3E2719', 
        position: 'relative', display: 'flex', flexDirection: 'column', 
        alignItems: 'center', backgroundColor: '#FDF5E6', // 统一底色
        margin: 0, padding: '20px' 
      }}>
        
        <h1 className="page-title" style={{ marginTop: '20px' }}>锦绣饽饽</h1>

        {/* 云包儿形象 */}
        <div className="character-card" style={{ 
          overflow: 'hidden', padding: 0, borderColor: '#E8C28B', 
          width: '80%', height: '260px', borderRadius: '24px', margin: '20px 0' 
        }}>
          <img
            src="/yunbaoer.png"
            alt="云包儿"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              animation: 'float 3s ease-in-out infinite'
            }}
          />
        </div>

        {/* 功能按钮 */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
          <button 
            className="main-button"
            onClick={() => navigate('/learn')}
            style={{ width: '80%' }}
          >
            知识学习
          </button>

          <button 
            className="main-button green-button"
            onClick={() => navigate('/story')}
            style={{ width: '80%' }}
          >
            作品集
          </button>

          <button 
            className="main-button red-button"
            onClick={() => navigate('/craft')}
            style={{ width: '80%' }}
          >
            开始游戏
          </button>
        </div>

        {/* 底部导航：缩小间距美化 */}
        <div className="bottom-nav" style={{ 
          position: 'absolute', bottom: '20px', left: '10px', right: '10px',
          display: 'flex', justifyContent: 'space-around', alignItems: 'center',
          background: 'rgba(255,255,255,0.9)', borderRadius: '20px', 
          padding: '10px 5px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
          border: '1px solid #E0C9A6'
        }}>
          <div className="nav-item" onClick={() => navigate('/home')} style={{ flex: 1, textAlign: 'center', cursor: 'pointer' }}>
            <div className="nav-icon" style={{ fontSize: '20px' }}>🏠</div>
            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#8B4513' }}>首页</span>
          </div>
          <div className="nav-item" onClick={() => navigate('/shop')} style={{ flex: 1, textAlign: 'center', cursor: 'pointer' }}>
            <div className="nav-icon" style={{ fontSize: '20px' }}>🛍️</div>
            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#8B4513' }}>商城</span>
          </div>
          <div className="nav-item" onClick={() => navigate('/community')} style={{ flex: 1, textAlign: 'center', cursor: 'pointer' }}>
            <div className="nav-icon" style={{ fontSize: '20px' }}>👥</div>
            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#8B4513' }}>社区</span>
          </div>
          <div className="nav-item" onClick={() => navigate('/profile')} style={{ flex: 1, textAlign: 'center', cursor: 'pointer' }}>
            <div className="nav-icon" style={{ fontSize: '20px' }}>👤</div>
            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#8B4513' }}>我的</span>
          </div>
        </div>

        {/* 悬浮动画样式 */}
        <style>{`
          @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-8px); }
            100% { transform: translateY(0px); }
          }
          .main-button { margin: 5px 0; } /* 确保间距紧凑 */
        `}</style>
      </div>
    </div>
  );
}