import { QueryClient, QueryFunction } from "@tanstack/react-query";
import demoData from "@/data/demo-data.json";
import type { BookmarkView } from "@shared/schema";

// 纯前端 demo：用内存数据模拟后端 API
interface DemoBookmark {
  id: number;
  url: string;
  title: string;
  description: string;
  domain: string;
  summary: string;
  category: string;
  tags: string[];
  status: string;
  createdAt: number;
}

interface InsightsData {
  total: number;
  categories: Array<{ name: string; count: number }>;
  topTags: Array<{ name: string; count: number }>;
  overview: string;
  themes: Array<{ name: string; description: string; count: number }>;
  recommendations: string[];
}

const initialBookmarks: DemoBookmark[] = (demoData as any).bookmarks.map((b: any) => ({ ...b }));
const baseInsights: InsightsData = (demoData as any).insights;

// 会话级内存状态
let bookmarks: DemoBookmark[] = initialBookmarks.map((b) => ({ ...b }));

function toView(b: DemoBookmark): BookmarkView {
  return {
    id: b.id,
    url: b.url,
    title: b.title,
    description: b.description,
    summary: b.summary,
    category: b.category,
    tags: b.tags,
    domain: b.domain,
    status: b.status,
    createdAt: b.createdAt,
  } as BookmarkView;
}

function computeInsights(): InsightsData {
  const ready = bookmarks.filter((b) => b.status === "ready");
  const byCategory: Record<string, number> = {};
  const byTag: Record<string, number> = {};
  for (const b of ready) {
    byCategory[b.category] = (byCategory[b.category] || 0) + 1;
    for (const t of b.tags) byTag[t] = (byTag[t] || 0) + 1;
  }
  const categories = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));
  const topTags = Object.entries(byTag)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([name, count]) => ({ name, count }));
  return {
    total: ready.length,
    categories,
    topTags,
    overview: baseInsights.overview,
    themes: baseInsights.themes,
    recommendations: baseInsights.recommendations,
  };
}

// 路由模拟器
function handle(method: string, url: string, body?: any): { status: number; data: any } {
  // GET /api/bookmarks
  if (method === "GET" && url === "/api/bookmarks") {
    return { status: 200, data: bookmarks.map(toView) };
  }
  // GET /api/bookmarks/:id
  const detail = url.match(/^\/api\/bookmarks\/(\d+)$/);
  if (method === "GET" && detail) {
    const id = Number(detail[1]);
    const b = bookmarks.find((x) => x.id === id);
    if (!b) return { status: 404, data: { error: "未找到该收藏" } };
    return { status: 200, data: toView(b) };
  }
  // POST /api/bookmarks（演示版禁用）
  if (method === "POST" && url === "/api/bookmarks") {
    return {
      status: 403,
      data: {
        error: "这是演示版，不能添加新链接。",
        demo: true,
      },
    };
  }
  // POST /api/bookmarks/:id/reanalyze
  if (method === "POST" && /^\/api\/bookmarks\/\d+\/reanalyze$/.test(url)) {
    return { status: 403, data: { error: "演示版不支持重新分析", demo: true } };
  }
  // DELETE /api/bookmarks/:id（会话级）
  const del = url.match(/^\/api\/bookmarks\/(\d+)$/);
  if (method === "DELETE" && del) {
    const id = Number(del[1]);
    bookmarks = bookmarks.filter((b) => b.id !== id);
    return { status: 200, data: { ok: true } };
  }
  // GET /api/insights
  if (method === "GET" && url === "/api/insights") {
    return { status: 200, data: computeInsights() };
  }
  // POST /api/demo/reset
  if (method === "POST" && url === "/api/demo/reset") {
    bookmarks = initialBookmarks.map((b) => ({ ...b }));
    return { status: 200, data: { ok: true } };
  }
  // GET /api/meta
  if (method === "GET" && url === "/api/meta") {
    return { status: 200, data: { demo: true } };
  }
  return { status: 404, data: { error: "Not Found" } };
}

// Response 包装：保持 fetch-like 接口，让现有调用方不用改
function makeResponse(status: number, data: any): Response {
  const body = JSON.stringify(data);
  return new Response(body, {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.clone().text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  // 模拟一点点延迟，让 loading 状态自然
  await new Promise((r) => setTimeout(r, 80));
  const { status, data: respData } = handle(method, url, data);
  const res = makeResponse(status, respData);
  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    await new Promise((r) => setTimeout(r, 80));
    const url = queryKey.join("/");
    const { status, data } = handle("GET", url);
    if (unauthorizedBehavior === "returnNull" && status === 401) {
      return null;
    }
    if (status >= 400) {
      throw new Error(`${status}: ${JSON.stringify(data)}`);
    }
    return data;
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
