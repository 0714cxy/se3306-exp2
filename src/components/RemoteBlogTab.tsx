import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Loader2, RefreshCw, RotateCcw, Send, Trash2 } from 'lucide-react';
import {
  createRemotePost,
  deleteRemotePost,
  fetchRemotePosts,
  RemoteFaultConfig,
  resetRemoteDb,
} from '../api/mockRemoteApi';
import { buildSummary, CATEGORIES, Category, formatNow, Post } from '../types';

const POSTS_QUERY_KEY = ['remote-posts'] as const;

export function RemoteBlogTab() {
  const queryClient = useQueryClient();
  const [faults, setFaults] = useState<RemoteFaultConfig>({
    failFetch: false,
    failSubmit: false,
    latencyMs: 350,
  });

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('技术');
  const [content, setContent] = useState('');
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const postsQuery = useQuery({
    queryKey: [...POSTS_QUERY_KEY, faults.failFetch],
    queryFn: () => fetchRemotePosts(faults),
    retry: false,
  });

  const activeQueryKey = [...POSTS_QUERY_KEY, faults.failFetch] as const;

  const createMutation = useMutation({
    mutationFn: (input: { title: string; category: Category; summary: string; content: string }) =>
      createRemotePost(input, faults),
    onMutate: async (newInput) => {
      setToast(null);
      await queryClient.cancelQueries({ queryKey: activeQueryKey });
      const previous = queryClient.getQueryData<Post[]>(activeQueryKey);

      const optimisticPost: Post = {
        id: `optimistic-${Date.now()}`,
        title: `${newInput.title.trim()}（乐观插入中…）`,
        category: newInput.category,
        summary: buildSummary(newInput.summary, newInput.content),
        content: newInput.content.trim(),
        createdAt: formatNow(),
        likes: 1,
        source: 'remote',
        optimistic: true,
      };

      queryClient.setQueryData<Post[]>(activeQueryKey, (old = []) => [optimisticPost, ...old]);
      return { previous };
    },
    onError: (err, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(activeQueryKey, context.previous);
      }
      setToast({
        kind: 'err',
        text: `发布失败，已自动回滚快照：${err instanceof Error ? err.message : String(err)}`,
      });
    },
    onSuccess: () => {
      setTitle('');
      setContent('');
      setToast({
        kind: 'ok',
        text: 'POST 写入模拟后台成功，已完成 invalidateQueries 对齐服务端真相。',
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: activeQueryKey });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteRemotePost(id, faults),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: activeQueryKey });
      const previous = queryClient.getQueryData<Post[]>(activeQueryKey);
      queryClient.setQueryData<Post[]>(activeQueryKey, (old = []) =>
        old.filter((item) => item.id !== id),
      );
      return { previous };
    },
    onError: (err, _id, context) => {
      if (context?.previous) queryClient.setQueryData(activeQueryKey, context.previous);
      setToast({
        kind: 'err',
        text: `删除失败并回滚：${err instanceof Error ? err.message : String(err)}`,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: activeQueryKey });
    },
  });

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setToast({ kind: 'err', text: '请先填写标题与正文再发布。' });
      return;
    }
    createMutation.mutate({ title, category, summary: '', content });
  };

  const handleResetRemote = () => {
    resetRemoteDb();
    queryClient.invalidateQueries({ queryKey: POSTS_QUERY_KEY });
    setToast({ kind: 'ok', text: '模拟后台数据已重置为初始 2 篇文章。' });
  };

  return (
    <section className="tab-section">
      <div className="explain-banner">
        <div>
          <strong>远程列表 · TanStack Query 三态管理 + useMutation 乐观更新</strong>
          <p>
            数据来自 <code>/posts</code>（内置模拟后台，默认 {faults.latencyMs}ms 网络延迟），页面里这份只是<strong>客户端缓存副本</strong>。发布时先秒出（乐观更新），随后 <code>invalidateQueries</code> 重新拉取对齐真相；打开下方故障开关即可实时观察 <code>error</code> 态与乐观回滚！
          </p>
        </div>
        <span className="status-badge" data-status={postsQuery.status}>
          status: {postsQuery.status}
        </span>
      </div>

      <div className="fault-panel">
        <label className="switch-label">
          <input
            type="checkbox"
            checked={faults.failFetch}
            onChange={(e) => setFaults((f) => ({ ...f, failFetch: e.target.checked }))}
          />
          <span>列表接口改错（看 error 态）</span>
        </label>
        <label className="switch-label">
          <input
            type="checkbox"
            checked={faults.failSubmit}
            onChange={(e) => setFaults((f) => ({ ...f, failSubmit: e.target.checked }))}
          />
          <span>提交接口改错（看乐观回滚）</span>
        </label>
        <label className="latency-label">
          <span>模拟延迟：{faults.latencyMs}ms</span>
          <input
            type="range"
            min={150}
            max={1500}
            step={50}
            value={faults.latencyMs}
            onChange={(e) => setFaults((f) => ({ ...f, latencyMs: Number(e.target.value) }))}
          />
        </label>
        <div className="toolbar-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => postsQuery.refetch()}
            disabled={postsQuery.isFetching}
          >
            <RefreshCw size={14} className={postsQuery.isFetching ? 'spin' : ''} /> 手动重拉
          </button>
          <button type="button" className="btn-secondary" onClick={handleResetRemote}>
            <RotateCcw size={14} /> 重置后台
          </button>
        </div>
      </div>

      <form className="quick-publish-card" onSubmit={handleCreate}>
        <h4>发布一篇文章（useMutation 乐观更新四步演示）</h4>
        <div className="quick-grid">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="文章标题（例如：乐观更新回滚实测）"
          />
          <select value={category} onChange={(e) => setCategory(e.target.value as Category)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="这条将通过模拟 POST 创建并落进后台存储；如果勾选“提交接口改错”，会先秒出再回滚…"
        />
        <div className="quick-footer">
          <span className="muted-note">
            queryKey: <code>{JSON.stringify(activeQueryKey)}</code>
          </span>
          <button type="submit" className="btn-primary" disabled={createMutation.isPending}>
            <Send size={14} /> {createMutation.isPending ? '同步后台中…' : '立即发布（乐观更新）'}
          </button>
        </div>
      </form>

      {toast && (
        <div className={`toast-bar ${toast.kind === 'err' ? 'toast-err' : 'toast-ok'}`}>
          {toast.kind === 'err' ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="remote-list-wrap">
        {postsQuery.isPending && (
          <div className="state-box">
            <Loader2 size={22} className="spin" />
            <span>加载中…（pending）正在请求模拟后台 /posts</span>
          </div>
        )}

        {postsQuery.isError && (
          <div className="state-box state-error">
            <AlertTriangle size={22} />
            <div>
              <strong>出错了：{postsQuery.error.message}</strong>
              <p>取消勾选“列表接口改错”后点击“手动重拉”即可恢复 success 状态。</p>
            </div>
          </div>
        )}

        {postsQuery.isSuccess && (
          <div className="remote-cards">
            {postsQuery.data.map((post) => (
              <article
                key={post.id}
                className={`remote-card ${post.optimistic ? 'optimistic-card' : ''}`}
              >
                <div className="post-meta">
                  <span className="tag">{post.category}</span>
                  <span>{post.createdAt}</span>
                  {post.optimistic && <span className="opt-pill">乐观插入 · 等待后台确认</span>}
                </div>
                <h4>{post.title}</h4>
                <p>{post.content}</p>
                <div className="post-footer">
                  <span className="muted-note">ID: {post.id}</span>
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={() => deleteMutation.mutate(post.id)}
                    title="乐观删除"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
