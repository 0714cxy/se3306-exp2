# 实验二：React 核心机制应用（se3306-exp2）

## 项目定位与技术栈

- **框架与构建**：React 19 + TypeScript + Vite 6
- **客户端状态管理**：`useState` + 自定义 `useLocalStorage` Hook（状态提升）与 `Zustand 5`（`persist` 中间件 + `selector` 精确订阅）
- **服务端状态管理**：`TanStack Query v5`（`useQuery` 三态管理 + `useMutation` 四步乐观更新与失败回滚）
- **在线部署地址**：https://0714cxy.github.io/se3306-exp2/
- **公开仓库**：https://github.com/0714cxy/se3306-exp2 （Gitee 同步目标：https://gitee.com/zdh0714/se3306-exp2）

## 本地运行

```bash
npm install
npm run dev      # 默认 http://localhost:5173
npm run build    # TypeScript 检查 + Vite 生产打包到 dist/
npm run preview  # 预览 dist/
```

## 核心功能与实验验证

### 1. 本地博客（`useState` + `useLocalStorage` + 状态提升）
- 通过 `src/hooks/useLocalStorage.ts` 将文章列表同步至 `localStorage`，刷新页面（F5）数据不丢失，并监听跨标签页 `storage` 事件。
- 将 `posts`、分类筛选、搜索词与当前选中文章 `selectedId` 提升至 `LocalBlogTab` 公共父组件，通过 `props` 向下传递。
- 右上角实时显示 `render #` 计数，直观观察状态提升导致整棵子树随父组件重渲染的机制。

### 2. 全局博客（`Zustand persist` + `selector` 精确订阅）
- `src/store/useBlogStore.ts` 使用不可变更新规则（每次返回新数组/对象引用），并通过 `persist` 中间件自动持久化至 `se3306-exp2-zustand-blog`。
- 子组件通过 `useBlogStore(s => s.bannerNote)` 等细粒度 selector 订阅独立切片。修改“独立切片公告”时，仅 `Banner` 重渲染，下方 `Workspace` 渲染计数保持不变，证明 Zustand 对重渲染范围的精准控制。

### 3. 远程列表（`TanStack Query` 三态与乐观更新）
- 内置模拟异步 REST 后端 `src/api/mockRemoteApi.ts`（支持可调网络延迟与故障注入开关），确保在纯静态托管环境下也能完整体验真实网络行为。
- 勾选 **“列表接口改错（看 error 态）”** 可观察 `pending -> error` 切换；勾选 **“提交接口改错（看乐观回滚）”** 并发布文章，可完整观察四步乐观更新：`cancelQueries` -> 保存快照并秒出插入 -> `onError` 回滚快照 -> `onSettled` 失效校准。

### 4. React 核心机制实验室
- **Diff 与 `key` 复用**：在“Fiber 节点 A”输入备注后头部插入新节点，直观对比 `key={index}` 引发的 Fiber 状态串位与 `key={item.id}` 的精确复用。
- **`useEffect` 过期闭包陷阱**：对比依赖数组缺失导致的旧闭包值卡死（永远停留 `1`）与函数式更新 `setFixedCount(c => c + 1)` 正确递增。
- **`React.memo` + `useCallback` + `useMemo`**：验证父组件无关状态变更时普通子组件与记忆化子组件的渲染次数差异。

## 核心思考题总结

| 方案 | 适用状态类型 | 重渲染粒度 | 持久化/缓存策略 |
| --- | --- | --- | --- |
| `useState` + props 提升 | 局部 UI / 简单父子共享 | 父组件整棵子树重跑 | 需配合 `useLocalStorage` 手动同步 |
| `Zustand + persist` | 跨页面客户端全局状态 | 按 selector 切片精确订阅 | `persist` 中间件自动读写 `localStorage` |
| `TanStack Query` | 远端服务端数据缓存副本 | 按 `queryKey` 订阅缓存 | 内置 `staleTime`、自动重验与乐观回滚 |

## Debug FAQ 与实验体会

- **为什么自定义 `useRenderCount` 不能用 `useState`？** 在渲染阶段调用 `setState` 会立刻触发下一轮渲染导致无限循环，使用 `useRef` 可无副作用地记录真实渲染次数。
- **为什么 Zustand `set` 必须返回新引用？** Zustand 默认通过 `Object.is` 对 selector 返回值进行浅比较；原地 `push` 保持引用不变，订阅组件不会收到更新通知。
- **实验体会**：客户端状态与服务端缓存的边界一旦划清，再结合 Fiber 协调和 `selector` 订阅机制，就能从原理层面解释每一次重渲染的来源与优化手段。
