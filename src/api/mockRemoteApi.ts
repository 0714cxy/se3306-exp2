import { buildSummary, Category, formatNow, INITIAL_REMOTE_POSTS, Post } from '../types';

const REMOTE_DB_KEY = 'se3306-exp2-mock-remote-db';

export interface RemoteFaultConfig {
  failFetch: boolean;
  failSubmit: boolean;
  latencyMs: number;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function loadDb(): Post[] {
  try {
    const raw = window.localStorage.getItem(REMOTE_DB_KEY);
    if (!raw) {
      window.localStorage.setItem(REMOTE_DB_KEY, JSON.stringify(INITIAL_REMOTE_POSTS));
      return INITIAL_REMOTE_POSTS;
    }
    return JSON.parse(raw) as Post[];
  } catch {
    return INITIAL_REMOTE_POSTS;
  }
}

function saveDb(posts: Post[]) {
  try {
    window.localStorage.setItem(REMOTE_DB_KEY, JSON.stringify(posts));
  } catch {
    // ignore storage errors
  }
}

export async function fetchRemotePosts(config: RemoteFaultConfig): Promise<Post[]> {
  await sleep(config.latencyMs);
  if (config.failFetch) {
    throw new Error('列表接口被改错（模拟 Failed to fetch · HTTP 500）');
  }
  return loadDb();
}

export async function createRemotePost(
  input: { title: string; category: Category; summary: string; content: string },
  config: RemoteFaultConfig,
): Promise<Post> {
  await sleep(config.latencyMs + 150);
  if (config.failSubmit) {
    throw new Error('提交接口被改错（模拟 Failed to fetch · 触发乐观回滚）');
  }
  const current = loadDb();
  const created: Post = {
    id: `remote-${Date.now()}`,
    title: input.title.trim(),
    category: input.category,
    summary: buildSummary(input.summary, input.content),
    content: input.content.trim(),
    createdAt: formatNow(),
    likes: 1,
    source: 'remote',
  };
  saveDb([created, ...current]);
  return created;
}

export async function deleteRemotePost(id: string, config: RemoteFaultConfig): Promise<string> {
  await sleep(Math.max(150, config.latencyMs - 100));
  if (config.failSubmit) {
    throw new Error('删除接口异常（模拟回滚）');
  }
  const next = loadDb().filter((p) => p.id !== id);
  saveDb(next);
  return id;
}

export function resetRemoteDb(): Post[] {
  saveDb(INITIAL_REMOTE_POSTS);
  return INITIAL_REMOTE_POSTS;
}
