// 收藏夹书签 - 前端展示类型（已去除数据库依赖）
export interface Bookmark {
  id: number;
  url: string;
  title: string;
  description: string;
  summary: string;
  category: string;
  // 数据库里是 JSON 字符串，前端解析后是数组
  tags: string;
  domain: string;
  status: string;
  createdAt: number;
}

// 前端实际使用的类型
export type BookmarkView = Omit<Bookmark, "tags"> & { tags: string[] };
