import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles, TrendingUp, Tag, Layers, Lightbulb } from "lucide-react";

interface InsightsResponse {
  total: number;
  categories: Array<{ name: string; count: number }>;
  topTags: Array<{ name: string; count: number }>;
  overview: string;
  themes: Array<{ name: string; description: string; count: number }>;
  recommendations: string[];
}

export default function Insights() {
  const { data, isLoading } = useQuery<InsightsResponse>({
    queryKey: ["/api/insights"],
    staleTime: 30_000,
  });

  if (isLoading || !data) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <div className="grid sm:grid-cols-2 gap-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  const max = Math.max(1, ...data.categories.map((c) => c.count));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <h1 className="text-xl font-semibold tracking-tight">AI 整理报告</h1>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          基于你的 {data.total} 条收藏，AI 自动归纳出兴趣方向与主题。
        </p>
      </div>

      {/* 概览 */}
      <Card className="p-5 bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
        <div className="flex items-start gap-3">
          <div className="h-8 w-8 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <TrendingUp className="h-4 w-4" />
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-semibold mb-1.5">总体洞察</h2>
            <p className="text-sm leading-relaxed text-foreground/90" data-testid="text-overview">
              {data.overview}
            </p>
          </div>
        </div>
      </Card>

      {/* 主题聚合 */}
      {data.themes.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Layers className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold">主题聚合</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {data.themes.map((t) => (
              <Card key={t.name} className="p-4" data-testid={`card-theme-${t.name}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <h3 className="text-sm font-semibold">{t.name}</h3>
                  <span className="text-xs text-muted-foreground tabular-nums">{t.count} 条</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{t.description}</p>
              </Card>
            ))}
          </div>
        </section>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {/* 分类分布 */}
        {data.categories.length > 0 && (
          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3">分类分布</h2>
            <div className="space-y-2.5">
              {data.categories.map((c) => (
                <div key={c.name} data-testid={`row-category-${c.name}`}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium">{c.name}</span>
                    <span className="text-muted-foreground tabular-nums">{c.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${(c.count / max) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* 热门标签 */}
        {data.topTags.length > 0 && (
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <Tag className="h-3.5 w-3.5 text-muted-foreground" />
              <h2 className="text-sm font-semibold">高频标签</h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {data.topTags.map((t) => (
                <span
                  key={t.name}
                  className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-secondary"
                  data-testid={`tag-${t.name}`}
                  style={{ fontSize: `${Math.min(15, 12 + t.count)}px` }}
                >
                  #{t.name}
                  <span className="text-[10px] text-muted-foreground">{t.count}</span>
                </span>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* AI 建议 */}
      {data.recommendations.length > 0 && (
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">下一步建议</h2>
          </div>
          <ul className="space-y-2">
            {data.recommendations.map((r, i) => (
              <li
                key={i}
                className="text-sm flex items-start gap-2 leading-relaxed"
                data-testid={`recommendation-${i}`}
              >
                <span className="h-5 w-5 rounded-full bg-primary/10 text-primary text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {i + 1}
                </span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {data.total === 0 && (
        <Card className="p-10 border-dashed text-center">
          <Sparkles className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">添加几条收藏后，AI 就能在这里给你生成洞察报告。</p>
        </Card>
      )}
    </div>
  );
}
