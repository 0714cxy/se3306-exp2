import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRenderCount } from '../hooks/useRenderCount';

interface StudentRow {
  id: string;
  name: string;
}

function NoteInputItem({ name }: { name: string }) {
  const [note, setNote] = useState('');
  return (
    <div className="key-row">
      <span className="key-name">{name}</span>
      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={`给 ${name} 写备注…`}
      />
    </div>
  );
}

const PlainChild = ({ label, onPing }: { label: string; onPing: () => void }) => {
  const renders = useRenderCount();
  return (
    <div className="memo-box">
      <div className="panel-head">
        <strong>普通子组件（无 React.memo）</strong>
        <span className="render-pill">render #{renders}</span>
      </div>
      <p>接收 label="{label}"，父组件任意 state 变化都会跟着重跑。</p>
      <button type="button" className="btn-secondary" onClick={onPing}>
        触发回调
      </button>
    </div>
  );
};

const MemoChild = memo(function MemoChild({
  label,
  onPing,
}: {
  label: string;
  onPing: () => void;
}) {
  const renders = useRenderCount();
  return (
    <div className="memo-box memo-good">
      <div className="panel-head">
        <strong>React.memo + useCallback 子组件</strong>
        <span className="render-pill">render #{renders}</span>
      </div>
      <p>接收 label="{label}"，父组件无关计数器变化时完全跳过重渲染！</p>
      <button type="button" className="btn-secondary" onClick={onPing}>
        触发回调
      </button>
    </div>
  );
});

export function CoreMechanismsLab() {
  // 1. Key Reconciliation Demo
  const [rows, setRows] = useState<StudentRow[]>([
    { id: 'stu-1', name: 'Fiber 节点 A' },
    { id: 'stu-2', name: 'Fiber 节点 B' },
    { id: 'stu-3', name: 'Fiber 节点 C' },
  ]);
  const nextId = useRef(4);

  const prependRow = () => {
    const num = nextId.current++;
    setRows((prev) => [{ id: `stu-${num}`, name: `新插入节点 #${num}` }, ...prev]);
  };

  // 2. Stale Closure vs Functional Updater Demo
  const [staleCount, setStaleCount] = useState(0);
  const [fixedCount, setFixedCount] = useState(0);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      // 故意展示：空依赖数组闭包内永远读到初始 staleCount === 0
      setStaleCount(staleCount + 1);
      // 正确写法：函数式更新从最新队列状态递增
      setFixedCount((c) => c + 1);
      setLogs((prev) => [
        `tick @ ${new Date().toLocaleTimeString()} -> 闭包读到的旧值=${staleCount}，函数式更新正常 +1`,
        ...prev.slice(0, 4),
      ]);
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  // 3. Memoization & Render Isolation Demo
  const [parentTicks, setParentTicks] = useState(0);
  const [childLabel, setChildLabel] = useState('稳态 Props');
  const [pingLog, setPingLog] = useState(0);

  const stablePing = useCallback(() => {
    setPingLog((n) => n + 1);
  }, []);

  const heavyPrimeCount = useMemo(() => {
    let count = 0;
    const limit = 2000 + childLabel.length * 100;
    for (let n = 2; n <= limit; n++) {
      let prime = true;
      for (let d = 2; d * d <= n; d++) {
        if (n % d === 0) {
          prime = false;
          break;
        }
      }
      if (prime) count++;
    }
    return count;
  }, [childLabel]);

  return (
    <section className="tab-section">
      <div className="explain-banner">
        <div>
          <strong>React 核心机制交互实验室（Fiber Diff · 闭包陷阱 · 记忆化渲染）</strong>
          <p>
            对应 SE3306 讲次03 核心机制：动手操作以下三个微实验，亲眼验证 <code>key</code> 复用的 Fiber 状态串位、<code>useEffect</code> 过期闭包，以及 <code>React.memo + useCallback + useMemo</code> 对渲染范围的精确裁剪。
          </p>
        </div>
      </div>

      {/* Lab A: key reconciliation */}
      <div className="lab-card">
        <div className="lab-card-head">
          <div>
            <h3>实验 A：Diff 与 key 复用对比（索引 key vs 稳定 ID key）</h3>
            <p>
              先给“Fiber 节点 A”的输入框打字，再点击<strong>头部插入新节点</strong>：左边用 <code>key=&#123;index&#125;</code> 会把你刚才写的备注串位粘到新节点上，右边用 <code>key=&#123;item.id&#125;</code> 会精准跟随原节点移动。
            </p>
          </div>
          <button type="button" className="btn-primary" onClick={prependRow}>
            头部插入新节点
          </button>
        </div>
        <div className="two-col">
          <div className="compare-box bad-box">
            <h4>❌ 错误示范：key=&#123;index&#125;（Fiber 错位复用）</h4>
            {rows.map((row, idx) => (
              <NoteInputItem key={idx} name={row.name} />
            ))}
          </div>
          <div className="compare-box good-box">
            <h4>✅ 正确示范：key=&#123;item.id&#125;（精准匹配）</h4>
            {rows.map((row) => (
              <NoteInputItem key={row.id} name={row.name} />
            ))}
          </div>
        </div>
      </div>

      {/* Lab B: Stale closure */}
      <div className="lab-card">
        <div className="lab-card-head">
          <div>
            <h3>实验 B：useEffect 过期闭包陷阱 vs 函数式更新</h3>
            <p>
              启动每秒定时器：左侧 <code>setStaleCount(staleCount + 1)</code> 捕获了首次渲染的 <code>0</code>，永远卡在 <code>1</code>；右侧 <code>setFixedCount(c =&gt; c + 1)</code> 每次读取最新 Fiber 更新队列。
            </p>
          </div>
          <div className="toolbar-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => setRunning((r) => !r)}
            >
              {running ? '暂停定时器' : '启动定时器'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setRunning(false);
                setStaleCount(0);
                setFixedCount(0);
                setLogs([]);
              }}
            >
              清零
            </button>
          </div>
        </div>
        <div className="two-col">
          <div className="metric-tile bad-box">
            <span>过期闭包计数（卡在 1）</span>
            <strong>{staleCount}</strong>
          </div>
          <div className="metric-tile good-box">
            <span>函数式更新计数（正常递增）</span>
            <strong>{fixedCount}</strong>
          </div>
        </div>
        {logs.length > 0 && (
          <pre className="log-console">{logs.join('\n')}</pre>
        )}
      </div>

      {/* Lab C: React.memo + useCallback + useMemo */}
      <div className="lab-card">
        <div className="lab-card-head">
          <div>
            <h3>实验 C：React.memo + useCallback + useMemo 渲染隔离</h3>
            <p>
              点击“父组件无关状态 +1”：普通子组件每次跟随重跑，<code>React.memo</code> 子组件在 <code>useCallback</code> 稳定引用配合下保持 <code>render #1</code> 不变；<code>useMemo</code> 质数统计（{heavyPrimeCount} 个）仅在 label 变化时重算。
            </p>
          </div>
          <div className="toolbar-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => setParentTicks((t) => t + 1)}
            >
              父组件无关状态 +1（当前 {parentTicks}）
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() =>
                setChildLabel((l) => (l === '稳态 Props' ? '更新后的 Props' : '稳态 Props'))
              }
            >
              改变子组件 Props
            </button>
          </div>
        </div>
        <div className="two-col">
          <PlainChild label={childLabel} onPing={stablePing} />
          <MemoChild label={childLabel} onPing={stablePing} />
        </div>
        <p className="muted-note" style={{ marginTop: 10 }}>
          回调触发总次数：{pingLog} · useMemo 缓存质数结果：{heavyPrimeCount}
        </p>
      </div>
    </section>
  );
}
