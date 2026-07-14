import type {
  User,
  Category,
  Author,
  Book,
  Order,
  OrderItem,
  Payment,
  Rating,
  DashboardStats,
  SalesChartPoint,
  TopBook,
} from "@/types";

// ============================================================
// Authors
// ============================================================
export const authors: Author[] = [
  { id: 1, name: "نجيب محفوظ", bio: "أديب مصري حائز على جائزة نوبل للآداب 1988", books_count: 12, created_at: "2026-01-15" },
  { id: 2, name: "أحلام مستغانمي", bio: "روائية جزائرية معاصرة", books_count: 8, created_at: "2026-01-15" },
  { id: 3, name: "Greg Howard", bio: "American novelist", books_count: 5, created_at: "2026-01-15" },
  { id: 4, name: "كارلوس زافون", bio: "روائي إسباني", books_count: 9, created_at: "2026-01-15" },
  { id: 5, name: "Paulo Coelho", bio: "Brazilian lyricist and novelist", books_count: 15, created_at: "2026-01-15" },
  { id: 6, name: "غسان كنفاني", bio: "أديب وروائي فلسطيني", books_count: 7, created_at: "2026-01-15" },
  { id: 7, name: "Harper Lee", bio: "American novelist", books_count: 3, created_at: "2026-01-15" },
  { id: 8, name: "أنيس منصور", bio: "أديب وصحفي مصري", books_count: 18, created_at: "2026-01-15" },
];

// ============================================================
// Categories
// ============================================================
export const categories: Category[] = [
  { id: 1, name: "Novel", name_ar: "رواية", books_count: 24, created_at: "2026-01-15" },
  { id: 2, name: "Fantasy", name_ar: "فانتازيا", books_count: 18, created_at: "2026-01-15" },
  { id: 3, name: "Fiction", name_ar: "أدب", books_count: 32, created_at: "2026-01-15" },
  { id: 4, name: "Romantic", name_ar: "رومانسي", books_count: 15, created_at: "2026-01-15" },
  { id: 5, name: "Crime", name_ar: "جريمة", books_count: 12, created_at: "2026-01-15" },
  { id: 6, name: "Biography", name_ar: "سيرة ذاتية", books_count: 9, created_at: "2026-01-15" },
  { id: 7, name: "Poetry", name_ar: "شعر", books_count: 6, created_at: "2026-01-15" },
  { id: 8, name: "Children", name_ar: "أطفال", books_count: 14, created_at: "2026-01-15" },
];

// ============================================================
// Books
// ============================================================
const bookData: Array<Partial<Book> & { title: string; isbn: string; price: number; language: Book["language"]; categoryIds: number[]; authorIds: number[] }> = [
  {
    id: 1, title: "The Whispers", isbn: "978-0-06-236623-4", price: 33,
    description: "رواية عن طفل يبحث عن صوته في عالم من الأسرار العائلية.",
    language: "english", file_type: "pdf", publish_date: "2024-03-15",
    categoryIds: [1, 3], authorIds: [3], ratings_avg: 4.2, ratings_count: 124, sales_count: 312,
  },
  {
    id: 2, title: "ذاكرة الجسد", isbn: "978-9953-5-1452-1", price: 28,
    description: "ثلاثية روائية تبحث في الذاكرة والحب والخيانة في زمن الحرب.",
    language: "arabic", file_type: "pdf", publish_date: "2023-11-20",
    categoryIds: [1, 4], authorIds: [2], ratings_avg: 4.7, ratings_count: 540, sales_count: 612,
  },
  {
    id: 3, title: "The Book Thief", isbn: "978-0-375-84220-7", price: 44,
    description: "A story about a girl who steals books in Nazi Germany.",
    language: "english", file_type: "pdf", publish_date: "2024-01-10",
    categoryIds: [3], authorIds: [3], ratings_avg: 4.5, ratings_count: 890, sales_count: 421,
  },
  {
    id: 4, title: "ظل الريح", isbn: "978-9953-5-1789-3", price: 35,
    description: "رواية عن مقبرة الكتب المنسية في برشلونة بعد الحرب الأهلية.",
    language: "arabic", file_type: "pdf", publish_date: "2023-09-12",
    categoryIds: [1, 5], authorIds: [4], ratings_avg: 4.8, ratings_count: 1200, sales_count: 893,
  },
  {
    id: 5, title: "The Alchemist", isbn: "978-0-06-112241-5", price: 25,
    description: "A shepherd's journey to find treasure and his destiny.",
    language: "english", file_type: "pdf", publish_date: "2024-05-08",
    categoryIds: [3, 2], authorIds: [5], ratings_avg: 4.6, ratings_count: 2100, sales_count: 1502,
  },
  {
    id: 6, title: "رجال في الشمس", isbn: "978-9953-5-9876-2", price: 22,
    description: "رواية عن معاناة الفلسطينيين في الشتات.",
    language: "arabic", file_type: "pdf", publish_date: "2023-07-22",
    categoryIds: [1, 3], authorIds: [6], ratings_avg: 4.5, ratings_count: 320, sales_count: 245,
  },
  {
    id: 7, title: "To Kill a Mockingbird", isbn: "978-0-06-112008-4", price: 30,
    description: "A powerful tale of racial injustice in the American South.",
    language: "english", file_type: "pdf", publish_date: "2024-02-14",
    categoryIds: [3, 5], authorIds: [7], ratings_avg: 4.7, ratings_count: 1800, sales_count: 720,
  },
  {
    id: 8, title: "أيام الإنسان السبعة", isbn: "978-977-1-2345-6-7", price: 18,
    description: "مجموعة مقالات في الأدب والفلسفة والحياة.",
    language: "arabic", file_type: "pdf", publish_date: "2023-12-01",
    categoryIds: [3, 6], authorIds: [8], ratings_avg: 4.3, ratings_count: 180, sales_count: 156,
  },
  {
    id: 9, title: "Mindfulness Journal", isbn: "978-1-250-31487-2", price: 19,
    description: "A guided journal for daily mindfulness practice.",
    language: "english", file_type: "pdf", publish_date: "2024-06-15",
    categoryIds: [3, 6], authorIds: [3], ratings_avg: 4.1, ratings_count: 95, sales_count: 198,
  },
  {
    id: 10, title: "Star Girl", isbn: "978-0-375-82267-3", price: 12,
    description: "A story about a unique girl who stands out in high school.",
    language: "english", file_type: "pdf", publish_date: "2024-04-03",
    categoryIds: [4, 2], authorIds: [7], ratings_avg: 4.0, ratings_count: 240, sales_count: 167,
  },
  {
    id: 11, title: "The Silent Patient", isbn: "978-1-250-30757-0", price: 38,
    description: "A psychological thriller about a woman who shoots her husband.",
    language: "english", file_type: "pdf", publish_date: "2024-03-30",
    categoryIds: [5, 3], authorIds: [3], ratings_avg: 4.4, ratings_count: 980, sales_count: 540,
  },
  {
    id: 12, title: "We Were Liars", isbn: "978-0-385-74126-2", price: 16,
    description: "A modern, sophisticated suspense novel.",
    language: "english", file_type: "pdf", publish_date: "2024-05-19",
    categoryIds: [5, 3], authorIds: [7], ratings_avg: 4.2, ratings_count: 410, sales_count: 280,
  },
];

const placeholderImg = (id: number, title: string) =>
  `https://placehold.co/200x280/B1732E/FFFFFF.webp?text=${encodeURIComponent(title.slice(0, 12))}&font=Inter`;

export const books: Book[] = bookData.map((b) => ({
  ...b,
  id: b.id!,
  image: null,
  image_url: placeholderImg(b.id!, b.title),
  file_path: null,
  description: b.description ?? null,
  created_at: "2026-04-17",
  categories: (b.categoryIds ?? []).map((cid) => categories.find((c) => c.id === cid)!).filter(Boolean),
  authors: (b.authorIds ?? []).map((aid) => authors.find((a) => a.id === aid)!).filter(Boolean),
})) as Book[];

// ============================================================
// Users
// ============================================================
export const users: User[] = [
  { id: 1, name: "محمد أحمد", email: "mohamed@example.com", role: "user", status: "active", created_at: "2026-02-10", orders_count: 12, total_spent: 380 },
  { id: 2, name: "سارة العلي", email: "sara@example.com", role: "user", status: "active", created_at: "2026-02-15", orders_count: 8, total_spent: 245 },
  { id: 3, name: "Ahmed Hassan", email: "ahmed.h@example.com", role: "user", status: "active", created_at: "2026-02-20", orders_count: 3, total_spent: 89 },
  { id: 4, name: "فاطمة الزهراء", email: "fatima@example.com", role: "user", status: "blocked", created_at: "2026-01-25", orders_count: 15, total_spent: 540 },
  { id: 5, name: "John Smith", email: "john@example.com", role: "user", status: "active", created_at: "2026-03-01", orders_count: 5, total_spent: 156 },
  { id: 6, name: "ليلى منصور", email: "laila@example.com", role: "user", status: "active", created_at: "2026-03-05", orders_count: 22, total_spent: 720 },
  { id: 7, name: "Omar Khalil", email: "omar@example.com", role: "user", status: "active", created_at: "2026-03-10", orders_count: 1, total_spent: 25 },
  { id: 8, name: "نور الدين", email: "nour@example.com", role: "user", status: "blocked", created_at: "2026-03-12", orders_count: 4, total_spent: 112 },
  { id: 9, name: "Admin User", email: "admin@library.com", role: "admin", status: "active", created_at: "2026-01-01", orders_count: 0, total_spent: 0 },
  { id: 10, name: "خالد العمري", email: "khaled@example.com", role: "user", status: "active", created_at: "2026-03-20", orders_count: 9, total_spent: 287 },
  { id: 11, name: "Emily Brown", email: "emily@example.com", role: "user", status: "active", created_at: "2026-03-25", orders_count: 6, total_spent: 195 },
  { id: 12, name: "ياسمين حداد", email: "yasmin@example.com", role: "user", status: "active", created_at: "2026-04-01", orders_count: 14, total_spent: 421 },
];

// ============================================================
// Orders
// ============================================================
function generateOrders(): Order[] {
  const list: Order[] = [];
  const statuses: Order["status"][] = ["paid", "paid", "paid", "paid", "pending", "failed", "refunded"];

  for (let i = 1; i <= 60; i++) {
    const user = users[Math.floor(Math.random() * (users.length - 1))];
    const itemCount = Math.floor(Math.random() * 3) + 1;
    const items: OrderItem[] = [];
    let total = 0;

    for (let j = 0; j < itemCount; j++) {
      const book = books[Math.floor(Math.random() * books.length)];
      items.push({
        id: i * 10 + j,
        order_id: i,
        book_id: book.id,
        price: book.price,
        book,
      });
      total += book.price;
    }

    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 90));

    const payment: Payment | undefined =
      status === "pending"
        ? undefined
        : {
            id: i,
            order_id: i,
            amount: total,
            status: status === "paid" ? "paid" : status === "refunded" ? "refunded" : "failed",
            paid_at: date.toISOString(),
            method: "visa",
            transaction_id: `txn_${100000 + i}`,
          };

    list.push({
      id: i,
      user_id: user.id,
      user,
      total_price: total,
      status,
      items,
      payment,
      created_at: date.toISOString(),
    });
  }
  return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export const orders: Order[] = generateOrders();

// ============================================================
// Ratings / Reviews
// ============================================================
const reviewTexts = [
  "كتاب رائع قرأته في يومين فقط، الأسلوب ممتع جداً.",
  "القصة مشوقة لكن النهاية كانت متوقعة قليلاً.",
  "An excellent read, highly recommended for everyone.",
  "لم يعجبني كثيراً، الأسلوب بطيء في البداية.",
  "تحفة أدبية حقيقية، أستحق القراءة أكثر من مرة.",
  "Good book but the translation could be better.",
  "من أفضل الكتب التي قرأتها هذا العام.",
  "The plot twists kept me hooked till the end!",
  "كتاب جيد للمبتدئين في هذا المجال.",
  "Disappointing ending, expected much more.",
];

export const ratings: Rating[] = Array.from({ length: 24 }, (_, i) => {
  const book = books[i % books.length];
  const user = users[i % (users.length - 1)];
  return {
    id: i + 1,
    user_id: user.id,
    book_id: book.id,
    stars: Math.floor(Math.random() * 3) + 3,
    comment: reviewTexts[i % reviewTexts.length],
    user,
    book,
    created_at: new Date(Date.now() - i * 86400000 * 2).toISOString(),
  };
});

// ============================================================
// Dashboard Stats
// ============================================================
export const dashboardStats: DashboardStats = {
  total_sales: orders.filter((o) => o.status === "paid").reduce((s, o) => s + o.total_price, 0),
  total_orders: orders.length,
  total_users: users.filter((u) => u.role === "user").length,
  total_books: books.length,
  new_users_today: 3,
  new_users_this_week: 12,
  new_orders_today: 5,
  sales_growth_percent: 18.5,
  orders_growth_percent: 12.3,
  users_growth_percent: 8.7,
};

// ============================================================
// Sales Chart (last 30 days)
// ============================================================
export const salesChart: SalesChartPoint[] = Array.from({ length: 30 }, (_, i) => {
  const date = new Date();
  date.setDate(date.getDate() - (29 - i));
  const sales = Math.floor(Math.random() * 800) + 200;
  return {
    date: date.toISOString(),
    label: new Intl.DateTimeFormat("ar", { day: "numeric", month: "short" }).format(date),
    sales,
    orders: Math.floor(sales / 35),
  };
});

// ============================================================
// Top Books
// ============================================================
export const topBooks: TopBook[] = [...books]
  .sort((a, b) => (b.sales_count ?? 0) - (a.sales_count ?? 0))
  .slice(0, 5)
  .map((b) => ({
    id: b.id,
    title: b.title,
    image_url: b.image_url,
    sales_count: b.sales_count ?? 0,
    revenue: (b.sales_count ?? 0) * b.price,
    ratings_avg: b.ratings_avg,
  }));
