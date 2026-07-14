import { useState, useEffect } from "react";
import {
  BarChart3, TrendingUp, DollarSign, ShoppingCart, Download,
  ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  CartesianGrid, PieChart, Pie, Cell, Legend,
} from "recharts";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { reportsApi, dashboardApi } from "@/lib/api";
import { formatCurrency, formatNumber } from "@/lib/utils";
import type { Period } from "@/types";

interface ReportData {
  success: boolean;
  report_period: string;
  summary: {
    total_sales: number;
    total_orders_count: number;
    paid_orders_count: number;
    refunded_orders_count: number;
    avg_order_value: number;
  };
  data: Array<{
    id: number;
    total_price: number;
    status: string;
    created_at: string;
  }>;
}

export function ReportsPage() {
  const [period, setPeriod] = useState<Period>("monthly");
  const [report, setReport] = useState<ReportData | null>(null);
  const [chart, setChart] = useState<{ label: string; sales: number; orders: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([reportsApi.salesReport(period), dashboardApi.salesChart()]).then(([r, c]) => {
      setReport(r as ReportData);
      // aggregating chart by week if period is monthly/weekly
      if (period === "daily") {
        setChart(c.slice(-1).map((p) => ({ label: p.label, sales: p.sales, orders: p.orders })));
      } else if (period === "weekly") {
        setChart(c.slice(-7));
      } else if (period === "monthly") {
        setChart(c.slice(-30).reduce<{ label: string; sales: number; orders: number }[]>((acc, p, i) => {
          const bucket = Math.floor(i / 3);
          if (!acc[bucket]) acc[bucket] = { label: `أسبوع ${bucket + 1}`, sales: 0, orders: 0 };
          acc[bucket].sales += p.sales;
          acc[bucket].orders += p.orders;
          return acc;
        }, []));
      } else {
        setChart(c);
      }
      setLoading(false);
    });
  }, [period]);

  const periodLabels: Record<Period, string> = {
    daily: "يومي",
    weekly: "أسبوعي",
    monthly: "شهري",
    all: "كلي",
  };

  // Pie data for order statuses
  const statusPie = report
    ? [
        { name: "مدفوع", value: report.summary.paid_orders_count, color: "#16a34a" },
        { name: "مسترجع", value: report.summary.refunded_orders_count, color: "#919191" },
        { name: "أخرى", value: report.summary.total_orders_count - report.summary.paid_orders_count - report.summary.refunded_orders_count, color: "#F6AB27" },
      ]
    : [];

  return (
    <DashboardLayout title="التقارير المالية" subtitle="تحليل أداء المبيعات">
      {/* Period selector */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        {(["daily", "weekly", "monthly", "all"] as Period[]).map((p) => (
          <Button
            key={p}
            variant={period === p ? "primary" : "outline"}
            size="sm"
            onClick={() => setPeriod(p)}
          >
            {periodLabels[p]}
          </Button>
        ))}
        <div className="flex-1" />
        <Button variant="outline">
          <Download className="h-4 w-4" />
          تصدير PDF
        </Button>
      </div>

      {loading ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}><CardContent className="p-5"><Skeleton className="h-20" /></CardContent></Card>
            ))}
          </div>
          <Card><CardContent className="p-5"><Skeleton className="h-72" /></CardContent></Card>
        </>
      ) : report ? (
        <>
          {/* Summary KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <DollarSign className="h-4 w-4" />
                  <span className="text-xs">إجمالي المبيعات</span>
                </div>
                <p className="text-2xl font-bold text-success">{formatCurrency(report.summary.total_sales)}</p>
                <p className="text-xs text-muted-foreground mt-1">خلال فترة {periodLabels[period]}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <ShoppingCart className="h-4 w-4" />
                  <span className="text-xs">إجمالي الطلبات</span>
                </div>
                <p className="text-2xl font-bold">{formatNumber(report.summary.total_orders_count)}</p>
                <p className="text-xs text-muted-foreground mt-1">{report.summary.paid_orders_count} مدفوع</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-xs">متوسط قيمة الطلب</span>
                </div>
                <p className="text-2xl font-bold text-primary">{formatCurrency(report.summary.avg_order_value)}</p>
                <p className="text-xs text-muted-foreground mt-1">لكل طلب مدفوع</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <BarChart3 className="h-4 w-4" />
                  <span className="text-xs">الطلبات المسترجعة</span>
                </div>
                <p className="text-2xl font-bold text-destructive">{report.summary.refunded_orders_count}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {report.summary.total_orders_count
                    ? `${((report.summary.refunded_orders_count / report.summary.total_orders_count) * 100).toFixed(1)}% من الإجمالي`
                    : "0%"}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Sales trend */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>اتجاه المبيعات</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">تطور الإيرادات والطلبات</p>
              </CardHeader>
              <CardContent>
                <div className="h-72 -ml-2 -mr-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="rSales" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#B1732E" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#B1732E" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe5" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#999797" }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: "#999797" }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                      <Tooltip
                        contentStyle={{ background: "#fff", border: "1px solid #f0ebe5", borderRadius: 12, fontSize: 13 }}
                        formatter={(v, n) => n === "sales" ? [`$${formatNumber(Number(v))}`, "المبيعات"] as [string, string] : [`${v} طلب`, "الطلبات"] as [string, string]}
                      />
                      <Area type="monotone" dataKey="sales" stroke="#B1732E" strokeWidth={2.5} fill="url(#rSales)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Status pie */}
            <Card>
              <CardHeader>
                <CardTitle>توزيع حالات الطلبات</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">حسب الحالة</p>
              </CardHeader>
              <CardContent>
                <div className="h-72 -ml-2 -mr-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusPie}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="value"
                        label={(entry) => `${entry.name}: ${entry.value}`}
                        labelLine={false}
                      >
                        {statusPie.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: "#fff", border: "1px solid #f0ebe5", borderRadius: 12, fontSize: 13 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent transactions */}
          <Card>
            <CardHeader>
              <CardTitle>أحدث المعاملات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 border-b border-border">
                    <tr>
                      <th className="text-right p-3 font-semibold text-muted-foreground">الطلب</th>
                      <th className="text-right p-3 font-semibold text-muted-foreground">المبلغ</th>
                      <th className="text-center p-3 font-semibold text-muted-foreground">الحالة</th>
                      <th className="text-center p-3 font-semibold text-muted-foreground">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.data.slice(0, 10).map((o) => (
                      <tr key={o.id} className="border-b border-border last:border-0">
                        <td className="p-3 font-bold text-primary">#{o.id}</td>
                        <td className="p-3 font-semibold">{formatCurrency(o.total_price)}</td>
                        <td className="p-3 text-center">
                          <Badge variant={o.status === "paid" ? "success" : o.status === "pending" ? "warning" : o.status === "refunded" ? "default" : "destructive"}>
                            {o.status === "paid" ? "مدفوع" : o.status === "pending" ? "معلق" : o.status === "refunded" ? "مسترجع" : "فشل"}
                          </Badge>
                        </td>
                        <td className="p-3 text-center text-muted-foreground text-xs">
                          {new Date(o.created_at).toLocaleDateString("ar")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      ) : null}
    </DashboardLayout>
  );
}
