# لوحة تحكم نظام إدارة المكتبة | Reading Community Admin

لوحة تحكم (Dashboard) كاملة لنظام إدارة المكتبة الإلكترونية، مبنية بنفس هوية تصميم التطبيق الموبايل من Behance.

---

## المواصفات التقنية

- **Frontend:** Vite + React 18 + TypeScript (SPA)
- **Styling:** Tailwind CSS v3 + مكونات شبيهة بـ shadcn/ui (Radix primitives)
- **Routing:** React Router v6 (protected routes)
- **State:** React Query + React Context (Auth)
- **Charts:** Recharts
- **Icons:** lucide-react
- **Auth:** Sanctum token pattern (localStorage + Authorization header)

---

## هوية التصميم (مطابقة 100% لتطبيق الموبايل)

| العنصر | القيمة |
|---|---|
| Primary | `#B1732E` (بني دافئ) |
| Secondary | `#F6AB27` (أصفر ذهبي) |
| Highlight | `#FFD5A6` (بيج فاتح) |
| Font Gray | `#999797` |
| Nav Gray | `#919191` |
| الخطوط | Inter (لاتيني) + Cairo (عربي) |
| الاتجاه | RTL عربي كامل |

---

## الصفحات (10 صفحات)

1. **Login** (`/login`) - شاشة دخول منقسمة مع بيانات تجريبية
2. **Overview** (`/`) - KPIs + AreaChart للمبيعات + BarChart للطلبات + الأكثر مبيعاً + أحدث الطلبات
3. **Books CRUD** (`/books`) - شبكة كتب + بحث + فلترة (تصنيف/مؤلف/لغة) + Modal إضافة/تعديل + رفع صورة و PDF
4. **Categories** (`/categories`) - شبكة بطاقات CRUD بسيط
5. **Authors** (`/authors`) - شبكة بطاقات مع avatar + bio + CRUD
6. **Users** (`/users`) - جدول + بحث + فلترة حالة + view/block/unblock/delete + سجل مشتريات
7. **Orders** (`/orders`) - جدول + فلترة (status, period) + تفاصيل كل طلب مع payment info
8. **Reports** (`/reports`) - KPIs + AreaChart + PieChart + جدول معاملات + period selector
9. **Reviews** (`/reviews`) - stats + فلترة (إيجابي/سلبي) + بطاقات تقييمات + حذف
10. **Settings** (`/settings`) - تبويبات (عام/مظهر/دفع/إشعارات/أمان) + إعدادات Stripe + theme picker

---

## طريقة التشغيل

### المتطلبات
- Node.js 18+ و npm

### الخطوات

```bash
# 1. فك ضغط المشروع
unzip library-dashboard.zip
cd library-dashboard

# 2. تثبيت الـ dependencies
npm install

# 3. تشغيل dev server
npm run dev
# → http://localhost:3000

# 4. (اختياري) build للإنتاج
npm run build
```

### بيانات الدخول التجريبية
- **البريد:** `admin@library.com`
- **كلمة المرور:** `password`

---

## بنية المشروع

```
library-dashboard/
├── index.html                    # HTML الرئيسي (lang=ar, dir=rtl)
├── vite.config.ts                # إعداد Vite + proxy لـ Laravel API
├── tailwind.config.js            # تعريف الألوان والخطوط
├── tsconfig.json                 # إعداد TypeScript + path alias @
├── package.json
└── src/
    ├── App.tsx                   # Root + Routing
    ├── main.tsx                  # Entry point
    ├── index.css                 # Tailwind + CSS variables + RTL
    ├── types/
    │   └── index.ts              # كل الـ TypeScript types
    ├── lib/
    │   ├── api.ts                # ⭐ Mock API (قابل للاستبدال بـ Laravel)
    │   └── utils.ts              # دوال مساعدة (format, cn, إلخ)
    ├── mock/
    │   └── data.ts               # بيانات تجريبية واقعية
    ├── context/
    │   └── AuthContext.tsx       # Auth provider (localStorage)
    ├── components/
    │   ├── ProtectedRoute.tsx
    │   ├── layout/
    │   │   ├── Sidebar.tsx
    │   │   ├── Header.tsx
    │   │   └── DashboardLayout.tsx
    │   ├── dashboard/
    │   │   └── StatCard.tsx
    │   └── ui/
    │       ├── Button.tsx
    │       ├── Card.tsx
    │       ├── Input.tsx
    │       ├── Badge.tsx
    │       ├── Select.tsx
    │       ├── Dialog.tsx
    │       ├── Pagination.tsx
    │       ├── Skeleton.tsx
    │       └── States.tsx
    └── pages/
        ├── LoginPage.tsx
        ├── OverviewPage.tsx
        ├── BooksPage.tsx
        ├── CategoriesPage.tsx
        ├── AuthorsPage.tsx
        ├── UsersPage.tsx
        ├── OrdersPage.tsx
        ├── ReportsPage.tsx
        ├── ReviewsPage.tsx
        └── SettingsPage.tsx
```

---

## ⭐ ربط الـ Dashboard بـ Laravel API الحقيقي

الـ Dashboard حالياً يستخدم **Mock API** في `src/lib/api.ts`. كل دالة mock مصممة 1:1 لتُستبدل بنداء axios حقيقي.

### خطوات الاستبدال:

#### 1) إنشاء instance من axios مع auth interceptor

أنشئ ملف `src/lib/http.ts`:

```typescript
import axios from "axios";

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: { "Content-Type": "application/json" },
});

// إرفاق التوكن تلقائياً
http.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("library_admin_token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// معالجة 401 تلقائياً
http.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("library_admin_token");
      localStorage.removeItem("library_admin_user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  },
);

export default http;
```

#### 2) استبدال دوال `src/lib/api.ts`

استبدل كل دالة mock بنده axios. مثال:

```typescript
import http from "./http";
import type { AuthResponse, LoginCredentials } from "@/types";

export const authApi = {
  login: async (c: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await http.post("/login", c);
    localStorage.setItem("library_admin_token", data.token);
    localStorage.setItem("library_admin_user", JSON.stringify(data.user));
    return data;
  },
  logout: () => http.post("/logout"),
  getCurrentUser: () => {
    const raw = localStorage.getItem("library_admin_user");
    return raw ? JSON.parse(raw) : null;
  },
  getToken: () => localStorage.getItem("library_admin_token"),
  isAuthenticated: () => !!localStorage.getItem("library_admin_token"),
};

export const booksApi = {
  list: (q: BookQuery = {}) => http.get("/books", { params: q }).then(r => r.data),
  get: (id: number) => http.get(`/books/${id}`).then(r => r.data),
  create: (data: any) => {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (Array.isArray(v)) v.forEach(x => fd.append(`${k}[]`, x));
      else if (v !== undefined && v !== null) fd.append(k, v as any);
    });
    return http.post("/books", fd, { headers: { "Content-Type": "multipart/form-data" } }).then(r => r.data);
  },
  update: (id: number, data: any) => http.put(`/books/${id}`, data).then(r => r.data),
  delete: (id: number) => http.delete(`/books/${id}`),
};

// ... وهكذا لبقية الـ APIs
```

#### 3) ضبط CORS في Laravel

في `config/cors.php`:

```php
'paths' => ['api/*'],
'allowed_methods' => ['*'],
'allowed_origins' => ['http://localhost:3000', 'http://localhost:5173'],
'allowed_headers' => ['*'],
'credentials' => true,
```

#### 4) إعداد Vite proxy (موجود مسبقاً في `vite.config.ts`)

```typescript
server: {
  proxy: {
    "/api": {
      target: "http://localhost:8000",  // رابط Laravel
      changeOrigin: true,
    },
  },
},
```

---

## الـ Endpoints المطلوبة من Laravel (للاستبدال الكامل)

| الـ Dashboard | Laravel Endpoint | Method |
|---|---|---|
| `authApi.login` | `/api/login` | POST |
| `authApi.logout` | `/api/logout` | POST |
| `dashboardApi.stats` | `/api/admin/stats/overview` ⚠️ جديد | GET |
| `dashboardApi.salesChart` | `/api/admin/stats/sales-chart` ⚠️ جديد | GET |
| `dashboardApi.topBooks` | `/api/admin/stats/top-books` ⚠️ جديد | GET |
| `dashboardApi.recentOrders` | `/api/admin/orders/recent` ⚠️ جديد | GET |
| `booksApi.list` | `/api/books` | GET |
| `booksApi.get` | `/api/books/{id}` | GET |
| `booksApi.create` | `/api/books` | POST (multipart) |
| `booksApi.update` | `/api/books/{id}` | PUT (multipart) |
| `booksApi.delete` | `/api/books/{id}` | DELETE |
| `categoriesApi.list` | `/api/categories` | GET |
| `categoriesApi.create` | `/api/categories` | POST |
| `categoriesApi.update` | `/api/categories/{id}` | PUT |
| `categoriesApi.delete` | `/api/categories/{id}` | DELETE |
| `authorsApi.list` | `/api/authors` | GET |
| `authorsApi.create` | `/api/authors` | POST |
| `authorsApi.update` | `/api/authors/{id}` | PUT |
| `authorsApi.delete` | `/api/authors/{id}` | DELETE |
| `usersApi.list` | `/api/admin/users` ⚠️ جديد | GET |
| `usersApi.get` | `/api/admin/users/{id}` ⚠️ جديد | GET |
| `usersApi.block` | `/api/admin/users/{id}/block` ⚠️ جديد | PATCH |
| `usersApi.unblock` | `/api/admin/users/{id}/unblock` ⚠️ جديد | PATCH |
| `usersApi.delete` | `/api/admin/users/{id}` ⚠️ جديد | DELETE |
| `ordersApi.list` | `/api/orders` | GET |
| `ordersApi.get` | `/api/orders/{id}` | GET |
| `reportsApi.salesReport` | `/api/reports/sales?period=monthly` | GET |
| `ratingsApi.list` | `/api/admin/ratings` ⚠️ جديد | GET |
| `ratingsApi.delete` | `/api/admin/ratings/{id}` ⚠️ جديد | DELETE |

الـ endpoints المؤشرة بـ ⚠️ جديد غير موجودة حالياً في Laravel وتحتاج إضافتها.

---

## ملاحظات مهمة

1. **الـ Mock API** يحاكي تأخير الشبكة (~400-700ms) لتجربة واقعية.
2. **البيانات التجريبية** تُحفظ في الذاكرة (تُreset عند إعادة التشغيل).
3. **الـ Dashboard يدعم RTL كاملاً** — استخدم متصفحاً حديثاً.
4. **خط Cairo** يُحمَّل من Google Fonts تلقائياً عند الفتح.
5. **Vite proxy** يربط `/api` بـ `http://localhost:8000` افتراضياً (قابل للتعديل في `vite.config.ts`).

---

## الترخيص

© 2026 Reading Community — جميع الحقوق محفوظة.
