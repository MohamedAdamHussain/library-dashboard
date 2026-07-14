import { useState, useEffect } from "react";
import {
  Search, Eye, ShoppingCart, DollarSign, Calendar, User as UserIcon,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { Pagination } from "@/components/ui/Pagination";
import { LoadingState, EmptyState } from "@/components/ui/States";
import { ordersApi, type OrderQuery } from "@/lib/api";
import { formatCurrency, formatDate, initials } from "@/lib/utils";
import type { Order } from "@/types";

const statusMap: Record<Order["status"], { label: string; variant: "success" | "warning" | "destructive" | "default" }> = {
  paid: { label: "مدفوع", variant: "success" },
  pending: { label: "قيد الانتظار", variant: "warning" },
  failed: { label: "فشل", variant: "destructive" },
  refunded: { label: "مسترجع", variant: "default" },
};

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState<OrderQuery>({ page: 1, per_page: 10 });
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<Order | null>(null);

  const fetch = async () => {
    setLoading(true);
    const res = await ordersApi.list(query);
    setOrders(res.data);
    setTotal(res.total);
    setLoading(false);
  };
  useEffect(() => { fetch(); }, [query]);

  useEffect(() => {
    const t = setTimeout(() => setQuery((q) => ({ ...q, search, page: 1 })), 400);
    return () => clearTimeout(t);
  }, [search]);

  const viewOrder = async (o: Order) => {
    const data = await ordersApi.get(o.id);
    setViewing(data);
  };

  return (
    <DashboardLayout title="إدارة الطلبات" subtitle={`${total} طلب`}>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="بحث برقم الطلب أو اسم المستخدم..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-10"
          />
        </div>
        <Select
          value={query.status ?? "all"}
          onChange={(e) => setQuery((q) => ({ ...q, status: e.target.value as OrderQuery["status"], page: 1 }))}
          className="sm:w-44"
        >
          <option value="all">كل الحالات</option>
          <option value="paid">مدفوع</option>
          <option value="pending">قيد الانتظار</option>
          <option value="failed">فشل</option>
          <option value="refunded">مسترجع</option>
        </Select>
        <Select
          value={query.period ?? "all"}
          onChange={(e) => setQuery((q) => ({ ...q, period: e.target.value as OrderQuery["period"], page: 1 }))}
          className="sm:w-44"
        >
          <option value="all">كل الفترات</option>
          <option value="daily">آخر 24 ساعة</option>
          <option value="weekly">آخر أسبوع</option>
          <option value="monthly">آخر شهر</option>
        </Select>
      </div>

      {loading ? (
        <LoadingState className="py-20" />
      ) : orders.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<ShoppingCart className="h-8 w-8" />}
              title="لا توجد طلبات"
              description="لم يتم العثور على طلبات مطابقة"
            />
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 border-b border-border">
                  <tr>
                    <th className="text-right p-4 font-semibold text-muted-foreground">رقم الطلب</th>
                    <th className="text-right p-4 font-semibold text-muted-foreground">العميل</th>
                    <th className="text-center p-4 font-semibold text-muted-foreground hidden md:table-cell">عدد الكتب</th>
                    <th className="text-center p-4 font-semibold text-muted-foreground">المبلغ</th>
                    <th className="text-center p-4 font-semibold text-muted-foreground">الحالة</th>
                    <th className="text-center p-4 font-semibold text-muted-foreground hidden sm:table-cell">التاريخ</th>
                    <th className="text-center p-4 font-semibold text-muted-foreground">عرض</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => {
                    const s = statusMap[o.status];
                    return (
                      <tr key={o.id} className="border-b border-border last:border-0 hover:bg-accent/30 transition-colors">
                        <td className="p-4">
                          <span className="font-bold text-primary">#{o.id}</span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold">
                              {initials(o.user?.name ?? "?")}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-foreground truncate">{o.user?.name}</p>
                              <p className="text-xs text-muted-foreground truncate" dir="ltr">{o.user?.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-center hidden md:table-cell">
                          <Badge variant="outline">{o.items?.length ?? 0}</Badge>
                        </td>
                        <td className="p-4 text-center font-bold text-foreground">
                          {formatCurrency(o.total_price)}
                        </td>
                        <td className="p-4 text-center">
                          <Badge variant={s.variant}>{s.label}</Badge>
                        </td>
                        <td className="p-4 text-center hidden sm:table-cell text-muted-foreground text-xs">
                          {formatDate(o.created_at, true)}
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => viewOrder(o)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:bg-accent hover:text-primary transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Pagination
            className="mt-6"
            page={query.page ?? 1}
            lastPage={Math.ceil(total / (query.per_page ?? 10))}
            total={total}
            perPage={query.per_page ?? 10}
            onPageChange={(p) => setQuery((q) => ({ ...q, page: p }))}
          />
        </>
      )}

      {/* View Order */}
      {viewing && (
        <Dialog
          open
          onClose={() => setViewing(null)}
          title={`تفاصيل الطلب #${viewing.id}`}
          size="lg"
        >
          <div className="space-y-5">
            {/* Status & summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Calendar className="h-4 w-4" />
                    <span className="text-xs">التاريخ</span>
                  </div>
                  <p className="text-sm font-bold">{formatDate(viewing.created_at, true)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <DollarSign className="h-4 w-4" />
                    <span className="text-xs">المبلغ</span>
                  </div>
                  <p className="text-sm font-bold text-success">{formatCurrency(viewing.total_price)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <ShoppingCart className="h-4 w-4" />
                    <span className="text-xs">العناصر</span>
                  </div>
                  <p className="text-sm font-bold">{viewing.items?.length ?? 0}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <UserIcon className="h-4 w-4" />
                    <span className="text-xs">الحالة</span>
                  </div>
                  <Badge variant={statusMap[viewing.status].variant}>{statusMap[viewing.status].label}</Badge>
                </CardContent>
              </Card>
            </div>

            {/* Customer */}
            {viewing.user && (
              <div>
                <h4 className="font-bold mb-2">العميل</h4>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold">
                    {initials(viewing.user.name)}
                  </div>
                  <div>
                    <p className="font-semibold">{viewing.user.name}</p>
                    <p className="text-sm text-muted-foreground" dir="ltr">{viewing.user.email}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Items */}
            <div>
              <h4 className="font-bold mb-3">الكتب المشتراة</h4>
              <div className="space-y-2">
                {viewing.items?.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl border border-border">
                    {item.book?.image_url ? (
                      <img src={item.book.image_url} alt={item.book.title} className="h-12 w-9 rounded-md object-cover" />
                    ) : (
                      <div className="h-12 w-9 rounded-md bg-muted" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{item.book?.title}</p>
                      <p className="text-xs text-muted-foreground">{item.book?.authors?.map((a) => a.name).join("، ")}</p>
                    </div>
                    <p className="font-bold text-sm">{formatCurrency(item.price)}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment */}
            {viewing.payment && (
              <div>
                <h4 className="font-bold mb-2">معلومات الدفع</h4>
                <div className="rounded-xl border border-border p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">طريقة الدفع</span>
                    <span className="font-semibold uppercase">{viewing.payment.method ?? "بطاقة ائتمان"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">معرف المعاملة</span>
                    <span className="font-mono text-xs" dir="ltr">{viewing.payment.transaction_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">تاريخ الدفع</span>
                    <span className="font-semibold">{formatDate(viewing.payment.paid_at, true)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-border">
                    <span className="font-semibold">الإجمالي</span>
                    <span className="font-bold text-success text-base">{formatCurrency(viewing.payment.amount)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Dialog>
      )}
    </DashboardLayout>
  );
}
