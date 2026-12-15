import { useMemo, useState } from 'react';
import { Heart, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useRenderCount } from '../hooks/useRenderCount';
import {
  buildSummary,
  CATEGORIES,
  Category,
  formatNow,
  INITIAL_LOCAL_POSTS,
  Post,
} from '../types';
import { PostEditorModal } from './PostEditorModal';

interface CategorySidebarProps {
  counts: Record<string, number>;
  active: '全部' | Category;
  onChange: (cat: '全部' | Category) => void;
}

function CategorySidebar({ counts, active, onChange }: CategorySidebarProps) {
  const renders = useRenderCount();
  return (
    <div className="panel-card">
      <div className="panel-head">
        <span>分类筛选（props 下传）</span>
        <span className="render-pill">render #{renders}</span>
      </div>
      <div className="chip-group">
        {(['全部', ...CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            className={`chip ${active === cat ? 'chip-active' : ''}`}
            onClick={() => onChange(cat)}
          >
            <span>{cat}</span>
            <span className="chip-count">{counts[cat] ?? 0}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function LocalBlogTab() {
  const parentRenders = useRenderCount();
  const [posts, setPosts, resetPosts] = useLocalStorage<Post[]>(
    'se3306-exp2-local-posts',
    INITIAL_LOCAL_POSTS,
  );
  const [category, setCategory] = useState<'全部' | Category>('全部');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(INITIAL_LOCAL_POSTS[0].id);
  const [editing, setEditing] = useState<Post | null | 'new'>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = { 全部: posts.length };
    for (const c of CATEGORIES) {
      map[c] = posts.filter((p) => p.category === c).length;
    }
    return map;
  }, [posts]);

  const filtered = useMemo(() => {
    const kw = query.trim().toLowerCase();
    return posts.filter((p) => {
      const catOk = category === '全部' || p.category === category;
      const kwOk =
        !kw ||
        p.title.toLowerCase().includes(kw) ||
        p.summary.toLowerCase().includes(kw) ||
        p.content.toLowerCase().includes(kw);
      return catOk && kwOk;
    });
  }, [posts, category, query]);

  const currentPost = filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? null;

  const handleSave = (data: {
    title: string;
    category: Category;
    summary: string;
    content: string;
  }) => {
    if (editing === 'new') {
      const created: Post = {
        id: `local-${Date.now()}`,
        title: data.title.trim(),
        category: data.category,
        summary: buildSummary(data.summary, data.content),
        content: data.content.trim(),
        createdAt: formatNow(),
        likes: 0,
        source: 'local',
      };
      setPosts((prev) => [created, ...prev]);
      setSelectedId(created.id);
    } else if (editing) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === editing.id
            ? {
                ...p,
                title: data.title.trim(),
                category: data.category,
                summary: buildSummary(data.summary, data.content),
                content: data.content.trim(),
              }
            : p,
        ),
      );
    }
    setEditing(null);
  };

  const handleDelete = (id: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleLike = (id: string) => {
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p)));
  };

  return (
    <section className="tab-section">
      <div className="explain-banner">
        <div>
          <strong>本地博客 · useState + useLocalStorage + 状态提升</strong>
          <p>
            <code>posts</code> 存在本层组件并自动写入 <code>localStorage</code>（F5 刷新不丢）；分类、搜索词与当前文章 id 均在本层维护，通过 <code>props</code> 向下分发给子组件。注意观察右侧 <code>render #</code> 徽标：父层状态变化时子组件会随子树重渲染。
          </p>
        </div>
        <span className="render-pill">父容器 render #{parentRenders}</span>
      </div>

      <div className="toolbar-row">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索标题、摘要或正文…"
          />
        </div>
        <div className="toolbar-actions">
          <button type="button" className="btn-secondary" onClick={resetPosts}>
            <RotateCcw size={15} /> 重置示例
          </button>
          <button type="button" className="btn-primary" onClick={() => setEditing('new')}>
            <Plus size={16} /> 写文章
          </button>
        </div>
      </div>

      <CategorySidebar counts={counts} active={category} onChange={setCategory} />

      <div className="blog-grid">
        <div className="post-list">
          {filtered.length === 0 ? (
            <div className="empty-box">还没有匹配的文章，点击右上角写下第一篇吧。</div>
          ) : (
            filtered.map((post) => (
              <article
                key={post.id}
                className={`post-item ${currentPost?.id === post.id ? 'post-item-active' : ''}`}
                onClick={() => setSelectedId(post.id)}
              >
                <div className="post-meta">
                  <span className="tag">{post.category}</span>
                  <span>{post.createdAt}</span>
                </div>
                <h4>{post.title}</h4>
                <p>{post.summary}</p>
                <div className="post-footer">
                  <span>赞 {post.likes}</span>
                  <div className="item-btns" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="icon-btn"
                      title="点赞"
                      onClick={() => handleLike(post.id)}
                    >
                      <Heart size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      title="编辑"
                      onClick={() => setEditing(post)}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      title="删除"
                      onClick={() => handleDelete(post.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        <div className="post-detail">
          {currentPost ? (
            <>
              <div className="detail-meta">
                <span className="tag">{currentPost.category}</span>
                <span>{currentPost.createdAt}</span>
                <span>存储键：se3306-exp2-local-posts</span>
              </div>
              <h3>{currentPost.title}</h3>
              <p className="detail-summary">{currentPost.summary}</p>
              <div className="detail-body">{currentPost.content}</div>
              <div className="detail-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => handleLike(currentPost.id)}
                >
                  <Heart size={15} /> 点赞 ({currentPost.likes})
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditing(currentPost)}
                >
                  <Pencil size={15} /> 编辑文章
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => handleDelete(currentPost.id)}
                >
                  <Trash2 size={15} /> 删除
                </button>
              </div>
            </>
          ) : (
            <div className="empty-box">选择左侧文章查看详情。</div>
          )}
        </div>
      </div>

      {editing !== null && (
        <PostEditorModal
          initial={editing === 'new' ? null : editing}
          onCancel={() => setEditing(null)}
          onSubmit={handleSave}
        />
      )}
    </section>
  );
}
