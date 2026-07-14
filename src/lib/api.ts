/**
 * API Layer - Mock Implementation
 * ─────────────────────────────────────────────────────────────
 * كل دوال الـ API هنا ترجع Promise مع delay اصطناعي لمحاكاة الشبكة.
 * لاستبدالها بالـ Laravel API الحقيقي لاحقاً، يكفي تغيير الأ implementations
 * إلى استدعاءات axios (الـ instance معلَّق في الأسفل كمرجع).
 */

import type {
  User, Category, Author, Book, Order, Rating,
  DashboardStats, SalesChartPoint, TopBook,
  LoginCredentials, AuthResponse, Period, Paginated,
} from "@/types";
import { delay } from "@/lib/utils";
import * as db from "@/mock/data";

// ============================================================
// Auth
// ============================================================
const AUTH_TOKEN_KEY = "library_admin_token";
const AUTH_USER_KEY = "library_admin_user";

export const authApi = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    await delay(700);
    // محاكاة: الـ admin الافتراضي
    if (credentials.email === "admin@library.com" && credentials.password === "password") {
      const user = db.users.find((u) => u.role === "admin")!;
      const res: AuthResponse = {
        message: "Login successful",
        token: "mock_token_" + btoa(credentials.email) + "_" + Date.now(),
        user,
      };
      localStorage.setItem(AUTH_TOKEN_KEY, res.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(res.user));
      return res;
    }
    // أي مستخدم admin في الـ mock
    const user = db.users.find((u) => u.email === credentials.email && u.role === "admin");
    if (user && credentials.password === "password") {
      const res: AuthResponse = {
        message: "Login successful",
        token: "mock_token_" + Date.now(),
        user,
      };
      localStorage.setItem(AUTH_TOKEN_KEY, res.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(res.user));
      return res;
    }
    throw new Error("بيانات الدخول غير صحيحة أو لا تملك صلاحيات الإدارة");
  },

  async logout(): Promise<void> {
    await delay(200);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  },

  getCurrentUser(): User | null {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  },

  getToken(): string | null {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem(AUTH_TOKEN_KEY);
  },
};

// ============================================================
// Dashboard / Overview
// ============================================================
export const dashboardApi = {
  async stats(): Promise<DashboardStats> {
    await delay(400);
    return { ...db.dashboardStats };
  },

  async salesChart(): Promise<SalesChartPoint[]> {
    await delay(500);
    return [...db.salesChart];
  },

  async topBooks(limit = 5): Promise<TopBook[]> {
    await delay(400);
    return db.topBooks.slice(0, limit);
  },

  async recentOrders(limit = 5): Promise<Order[]> {
    await delay(400);
    return db.orders.slice(0, limit);
  },
};

// ============================================================
// Books
// ============================================================
export interface BookQuery {
  search?: string;
  category_id?: number;
  author_id?: number;
  language?: "arabic" | "english" | "all";
  min_price?: number;
  max_price?: number;
  page?: number;
  per_page?: number;
}

export const booksApi = {
  async list(query: BookQuery = {}): Promise<Paginated<Book>> {
    await delay(450);
    let list = [...db.books];
    if (query.search) {
      const s = query.search.toLowerCase();
      list = list.filter(
        (b) => b.title.toLowerCase().includes(s) || b.isbn.toLowerCase().includes(s),
      );
    }
    if (query.category_id) {
      list = list.filter((b) => b.categories?.some((c) => c.id === query.category_id));
    }
    if (query.author_id) {
      list = list.filter((b) => b.authors?.some((a) => a.id === query.author_id));
    }
    if (query.language && query.language !== "all") {
      list = list.filter((b) => b.language === query.language);
    }
    if (query.min_price !== undefined) {
      list = list.filter((b) => b.price >= query.min_price!);
    }
    if (query.max_price !== undefined) {
      list = list.filter((b) => b.price <= query.max_price!);
    }
    const page = query.page ?? 1;
    const perPage = query.per_page ?? 10;
    const total = list.length;
    const start = (page - 1) * perPage;
    return {
      data: list.slice(start, start + perPage),
      total,
      page,
      per_page: perPage,
      last_page: Math.ceil(total / perPage) || 1,
    };
  },

  async get(id: number): Promise<Book> {
    await delay(300);
    const b = db.books.find((x) => x.id === id);
    if (!b) throw new Error("الكتاب غير موجود");
    return b;
  },

  async create(data: Partial<Book> & { categoryIds?: number[]; authorIds?: number[] }): Promise<Book> {
    await delay(700);
    const newId = Math.max(...db.books.map((b) => b.id)) + 1;
    const newBook: Book = {
      id: newId,
      title: data.title ?? "",
      isbn: data.isbn ?? "",
      description: data.description ?? null,
      price: data.price ?? 0,
      image: null,
      image_url: `https://placehold.co/200x280/B1732E/FFFFFF.webp?text=${encodeURIComponent((data.title ?? "New").slice(0, 12))}`,
      file_path: null,
      language: data.language ?? "arabic",
      file_type: data.file_type ?? "pdf",
      publish_date: data.publish_date ?? new Date().toISOString().slice(0, 10),
      categories: (data.categoryIds ?? []).map((cid) => db.categories.find((c) => c.id === cid)!).filter(Boolean),
      authors: (data.authorIds ?? []).map((aid) => db.authors.find((a) => a.id === aid)!).filter(Boolean),
      ratings_avg: 0,
      ratings_count: 0,
      sales_count: 0,
      created_at: new Date().toISOString(),
    };
    db.books.push(newBook);
    return newBook;
  },

  async update(id: number, data: Partial<Book> & { categoryIds?: number[]; authorIds?: number[] }): Promise<Book> {
    await delay(600);
    const idx = db.books.findIndex((b) => b.id === id);
    if (idx === -1) throw new Error("الكتاب غير موجود");
    const existing = db.books[idx];
    const updated: Book = {
      ...existing,
      ...data,
      categories: data.categoryIds ? data.categoryIds.map((cid) => db.categories.find((c) => c.id === cid)!).filter(Boolean) : existing.categories,
      authors: data.authorIds ? data.authorIds.map((aid) => db.authors.find((a) => a.id === aid)!).filter(Boolean) : existing.authors,
    };
    db.books[idx] = updated;
    return updated;
  },

  async delete(id: number): Promise<void> {
    await delay(500);
    const idx = db.books.findIndex((b) => b.id === id);
    if (idx !== -1) db.books.splice(idx, 1);
  },
};

// ============================================================
// Categories
// ============================================================
export const categoriesApi = {
  async list(): Promise<Category[]> {
    await delay(300);
    return [...db.categories];
  },
  async create(data: { name: string; name_ar?: string }): Promise<Category> {
    await delay(500);
    const newId = Math.max(...db.categories.map((c) => c.id)) + 1;
    const cat: Category = { id: newId, name: data.name, name_ar: data.name_ar, books_count: 0, created_at: new Date().toISOString() };
    db.categories.push(cat);
    return cat;
  },
  async update(id: number, data: Partial<Category>): Promise<Category> {
    await delay(500);
    const idx = db.categories.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error("التصنيف غير موجود");
    db.categories[idx] = { ...db.categories[idx], ...data };
    return db.categories[idx];
  },
  async delete(id: number): Promise<void> {
    await delay(400);
    const idx = db.categories.findIndex((c) => c.id === id);
    if (idx !== -1) db.categories.splice(idx, 1);
  },
};

// ============================================================
// Authors
// ============================================================
export const authorsApi = {
  async list(): Promise<Author[]> {
    await delay(300);
    return [...db.authors];
  },
  async create(data: { name: string; bio?: string }): Promise<Author> {
    await delay(500);
    const newId = Math.max(...db.authors.map((a) => a.id)) + 1;
    const a: Author = { id: newId, name: data.name, bio: data.bio ?? null, books_count: 0, created_at: new Date().toISOString() };
    db.authors.push(a);
    return a;
  },
  async update(id: number, data: Partial<Author>): Promise<Author> {
    await delay(500);
    const idx = db.authors.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error("المؤلف غير موجود");
    db.authors[idx] = { ...db.authors[idx], ...data };
    return db.authors[idx];
  },
  async delete(id: number): Promise<void> {
    await delay(400);
    const idx = db.authors.findIndex((a) => a.id === id);
    if (idx !== -1) db.authors.splice(idx, 1);
  },
};

// ============================================================
// Users
// ============================================================
export interface UserQuery {
  search?: string;
  status?: "active" | "blocked" | "all";
  page?: number;
  per_page?: number;
}

export const usersApi = {
  async list(query: UserQuery = {}): Promise<Paginated<User>> {
    await delay(450);
    let list = db.users.filter((u) => u.role === "user");
    if (query.search) {
      const s = query.search.toLowerCase();
      list = list.filter((u) => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
    }
    if (query.status && query.status !== "all") {
      list = list.filter((u) => u.status === query.status);
    }
    const page = query.page ?? 1;
    const perPage = query.per_page ?? 10;
    const total = list.length;
    const start = (page - 1) * perPage;
    return {
      data: list.slice(start, start + perPage),
      total, page, per_page: perPage, last_page: Math.ceil(total / perPage) || 1,
    };
  },
  async get(id: number): Promise<{ user: User; orders: Order[] }> {
    await delay(400);
    const user = db.users.find((u) => u.id === id);
    if (!user) throw new Error("المستخدم غير موجود");
    const userOrders = db.orders.filter((o) => o.user_id === id);
    return { user, orders: userOrders };
  },
  async block(id: number): Promise<User> {
    await delay(400);
    const u = db.users.find((x) => x.id === id);
    if (!u) throw new Error("المستخدم غير موجود");
    u.status = "blocked";
    return u;
  },
  async unblock(id: number): Promise<User> {
    await delay(400);
    const u = db.users.find((x) => x.id === id);
    if (!u) throw new Error("المستخدم غير موجود");
    u.status = "active";
    return u;
  },
  async delete(id: number): Promise<void> {
    await delay(500);
    const idx = db.users.findIndex((u) => u.id === id);
    if (idx !== -1) db.users.splice(idx, 1);
  },
};

// ============================================================
// Orders
// ============================================================
export interface OrderQuery {
  search?: string;
  status?: Order["status"] | "all";
  period?: Period;
  page?: number;
  per_page?: number;
}

export const ordersApi = {
  async list(query: OrderQuery = {}): Promise<Paginated<Order>> {
    await delay(500);
    let list = [...db.orders];
    if (query.search) {
      const s = query.search.toLowerCase();
      list = list.filter((o) => o.user?.name.toLowerCase().includes(s) || String(o.id).includes(s));
    }
    if (query.status && query.status !== "all") {
      list = list.filter((o) => o.status === query.status);
    }
    if (query.period && query.period !== "all") {
      const now = new Date();
      let since = new Date();
      if (query.period === "daily") since.setDate(now.getDate() - 1);
      else if (query.period === "weekly") since.setDate(now.getDate() - 7);
      else if (query.period === "monthly") since.setMonth(now.getMonth() - 1);
      list = list.filter((o) => new Date(o.created_at) >= since);
    }
    const page = query.page ?? 1;
    const perPage = query.per_page ?? 10;
    const total = list.length;
    const start = (page - 1) * perPage;
    return {
      data: list.slice(start, start + perPage),
      total, page, per_page: perPage, last_page: Math.ceil(total / perPage) || 1,
    };
  },
  async get(id: number): Promise<Order> {
    await delay(300);
    const o = db.orders.find((x) => x.id === id);
    if (!o) throw new Error("الطلب غير موجود");
    return o;
  },
};

// ============================================================
// Reports
// ============================================================
export const reportsApi = {
  async salesReport(period: Period = "monthly") {
    await delay(500);
    let list = [...db.orders];
    const now = new Date();
    if (period !== "all") {
      let since = new Date();
      if (period === "daily") since.setDate(now.getDate() - 1);
      else if (period === "weekly") since.setDate(now.getDate() - 7);
      else if (period === "monthly") since.setMonth(now.getMonth() - 1);
      list = list.filter((o) => new Date(o.created_at) >= since);
    }
    const paid = list.filter((o) => o.status === "paid");
    return {
      success: true,
      report_period: period,
      summary: {
        total_sales: paid.reduce((s, o) => s + o.total_price, 0),
        total_orders_count: list.length,
        paid_orders_count: paid.length,
        refunded_orders_count: list.filter((o) => o.status === "refunded").length,
        avg_order_value: paid.length ? paid.reduce((s, o) => s + o.total_price, 0) / paid.length : 0,
      },
      data: list,
    };
  },
};

// ============================================================
// Ratings / Reviews
// ============================================================
export const ratingsApi = {
  async list(): Promise<Rating[]> {
    await delay(400);
    return [...db.ratings];
  },
  async delete(id: number): Promise<void> {
    await delay(400);
    const idx = db.ratings.findIndex((r) => r.id === id);
    if (idx !== -1) db.ratings.splice(idx, 1);
  },
};

// ============================================================
// ملاحظة حول الترقية لـ Laravel API الحقيقي
// ─────────────────────────────────────────────────────────────
// عند الجاهزية، استبدل الـ implementations بأشكال مثل:
//
//   import axios from "axios";
//   const api = axios.create({ baseURL: "/api", withCredentials: false });
//   api.interceptors.request.use((cfg) => {
//     const t = localStorage.getItem("library_admin_token");
//     if (t) cfg.headers.Authorization = `Bearer ${t}`;
//     return cfg;
//   });
//   api.interceptors.response.use(
//     (r) => r,
//     (err) => {
//       if (err.response?.status === 401) {
//         localStorage.removeItem("library_admin_token");
//         window.location.href = "/login";
//       }
//       return Promise.reject(err);
//     },
//   );
//
//   export const authApi = {
//     login: (c) => api.post("/login", c).then(r => r.data),
//     logout: () => api.post("/logout"),
//     ...
//   };
