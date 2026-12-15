import { FormEvent, useState } from 'react';
import { CATEGORIES, Category, Post } from '../types';

interface PostEditorModalProps {
  initial?: Post | null;
  onCancel: () => void;
  onSubmit: (data: { title: string; category: Category; summary: string; content: string }) => void;
}

export function PostEditorModal({ initial, onCancel, onSubmit }: PostEditorModalProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState<Category>(initial?.category ?? '技术');
  const [summary, setSummary] = useState(initial?.summary ?? '');
  const [content, setContent] = useState(initial?.content ?? '');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('请输入文章标题');
      return;
    }
    if (!content.trim()) {
      setError('请输入文章正文内容');
      return;
    }
    onSubmit({ title, category, summary, content });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <h3>{initial ? '编辑文章' : '写文章'}</h3>
          <button type="button" className="btn-ghost" onClick={onCancel}>
            关闭
          </button>
        </div>
        <form className="editor-form" onSubmit={handleSubmit}>
          <label>
            <span>标题 *</span>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="例如：深入理解 Fiber 双缓存机制"
            />
          </label>
          <label>
            <span>分类</span>
            <select value={category} onChange={(e) => setCategory(e.target.value as Category)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>摘要（可留空，列表会自动截取正文前 60 字）</span>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="一句话概括核心观点…"
            />
          </label>
          <label>
            <span>正文 *</span>
            <textarea
              rows={6}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setError('');
              }}
              placeholder="写下你的实验思考与笔记…"
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onCancel}>
              取消
            </button>
            <button type="submit" className="btn-primary">
              {initial ? '保存修改' : '发布文章'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
