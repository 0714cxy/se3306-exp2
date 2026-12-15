import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  buildSummary,
  Category,
  formatNow,
  INITIAL_ZUSTAND_POSTS,
  Post,
} from '../types';

interface BlogState {
  posts: Post[];
  selectedCategory: '全部' | Category;
  searchQuery: string;
  selectedId: string | null;
  bannerNote: string;
  setCategory: (category: '全部' | Category) => void;
  setSearchQuery: (q: string) => void;
  selectPost: (id: string | null) => void;
  setBannerNote: (note: string) => void;
  addPost: (input: { title: string; category: Category; summary: string; content: string }) => Post;
  updatePost: (
    id: string,
    input: { title: string; category: Category; summary: string; content: string },
  ) => void;
  deletePost: (id: string) => void;
  likePost: (id: string) => void;
  resetStore: () => void;
}

export const useBlogStore = create<BlogState>()(
  persist(
    (set) => ({
      posts: INITIAL_ZUSTAND_POSTS,
      selectedCategory: '全部',
      searchQuery: '',
      selectedId: INITIAL_ZUSTAND_POSTS[0].id,
      bannerNote: 'selector 精确订阅：修改本条公告只会重渲染订阅 bannerNote 的组件',
      setCategory: (selectedCategory) => set({ selectedCategory }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      selectPost: (selectedId) => set({ selectedId }),
      setBannerNote: (bannerNote) => set({ bannerNote }),
      addPost: ({ title, category, summary, content }) => {
        const created: Post = {
          id: `zustand-${Date.now()}`,
          title: title.trim(),
          category,
          summary: buildSummary(summary, content),
          content: content.trim(),
          createdAt: formatNow(),
          likes: 0,
          source: 'zustand',
        };
        set((state) => ({
          posts: [created, ...state.posts],
          selectedId: created.id,
        }));
        return created;
      },
      updatePost: (id, { title, category, summary, content }) =>
        set((state) => ({
          posts: state.posts.map((post) =>
            post.id === id
              ? {
                  ...post,
                  title: title.trim(),
                  category,
                  summary: buildSummary(summary, content),
                  content: content.trim(),
                }
              : post,
          ),
        })),
      deletePost: (id) =>
        set((state) => {
          const next = state.posts.filter((p) => p.id !== id);
          return {
            posts: next,
            selectedId: state.selectedId === id ? (next[0]?.id ?? null) : state.selectedId,
          };
        }),
      likePost: (id) =>
        set((state) => ({
          posts: state.posts.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p)),
        })),
      resetStore: () =>
        set({
          posts: INITIAL_ZUSTAND_POSTS,
          selectedCategory: '全部',
          searchQuery: '',
          selectedId: INITIAL_ZUSTAND_POSTS[0].id,
          bannerNote: 'selector 精确订阅：修改本条公告只会重渲染订阅 bannerNote 的组件',
        }),
    }),
    {
      name: 'se3306-exp2-zustand-blog',
      partialize: (state) => ({
        posts: state.posts,
        bannerNote: state.bannerNote,
      }),
    },
  ),
);
