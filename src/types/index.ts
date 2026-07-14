export interface User {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  status: "active" | "blocked";
  profile_photo?: string | null;
  email_verified_at?: string | null;
  created_at: string;
  orders_count?: number;
  total_spent?: number;
}

export interface Category {
  id: number;
  name: string;
  name_ar?: string;
  books_count?: number;
  created_at: string;
}

export interface Author {
  id: number;
  name: string;
  bio?: string | null;
  books_count?: number;
  created_at: string;
}

export interface Book {
  id: number;
  title: string;
  isbn: string;
  description?: string | null;
  price: number;
  image?: string | null;
  image_url?: string | null;
  file_path?: string | null;
  language: "arabic" | "english";
  file_type: "pdf" | "epub";
  publish_date: string;
  categories?: Category[];
  authors?: Author[];
  ratings_avg?: number;
  ratings_count?: number;
  sales_count?: number;
  created_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  book_id: number;
  price: number;
  book?: Book;
}

export interface Order {
  id: number;
  user_id: number;
  user?: User;
  total_price: number;
  status: "pending" | "paid" | "failed" | "refunded";
  items?: OrderItem[];
  payment?: Payment;
  created_at: string;
}

export interface Payment {
  id: number;
  order_id: number;
  amount: number;
  status: "paid" | "failed" | "refunded";
  paid_at: string;
  method?: string;
  transaction_id?: string;
}

export interface Rating {
  id: number;
  user_id: number;
  book_id: number;
  stars: number;
  comment?: string | null;
  user?: User;
  book?: Book;
  created_at: string;
}

export interface Favorite {
  id: number;
  user_id: number;
  book_id: number;
  user?: User;
  book?: Book;
  created_at: string;
}

export interface DashboardStats {
  total_sales: number;
  total_orders: number;
  total_users: number;
  total_books: number;
  new_users_today: number;
  new_users_this_week: number;
  new_orders_today: number;
  sales_growth_percent: number;
  orders_growth_percent: number;
  users_growth_percent: number;
}

export interface SalesChartPoint {
  date: string;
  label: string;
  sales: number;
  orders: number;
}

export interface TopBook {
  id: number;
  title: string;
  image_url?: string | null;
  sales_count: number;
  revenue: number;
  ratings_avg?: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  last_page: number;
}

export type Period = "daily" | "weekly" | "monthly" | "all";
