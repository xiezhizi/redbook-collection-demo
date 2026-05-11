import { useMemo, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { BookmarkView } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Plus,
  Search,
  ExternalLink,
  Trash2,
  RotateCw,
  Loader2,
  Sparkles,
  AlertCircle,
  Bookmark as BookmarkIcon,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ALL = "全部";

export default function Library() {
  const { toast } = useToast();
  const [url, setUrl] = useState("");
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>(ALL);

  const { data: bookmarks = [], isLoading } = useQuery<BookmarkView[]>({
    queryKey: ["/api/bookmarks"],
    refetchInterval: (q) => {
      const items = (q.state.data as BookmarkView[] | undefined) ?? [];
      return items.some((b) => b.status === "pending") ? 2000 : false;
    },
  });

  const addMutation = useMutation({
    mutationFn: async (newUrl: string) => {
      const res = await apiRequest("POST", "/api/bookmarks", { url: newUrl });
      return res.json();
    },
    onSuccess: () => {
      setUrl("");
      queryClient.invalidateQueries({ queryKey: ["/api/bookmarks"] });
      toast({ title: "已添加", description: "AI 正在分析这条收藏…" });
    },
    onError: (e: Error) => {
      // 解析错误信息：后端 demo 模式会返回 403 + {error, demo:true}
      const msg = e.message || "";
      const isDemo = msg.includes("演示版") || msg.includes("403");
      toast({
        title: isDemo ? "演示版限制" : "添加失败",
        description: isDemo
          ? "这是 SmartMarks 演示页面，使用预先生成的 AI 示例数据，无法实时分析新链接。"
          : msg,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/bookmarks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookmarks"] });
    },
  });

  const reanalyzeMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("POST", `/api/bookmarks/${id}/reanalyze`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookmarks"] });
      toast({ title: "重新分析中", description: "AI 正在再次整理这条收藏…" });
    },
  });

  // 分类统计
  const categories = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of bookmarks) counts[b.category] = (counts[b.category] || 0) + 1;
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [bookmarks]);

  // 过滤
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookmarks.filter((b) => {
      if (activeCategory !== ALL && b.category !== activeCategory) return false;
      if (!q) return true;
      const hay = [b.title, b.summary, b.description, b.url, b.domain, b.category, ...b.tags]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [bookmarks, query, activeCategory]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = url.trim();
    if (!v) return;
    addMutation.mutate(v);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Hero 添加区 */}
      <div className="mb-8">
        <h1 className="text-xl font-semibold tracking-tight">收藏库</h1>
        <p className="text-sm text-muted-foreground mt-1">
          粘贴一条链接，AI 会自动抓取内容、生成摘要、打标签并归类。
        </p>

        <form onSubmit={onSubmit} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="粘贴网址，例如 https://example.com/article"
              className="pl-9 h-10"
              data-testid="input-url"
              disabled={addMutation.isPending}
            />
            <Plus className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
          <Button
            type="submit"
            disabled={addMutation.isPending || !url.trim()}
            data-testid="button-add-bookmark"
            className="h-10"
          >
            {addMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                添加中
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-1.5" />
                AI 添加
              </>
            )}
          </Button>
        </form>
      </div>

      {/* 搜索 + 分类 */}
      <div className="mb-5 flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索标题、摘要、标签…"
            className="pl-9 h-9"
            data-testid="input-search"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <CategoryChip
            label={ALL}
            count={bookmarks.length}
            active={activeCategory === ALL}
            onClick={() => setActiveCategory(ALL)}
          />
          {categories.map(([name, count]) => (
            <CategoryChip
              key={name}
              label={name}
              count={count}
              active={activeCategory === name}
              onClick={() => setActiveCategory(name)}
            />
          ))}
        </div>
      </div>

      {/* 列表 */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-36 w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState hasAny={bookmarks.length > 0} />
      ) : (
        <div className="grid sm:grid-cols-2 gap-3" data-testid="grid-bookmarks">
          {filtered.map((b) => (
            <BookmarkCard
              key={b.id}
              item={b}
              onDelete={() => deleteMutation.mutate(b.id)}
              onReanalyze={() => reanalyzeMutation.mutate(b.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={`button-category-${label}`}
      className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full text-xs font-medium border transition-colors hover-elevate active-elevate-2 ${
        active
          ? "bg-primary text-primary-foreground border-primary"
          : "bg-card text-foreground border-border"
      }`}
    >
      {label}
      <span className={`text-[10px] ${active ? "opacity-80" : "text-muted-foreground"}`}>
        {count}
      </span>
    </button>
  );
}

function BookmarkCard({
  item,
  onDelete,
  onReanalyze,
}: {
  item: BookmarkView;
  onDelete: () => void;
  onReanalyze: () => void;
}) {
  const isPending = item.status === "pending";
  const isFailed = item.status === "failed";

  return (
    <Card className="p-4 flex flex-col gap-3 group" data-testid={`card-bookmark-${item.id}`}>
      <div className="flex items-start justify-between gap-2">
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className="flex-1 min-w-0"
          data-testid={`link-bookmark-${item.id}`}
        >
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <FavIcon domain={item.domain} />
            <span className="truncate">{item.domain}</span>
          </div>
          <h3 className="text-sm font-semibold leading-snug line-clamp-2 group-hover:text-primary transition-colors">
            {item.title}
          </h3>
        </a>
        <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={onReanalyze}
            title="重新分析"
            data-testid={`button-reanalyze-${item.id}`}
          >
            <RotateCw className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
            onClick={onDelete}
            title="删除"
            data-testid={`button-delete-${item.id}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="h-7 w-7 inline-flex items-center justify-center rounded-md hover-elevate text-muted-foreground"
            title="打开"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {isPending ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground" data-testid={`status-pending-${item.id}`}>
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          AI 正在分析这条收藏…
        </div>
      ) : isFailed ? (
        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <AlertCircle className="h-3.5 w-3.5 text-destructive mt-0.5 shrink-0" />
          <span>AI 分析失败，可点击重试图标再试一次。</span>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3" data-testid={`text-summary-${item.id}`}>
          {item.summary || item.description || "（无摘要）"}
        </p>
      )}

      <div className="flex items-center justify-between gap-2 mt-auto pt-1">
        <div className="flex flex-wrap items-center gap-1">
          {!isPending && (
            <Badge variant="secondary" className="text-[10px] h-5 px-1.5 font-medium">
              {item.category}
            </Badge>
          )}
          {item.tags.slice(0, 3).map((t) => (
            <span
              key={t}
              className="text-[10px] text-muted-foreground px-1.5 py-0.5 rounded bg-muted"
            >
              #{t}
            </span>
          ))}
        </div>
      </div>
    </Card>
  );
}

function FavIcon({ domain }: { domain: string }) {
  if (!domain) return <BookmarkIcon className="h-3 w-3 text-muted-foreground" />;
  return (
    <img
      src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
      alt=""
      className="h-3.5 w-3.5 rounded-sm"
      onError={(e) => {
        (e.currentTarget as HTMLImageElement).style.display = "none";
      }}
    />
  );
}

function EmptyState({ hasAny }: { hasAny: boolean }) {
  return (
    <div className="border border-dashed border-border rounded-lg py-16 px-6 text-center" data-testid="empty-state">
      <div className="mx-auto h-10 w-10 rounded-full bg-secondary flex items-center justify-center mb-3">
        <BookmarkIcon className="h-5 w-5 text-muted-foreground" />
      </div>
      <h3 className="text-sm font-semibold">{hasAny ? "没有匹配的收藏" : "还没有收藏"}</h3>
      <p className="text-xs text-muted-foreground mt-1">
        {hasAny ? "试试更换分类或修改搜索关键词。" : "在上方粘贴一条链接，让 AI 帮你整理。"}
      </p>
    </div>
  );
}
