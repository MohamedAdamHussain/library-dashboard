import { useState, useEffect } from "react";
import {
  Search, Eye, Ban, CheckCircle, Trash2, Users as UsersIcon,
  Mail, Calendar, ShoppingCart, DollarSign,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { Pagination } from "@/components/ui/Pagination";
import { LoadingState, EmptyState } from "@/components/ui/States";
import { usersApi, type UserQuery } from "@/lib/api";
import { formatCurrency, formatDate, initials, timeAgo } from "@/lib/utils";
import type { User, Order } from "@/types";

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState<UserQuery>({ page: 1, per_page: 10 });
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<{ user: User; orders: Order[] } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const fetch = async () => {
    setLoading(true);
    const res = await usersApi.list(query);
    setUsers(res.data);
    setTotal(res.total);
    setLoading(false);
  };
  useEffect(() => { fetch(); }, [query]);

  useEffect(() => {
    const t = setTimeout(() => setQuery((q) => ({ ...q, search, page: 1 })), 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleBlock = async (u: User) => {
    if (u.status === "blocked") await usersApi.unblock(u.id);
    else await usersApi.block(u.id);
    fetch();
  };

  const viewUser = async (u: User) => {
    const data = await usersApi.get(u.id);
    setViewing(data);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await usersApi.delete(deleteTarget.id);
    setDeleteTarget(null);
    fetch();
  };

  return (
    <DashboardLayout title="إدارة المستخدمين" subtitle={`${total} مستخدم`}>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="بحث بالاسم أو البريد الإلكتروني..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-10"
          />
        </div>
        <Select
          value={query.status ?? "all"}
          onChange={(e) => setQuery((q) => ({ ...q, status: e.target.value as UserQuery["status"], page: 1 }))}
          className="sm:w-48"
        >
          <option value="all">كل الحالات</option>
          <option value="active">نشط</option>
          <option value="blocked">محظور</option>
        </Select>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingState className="py-20" />
      ) : users.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<UsersIcon className="h-8 w-8" />}
              title="لا يوجد مستخدمون"
              description="لم يتم العثور على مستخدمين مطابقين"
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
                    <th className="text-right p-4 font-semibold text-muted-foreground">المستخدم</th>
                    <th className="text-right p-4 font-semibold text-muted-foreground hidden md:table-cell">البريد</th>
                    <th className="text-center p-4 font-semibold text-muted-foreground hidden lg:table-cell">الطلبات</th>
                    <th className="text-center p-4 font-semibold text-muted-foreground hidden lg:table-cell">الإنفاق</th>
                    <th className="text-center p-4 font-semibold text-muted-foreground">الحالة</th>
                    <th className="text-center p-4 font-semibold text-muted-foreground hidden sm:table-cell">تاريخ التسجيل</th>
                    <th className="text-center p-4 font-semibold text-muted-foreground">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-border last:border-0 hover:bg-accent/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold">
                            {initials(u.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground truncate">{u.name}</p>
                            <p className="text-xs text-muted-foreground md:hidden truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <span className="text-muted-foreground" dir="ltr">{u.email}</span>
                      </td>
                      <td className="p-4 text-center hidden lg:table-cell">
                        <Badge variant="outline">{u.orders_count ?? 0}</Badge>
                      </td>
                      <td className="p-4 text-center hidden lg:table-cell font-semibold text-success">
                        {formatCurrency(u.total_spent ?? 0)}
                      </td>
                      <td className="p-4 text-center">
                        <Badge variant={u.status === "active" ? "success" : "destructive"}>
                          {u.status === "active" ? "نشط" : "محظور"}
                        </Badge>
                      </td>
                      <td className="p-4 text-center hidden sm:table-cell text-muted-foreground text-xs">
                        {timeAgo(u.created_at)}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => viewUser(u)}
                            title="عرض"
                            className="p-1.5 rounded-lg text-muted-foreground hover:bg-accent hover:text-primary transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleBlock(u)}
                            title={u.status === "blocked" ? "إلغاء الحظر" : "حظر"}
                            className={`p-1.5 rounded-lg transition-colors ${
                              u.status === "blocked"
                                ? "text-success hover:bg-success/10"
                                : "text-warning hover:bg-warning/10"
                            }`}
                          >
                            {u.status === "blocked" ? <CheckCircle className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                          </button>
                          <button
                            onClick={() => setDeleteTarget(u)}
                            title="حذف"
                            className="p-1.5 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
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

      {/* View User Dialog */}
      {viewing && (
        <Dialog
          open
          onClose={() => setViewing(null)}
          title="ملف المستخدم"
          size="lg"
        >
          <div className="space-y-5">
            {/* User header */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/50">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground text-lg font-bold">
                {initials(viewing.user.name)}
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">{viewing.user.name}</h3>
                <p className="text-sm text-muted-foreground" dir="ltr">{viewing.user.email}</p>
                <Badge variant={viewing.user.status === "active" ? "success" : "destructive"} className="mt-1">
                  {viewing.user.status === "active" ? "نشط" : "محظور"}
                </Badge>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <ShoppingCart className="h-4 w-4" />
                    <span className="text-xs">إجمالي الطلبات</span>
                  </div>
                  <p className="text-xl font-bold text-foreground">{viewing.orders.length}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <DollarSign className="h-4 w-4" />
                    <span className="text-xs">إجمالي الإنفاق</span>
                  </div>
                  <p className="text-xl font-bold text-success">
                    {formatCurrency(viewing.orders.reduce((s, o) => s + o.total_price, 0))}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Calendar className="h-4 w-4" />
                    <span className="text-xs">تاريخ التسجيل</span>
                  </div>
                  <p className="text-sm font-bold text-foreground">{formatDate(viewing.user.created_at)}</p>
                </CardContent>
              </Card>
            </div>

            {/* Orders */}
            <div>
              <h4 className="font-bold text-foreground mb-3">سجل الطلبات</h4>
              {viewing.orders.length === 0 ? (
                <EmptyState title="لا توجد طلبات" description="هذا المستخدم لم يقم بأي طلبات بعد" />
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {viewing.orders.map((o) => (
                    <div key={o.id} className="flex items-center justify-between p-3 rounded-xl border border-border hover:bg-accent/30 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-primary text-sm">#{o.id}</span>
                        <div>
                          <p className="text-sm font-semibold">{o.items?.length ?? 0} كتاب</p>
                          <p className="text-xs text-muted-foreground">{formatDate(o.created_at, true)}</p>
                        </div>
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-bold">{formatCurrency(o.total_price)}</p>
                        <Badge variant={o.status === "paid" ? "success" : o.status === "pending" ? "warning" : "destructive"}>
                          {o.status === "paid" ? "مدفوع" : o.status === "pending" ? "معلق" : o.status === "failed" ? "فشل" : "مسترجع"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Dialog>
      )}

      {/* Delete */}
      {deleteTarget && (
        <Dialog
          open
          onClose={() => setDeleteTarget(null)}
          title="حذف المستخدم"
          size="sm"
          footer={
            <>
              <Button variant="ghost" onClick={() => setDeleteTarget(null)}>إلغاء</Button>
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" /> حذف نهائي
              </Button>
            </>
          }
        >
          <p className="text-sm">
            هل أنت متأكد من حذف المستخدم <span className="font-bold">"{deleteTarget.name}"</span>؟
            سيتم الاحتفاظ بسجل مشترياته لأغراض التدقيق.
          </p>
        </Dialog>
      )}
    </DashboardLayout>
  );
}
