export type Category = '随笔' | '技术' | '生活';

export const CATEGORIES: Category[] = ['随笔', '技术', '生活'];

export interface Post {
  id: string;
  title: string;
  category: Category;
  summary: string;
  content: string;
  createdAt: string;
  likes: number;
  source?: 'local' | 'zustand' | 'remote';
  optimistic?: boolean;
}

export const INITIAL_LOCAL_POSTS: Post[] = [
  {
    id: 'local-1',
    title: '为什么学前端框架：从手写 DOM 到声明式 UI',
    category: '技术',
    summary: '组件化让界面像积木一样拼装，状态一变界面自动同步，告别手动同步噩梦。',
    content:
      '手写 DOM 操作的时代已经过去。框架把“改数据”和“改界面”的同步责任收归统一：开发者只需描述 UI = f(state)，由 Fiber 调度与协调算法（Reconciliation）按需提交最小 DOM 变更。',
    createdAt: '2026-10-12 09:30',
    likes: 12,
    source: 'local',
  },
  {
    id: 'local-2',
    title: 'React 上手记录：useState 与状态提升',
    category: '随笔',
    summary: '把多个兄弟组件共享的列表、分类与当前选中项提升到最近公共父组件，并通过 props 向下分发。',
    content:
      '本页签演示了最经典的单向数据流：posts 存在顶层并通过自定义 Hook useLocalStorage 同步到本地存储，分类筛选、搜索词与当前阅读文章 id 都通过 props 向下传递给子组件，刷新页面（F5）数据依然保留。',
    createdAt: '2026-10-15 14:20',
    likes: 8,
    source: 'local',
  },
  {
    id: 'local-3',
    title: '秋日自习室咖啡记',
    category: '生活',
    summary: '写完自定义 Hook 后泡了一杯手冲，顺手记录下调试 React DevTools Profiler 的收获。',
    content:
      '打开组件渲染计数器后才真正直观看到：只要父组件任意状态变化，没有做记忆化隔离的子树都会重新执行函数体。理解“渲染”不等于“真实 DOM 重绘”，是看懂 React 性能优化的第一步。',
    createdAt: '2026-10-18 19:05',
    likes: 5,
    source: 'local',
  },
];

export const INITIAL_ZUSTAND_POSTS: Post[] = [
  {
    id: 'zustand-1',
    title: '状态管理小抄：从 useState 到 Zustand',
    category: '技术',
    summary: '组件内 useState，跨组件状态提升，全局状态用 Zustand；服务端数据则交给 TanStack Query。',
    content:
      '使用 Zustand 后不再需要 Context Provider 层层包裹，也不必通过 props 透传回调。每个子组件通过 selector 精确订阅自己关心的切片：const count = useBlogStore(s => s.posts.length)，无关字段变更不会触发额外重渲染。',
    createdAt: '2026-10-20 10:15',
    likes: 16,
    source: 'zustand',
  },
  {
    id: 'zustand-2',
    title: 'Zustand persist 自动持久化机制',
    category: '技术',
    summary: '开启 persist 中间件后，每次 set() 都会自动同步至 localStorage，刷新页面自动水合恢复。',
    content:
      '在 Zustand 中更新状态必须遵循不可变原则：返回新对象或新数组引用（set(s => ({ posts: [newPost, ...s.posts] }))），而不是原地 push。persist 中间件拦截状态变更并自动序列化到指定 storage key。',
    createdAt: '2026-10-21 16:40',
    likes: 11,
    source: 'zustand',
  },
  {
    id: 'zustand-3',
    title: '构建之后 5 分钟上线静态站点',
    category: '随笔',
    summary: 'Vite build 产出纯静态 dist 目录，可直接托管到 GitHub Pages、Render 或 EdgeOne Pages。',
    content:
      '静态站点无需维护后端服务器进程，首屏资源经 CDN 分发极快。搭配 localStorage 持久化，访客在自己浏览器里即可获得完整的本地增删改查体验。',
    createdAt: '2026-10-22 21:00',
    likes: 7,
    source: 'zustand',
  },
];

export const INITIAL_REMOTE_POSTS: Post[] = [
  {
    id: 'remote-1',
    title: 'TanStack Query：服务端状态只是客户端缓存副本',
    category: '技术',
    summary: '数据真正的主人在远端服务器，queryKey 是服务端数据在本地缓存中的唯一身份证。',
    content:
      'TanStack Query 把请求自动抽象为 pending（加载中）、error（出错）和 success（成功）三态，并提供缓存复用、窗口聚焦重验、失败重试与失效刷新（invalidateQueries），让前端告别手写 loading/error 样板代码。',
    createdAt: '2026-10-24 11:00',
    likes: 19,
    source: 'remote',
  },
  {
    id: 'remote-2',
    title: '乐观更新四步法：onMutate → 快照 → 失败回滚 → 校准',
    category: '技术',
    summary: '点击发布瞬间先在列表顶部秒出新文章，若后台接口报错则立刻回滚到快照，保证 UI 与服务端最终一致。',
    content:
      '标准四步：1) onMutate 里先 cancelQueries 防止旧请求覆盖；2) getQueryData 保存快照并 setQueryData 乐观插入；3) onError 时用快照回滚；4) onSettled 调用 invalidateQueries 拉取服务端权威真相。',
    createdAt: '2026-10-25 15:30',
    likes: 14,
    source: 'remote',
  },
];

export function formatNow(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function buildSummary(summary: string, content: string): string {
  const trimmed = summary.trim();
  if (trimmed) return trimmed;
  const plain = content.trim().replace(/\s+/g, ' ');
  return plain.length > 60 ? `${plain.slice(0, 60)}…` : plain;
}
