import { useState } from 'react';
import { Cloud, Cpu, Database, Layers } from 'lucide-react';
import { CoreMechanismsLab } from './components/CoreMechanismsLab';
import { GlobalBlogTab } from './components/GlobalBlogTab';
import { LocalBlogTab } from './components/LocalBlogTab';
import { RemoteBlogTab } from './components/RemoteBlogTab';

type TabId = 'local' | 'global' | 'remote' | 'lab';

const TABS: { id: TabId; label: string; subtitle: string; icon: typeof Layers }[] = [
  { id: 'local', label: '本地博客', subtitle: 'useState + useLocalStorage', icon: Layers },
  { id: 'global', label: '全局博客', subtitle: 'Zustand persist', icon: Database },
  { id: 'remote', label: '远程列表', subtitle: 'TanStack Query 乐观更新', icon: Cloud },
  { id: 'lab', label: '核心机制实验室', subtitle: 'Diff / 闭包 / Memo', icon: Cpu },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('local');

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <div>
            <div className="course-pill">SE3306 · 实验二 · React 核心机制应用</div>
            <h1>React 核心机制与状态管理实战</h1>
            <p className="subtitle">
              从本地 <code>useState</code> 状态提升、<code>Zustand persist</code> 精确订阅，到{' '}
              <code>TanStack Query</code> 乐观更新与 Fiber / 闭包 / 记忆化互动验证
            </p>
          </div>
          <div className="stack-tags">
            <span>React 19</span>
            <span>TypeScript</span>
            <span>Zustand 5</span>
            <span>TanStack Query 5</span>
          </div>
        </div>

        <nav className="tab-nav" aria-label="实验模块切换">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                className={`tab-btn ${activeTab === tab.id ? 'tab-btn-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={17} />
                <div className="tab-btn-text">
                  <strong>{tab.label}</strong>
                  <span>{tab.subtitle}</span>
                </div>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="main-container">
        {activeTab === 'local' && <LocalBlogTab />}
        {activeTab === 'global' && <GlobalBlogTab />}
        {activeTab === 'remote' && <RemoteBlogTab />}
        {activeTab === 'lab' && <CoreMechanismsLab />}
      </main>

      <footer className="site-footer">
        SE3306 Web 前端框架技术 · 实验二（se3306-exp2） · 数据全部保存在你的本地浏览器中，刷新不丢失
      </footer>
    </div>
  );
}
