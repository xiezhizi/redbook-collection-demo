import { useEffect, useState } from "react";
import { Switch, Route, Router, Link, useLocation } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Library from "@/pages/library";
import Insights from "@/pages/insights";
import { Bookmark, Sparkles, Moon, Sun, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }, [theme]);

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      data-testid="button-theme-toggle"
      aria-label="切换主题"
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 group" data-testid="link-home">
      <div className="h-8 w-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-label="SmartMarks logo">
          <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
          <path d="M9 9l2.5 2.5L15 8" />
        </svg>
      </div>
      <span className="font-semibold text-base tracking-tight">SmartMarks</span>
    </Link>
  );
}

function NavLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  const [location] = useLocation();
  const active = location === href || (href !== "/" && location.startsWith(href));
  return (
    <Link href={href} data-testid={`link-nav-${href.replace(/\//g, "") || "home"}`}>
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium hover-elevate active-elevate-2 transition-colors ${
          active ? "bg-secondary text-foreground" : "text-muted-foreground"
        }`}
      >
        {icon}
        {children}
      </span>
    </Link>
  );
}

function DemoBanner() {
  const { data } = useQuery<{ demo: boolean }>({ queryKey: ["/api/meta"] });
  const [dismissed, setDismissed] = useState(false);
  if (!data?.demo || dismissed) return null;
  return (
    <div className="border-b border-primary/20 bg-primary/5 text-foreground" data-testid="banner-demo">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 text-xs sm:text-sm">
        <Info className="h-4 w-4 text-primary shrink-0" />
        <span className="flex-1">
          <span className="font-medium text-primary">演示版</span>
          <span className="text-muted-foreground">　这是 SmartMarks 的展示页面，使用 16 条预先生成的 AI 分析示例。新链接添加功能在演示版中不可用。</span>
        </span>
        <button
          onClick={() => setDismissed(true)}
          className="text-muted-foreground hover:text-foreground text-xs px-2 py-0.5 rounded hover-elevate"
          data-testid="button-dismiss-banner"
          aria-label="关闭提示"
        >
          关闭
        </button>
      </div>
    </div>
  );
}

function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Logo />
            <nav className="hidden sm:flex items-center gap-1">
              <NavLink href="/" icon={<Bookmark className="h-3.5 w-3.5" />}>收藏库</NavLink>
              <NavLink href="/insights" icon={<Sparkles className="h-3.5 w-3.5" />}>AI 洞察</NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>
        <nav className="sm:hidden border-t border-border px-4 py-1.5 flex items-center gap-1">
          <NavLink href="/" icon={<Bookmark className="h-3.5 w-3.5" />}>收藏库</NavLink>
          <NavLink href="/insights" icon={<Sparkles className="h-3.5 w-3.5" />}>AI 洞察</NavLink>
        </nav>
      </header>
      <DemoBanner />
      <main className="flex-1 w-full">{children}</main>
      <footer className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        SmartMarks · 由 AI 帮你整理收藏夹
      </footer>
    </div>
  );
}

function AppRouter() {
  return (
    <AppShell>
      <Switch>
        <Route path="/" component={Library} />
        <Route path="/insights" component={Insights} />
        <Route component={NotFound} />
      </Switch>
    </AppShell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router hook={useHashLocation}>
          <AppRouter />
        </Router>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
