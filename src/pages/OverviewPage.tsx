import { useEffect, useState } from "react";
import {
  DollarSign, ShoppingCart, Users, BookOpen,
  TrendingUp, ArrowUpRight, Eye,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  Tooltip, CartesianGrid, BarChart, Bar, Cell,
} from "recharts";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton, SkeletonText } from "@/components/ui/Skeleton";
import { LoadingState } from "@/components/ui/States";
import { dashboardApi } from "@/lib/api";
import { formatCurrency, formatNumber, formatDate, timeAgo } from "@/lib/utils";
import type { DashboardStats, SalesChartPoint, TopBook, Order } from "@/types";

const orderStatusMap: Record<Order["status"], { label: string; variant: "success" | "warning" | "destructive" | "default" }> = {
  paid: { label: "مدفوع", variant: "success" },
  pending: { label: "قيد الانتظار", variant: "warning" },
  failed: { label: "فشل", variant: "destructive" },
  refunded: { label: "مسترجع", variant: "default" },
};

export function OverviewPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chart, setChart] = useState<SalesChartPoint[]>([]);
  const [top, setTop] = useState<TopBook[]>([]);
  const [recent, setRecent] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardApi.stats(),
      dashboardApi.salesChart(),
      dashboardApi.topBooks(5),
      dashboardApi.recentOrders(5),
    ]).then(([s, c, t, r]) => {
      setStats(s);
      setChart(c);
      setTop(t);
      setRecent(r);
      setLoading(false);
    });
  }, []);

  return (
    <DashboardLayout title="نظرة عامة" subtitle="ملخص أداء النظام">
      {loading ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}><CardContent className="p-5"><Skeleton className="h-24" /></CardContent></Card>
            ))}
          </div>
          <Card><CardContent className="p-5"><Skeleton className="h-72" /></CardContent></Card>
        </>
      ) : stats ? (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard
              title="إجمالي المبيعات"
              value={stats.total_sales}
              format="currency"
              icon={DollarSign}
              trend={stats.sales_growth_percent}
              trendLabel="عن الفترة السابقة"
              iconBg="bg-success/10 text-success"
            />
            <StatCard
              title="إجمالي الطلبات"
              value={stats.total_orders}
              format="number"
              icon={ShoppingCart}
              trend={stats.orders_growth_percent}
              trendLabel="عن الفترة السابقة"
              iconBg="bg-secondary-50 text-secondary-600"
            />
            <StatCard
              title="المستخدمون"
              value={stats.total_users}
              format="number"
              icon={Users}
              trend={stats.users_growth_percent}
              trendLabel="هذا الأسبوع"
              iconBg="bg-blue-50 text-blue-600"
            />
            <StatCard
              title="الكتب المتاحة"
              value={stats.total_books}
              format="number"
              icon={BookOpen}
              iconBg="bg-primary-50 text-primary"
            />
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Sales area chart */}
            <Card className="lg:col-span-2">
              <CardHeader className="flex-row items-center justify-between">
                <div>
                  <CardTitle>المبيعات خلال آخر 30 يوماً</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">إجمالي المبيعات اليومية بالدولار</p>
                </div>
                <Badge variant="success">
                  <TrendingUp className="h-3 w-3" />
                  {stats.sales_growth_percent}%
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="h-72 -ml-2 -mr-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#B1732E" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#B1732E" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe5" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: "#999797" }}
                        tickLine={false}
                        axisLine={false}
                        interval={4}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: "#999797" }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `$${v}`}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#fff",
                          border: "1px solid #f0ebe5",
                          borderRadius: 12,
                          fontSize: 13,
                          boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                        }}
                        formatter={(v) => [`$${formatNumber(Number(v))}`, "المبيعات"] as [string, string]}
                      />
                      <Area
                        type="monotone"
                        dataKey="sales"
                        stroke="#B1732E"
                        strokeWidth={2.5}
                        fill="url(#salesGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Orders bar chart */}
            <Card>
              <CardHeader>
                <CardTitle>عدد الطلبات اليومي</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">آخر 7 أيام</p>
              </CardHeader>
              <CardContent>
                <div className="h-72 -ml-2 -mr-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chart.slice(-7)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe5" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: "#999797" }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: "#999797" }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#fff",
                          border: "1px solid #f0ebe5",
                          borderRadius: 12,
                          fontSize: 13,
                        }}
                        formatter={(v) => [`${v} طلب`, "الطلبات"] as [string, string]}
                      />
                      <Bar dataKey="orders" radius={[6, 6, 0, 0]}>
                        {chart.slice(-7).map((_, i) => (
                          <Cell key={i} fill={i === 6 ? "#B1732E" : "#F6AB27"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Bottom row: Top books + recent orders */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top selling books */}
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>الكتب الأكثر مبيعاً</CardTitle>
                <button className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
                  عرض الكل <ArrowUpRight className="h-4 w-4" />
                </button>
              </CardHeader>
              <CardContent className="space-y-3">
                {top.map((book, idx) => (
                  <div key={book.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-accent/50 transition-colors">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                      idx === 0 ? "bg-secondary-100 text-secondary-700"
                      : idx === 1 ? "bg-primary-50 text-primary-700"
                      : "bg-muted text-muted-foreground"
                    }`}>
                      {idx + 1}
                    </span>
                    {book.image_url ? (
                      <img src={book.image_url} alt={book.title} className="h-12 w-9 rounded-md object-cover shrink-0" />
                    ) : (
                      <div className="h-12 w-9 rounded-md bg-muted shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{book.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {book.sales_count} مبيعة · {book.ratings_avg ? `${book.ratings_avg}★` : "بدون تقييم"}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-success">{formatCurrency(book.revenue)}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recent orders */}
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>أحدث الطلبات</CardTitle>
                <button className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
                  عرض الكل <ArrowUpRight className="h-4 w-4" />
                </button>
              </CardHeader>
              <CardContent className="space-y-2">
                {recent.map((order) => {
                  const status = orderStatusMap[order.status];
                  return (
                    <div key={order.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-accent/50 transition-colors">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary text-xs font-bold">
                        #{order.id}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{order.user?.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {order.items?.length ?? 0} كتاب · {timeAgo(order.created_at)}
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-bold text-foreground">{formatCurrency(order.total_price)}</p>
                        <Badge variant={status.variant} className="mt-0.5">{status.label}</Badge>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </>
      ) : (
        <LoadingState />
      )}
    </DashboardLayout>
  );
}
