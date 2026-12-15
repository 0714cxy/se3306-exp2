import { useState } from 'react';
import { Heart, Pencil, Plus, RotateCcw, Search, Sparkles, Trash2 } from 'lucide-react';
import { useRenderCount } from '../hooks/useRenderCount';
import { useBlogStore } from '../store/useBlogStore';
import { CATEGORIES, Post } from '../types';
import { PostEditorModal } from './PostEditorModal';

function BannerNoteBox() {
  const renders = useRenderCount();
  const bannerNote = useBlogStore((s) => s.bannerNote);
  const setBannerNote = useBlogStore((s) => s.setBannerNote);

  return (
    <div className="panel-card">
      <div className="panel-head">
        <span>
          <Sparkles size={14} /> 独立切片组件（仅订阅 <code>bannerNote</code>）
        </span>
        <span className="render-pill">Banner render #{renders}</span>
      </div>
      <div className="inline-input-row">
        <input
          type="text"
          value={bannerNote}
          onChange={(e) => setBannerNote(e.target.value)}
          placeholder="输入任意公告文字，观察下方文章列表的 render 次数不会增加…"
        />
      </div>
    </div>
  );
}

function ZustandCategoryBar() {
  const renders = useRenderCount();
  const posts = useBlogStore((s) => s.posts);
  const selectedCategory = useBlogStore((s) => s.selectedCategory);
  const setCategory = useBlogStore((s) => s.setCategory);

  const counts: Record<string, number> = { 全部: posts.length };
  for (const c of CATEGORIES) {
    counts[c] = posts.filter((p) => p.category === c).length;
  }

  return (
    <div className="panel-card">
      <div className="panel-head">
        <span>分类切片（直接用 Zustand selector，零 props 透传）</span>
        <span className="render-pill">Category render #{renders}</span>
      </div>
      <div className="chip-group">
        {(['全部', ...CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            className={`chip ${selectedCategory === cat ? 'chip-active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            <span>{cat}</span>
            <span className="chip-count">{counts[cat] ?? 0}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ZustandArticleWorkspace({ onEdit }: { onEdit: (post: Post) => void }) {
  const renders = useRenderCount();
  const posts = useBlogStore((s) => s.posts);
  const selectedCategory = useBlogStore((s) => s.selectedCategory);
  const searchQuery = useBlogStore((s) => s.searchQuery);
  const selectedId = useBlogStore((s) => s.selectedId);
  const selectPost = useBlogStore((s) => s.selectPost);
  const likePost = useBlogStore((s) => s.likePost);
  const deletePost = useBlogStore((s) => s.deletePost);

  const kw = searchQuery.trim().toLowerCase();
  const filtered = posts.filter((p) => {
    const catOk = selectedCategory === '全部' || p.category === selectedCategory;
    const kwOk =
      !kw ||
      p.title.toLowerCase().includes(kw) ||
      p.summary.toLowerCase().includes(kw) ||
      p.content.toLowerCase().includes(kw);
    return catOk && kwOk;
  });

  const currentPost = filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? null;

  return (
    <>
      <div className="sub-render-bar">
        <span>文章列表工作区（不订阅 <code>bannerNote</code> —— 修改上方公告时此处保持静止）</span>
        <span className="render-pill">Workspace render #{renders}</span>
      </div>
      <div className="blog-grid">
        <div className="post-list">
          {filtered.length === 0 ? (
            <div className="empty-box">暂无符合条件的全局博客文章。</div>
          ) : (
            filtered.map((post) => (
              <article
                key={post.id}
                className={`post-item ${currentPost?.id === post.id ? 'post-item-active' : ''}`}
                onClick={() => selectPost(post.id)}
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
                    <button type="button" className="icon-btn" onClick={() => likePost(post.id)}>
                      <Heart size={14} />
                    </button>
                    <button type="button" className="icon-btn" onClick={() => onEdit(post)}>
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={() => deletePost(post.id)}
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
                <span>Zustand persist: se3306-exp2-zustand-blog</span>
              </div>
              <h3>{currentPost.title}</h3>
              <p className="detail-summary">{currentPost.summary}</p>
              <div className="detail-body">{currentPost.content}</div>
              <div className="detail-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => likePost(currentPost.id)}
                >
                  <Heart size={15} /> 点赞 ({currentPost.likes})
                </button>
                <button type="button" className="btn-secondary" onClick={() => onEdit(currentPost)}>
                  <Pencil size={15} /> 编辑文章
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => deletePost(currentPost.id)}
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
    </>
  );
}

export function GlobalBlogTab() {
  const searchQuery = useBlogStore((s) => s.searchQuery);
  const setSearchQuery = useBlogStore((s) => s.setSearchQuery);
  const addPost = useBlogStore((s) => s.addPost);
  const updatePost = useBlogStore((s) => s.updatePost);
  const resetStore = useBlogStore((s) => s.resetStore);

  const [editing, setEditing] = useState<Post | null | 'new'>(null);

  return (
    <section className="tab-section">
      <div className="explain-banner">
        <div>
          <strong>全局博客 · Zustand persist + selector 精确订阅</strong>
          <p>
            组件里一行取到状态：<code>useBlogStore(s =&gt; s.posts)</code>。不再层层传递 props；开启 <code>persist</code> 中间件自动读写 <code>localStorage</code>（F5 不丢）。试着修改下面的“独立切片公告”，右侧 <code>Banner render #</code> 递增，而下方 <code>Workspace render #</code> 完全不变！
          </p>
        </div>
      </div>

      <BannerNoteBox />

      <div className="toolbar-row">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="全局 store 搜索过滤…"
          />
        </div>
        <div className="toolbar-actions">
          <button type="button" className="btn-secondary" onClick={resetStore}>
            <RotateCcw size={15} /> 重置 Store
          </button>
          <button type="button" className="btn-primary" onClick={() => setEditing('new')}>
            <Plus size={16} /> 写文章
          </button>
        </div>
      </div>

      <ZustandCategoryBar />
      <ZustandArticleWorkspace onEdit={(post) => setEditing(post)} />

      {editing !== null && (
        <PostEditorModal
          initial={editing === 'new' ? null : editing}
          onCancel={() => setEditing(null)}
          onSubmit={(data) => {
            if (editing === 'new') {
              addPost(data);
            } else {
              updatePost(editing.id, data);
            }
            setEditing(null);
          }}
        />
      )}
    </section>
  );
}
