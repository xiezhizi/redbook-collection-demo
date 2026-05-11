# SmartMarks · AI 智能收藏夹（演示版）

基于 Vite + React + TypeScript + Tailwind + shadcn/ui 的纯前端演示应用。展示一个使用 AI 自动归纳整理收藏夹的产品形态，内置 16 条预先生成的 AI 分析示例数据。

## 本地开发

```bash
npm install
npm run dev      # 启动开发服务器
npm run build    # 生产构建，输出到 dist/
npm run preview  # 预览构建产物
```

## 部署到 Vercel

这是一个标准的 Vite 项目，可以被 Vercel 自动识别：

1. 把这个目录推到 GitHub 仓库
2. 在 [vercel.com](https://vercel.com) 点击 **New Project**，选择该仓库
3. Vercel 会自动检测：
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
4. 点击 **Deploy** 即可

无需任何环境变量。

## 项目结构

```
.
├── index.html              # Vite 入口 HTML
├── src/
│   ├── main.tsx            # 应用入口
│   ├── App.tsx             # 路由 + 主壳
│   ├── pages/              # 页面组件
│   ├── components/         # UI 组件 (shadcn/ui)
│   ├── lib/queryClient.ts  # 前端模拟的 API 层
│   ├── data/demo-data.json # 预先生成的演示数据
│   └── index.css           # 设计系统 (Tailwind tokens)
├── shared/schema.ts        # 共享 TypeScript 类型
├── vite.config.ts
├── tailwind.config.ts
└── package.json
```

## 关于"演示版"

这是一个静态 demo：

- 16 条收藏的标题、摘要、分类、标签均由 GPT-5 预先生成
- AI 洞察报告（主题聚合、建议）同样为预生成数据
- "添加新链接"按钮会提示这是演示版（无后端可调用 LLM）
- 删除收藏是会话级的（刷新页面恢复）

若希望接上真实 AI 后端，可在 `src/lib/queryClient.ts` 把 `handle()` 改为真实的 `fetch()` 调用即可。
