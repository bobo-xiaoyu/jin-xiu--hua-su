import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './i18n'; // 初始化 i18next

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('找不到 id 为 root 的挂载节点！');
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);