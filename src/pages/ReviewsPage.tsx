import { useState, useEffect } from "react";
import { Star, Trash2, MessageSquare, BookOpen } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Dialog } from "@/components/ui/Dialog";
import { LoadingState, EmptyState } from "@/components/ui/States";
import { ratingsApi } from "@/lib/api";
import { timeAgo, initials, truncate } from "@/lib/utils";
import type { Rating } from "@/types";

export function ReviewsPage() {
  const [items, setItems] = useState<Rating[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "positive" | "negative">("all");
  const [deleteTarget, setDeleteTarget] = useState<Rating | null>(null);

  const fetch = async () => {
    setLoading(true);
    setItems(await ratingsApi.list());
    setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await ratingsApi.delete(deleteTarget.id);
    setDeleteTarget(null);
    fetch();
  };

  const filtered = items.filter((r) => {
    if (filter === "positive") return r.stars >= 4;
    if (filter === "negative") return r.stars <= 2;
    return true;
  });

  const avgRating = items.length
    ? (items.reduce((s, r) => s + r.stars, 0) / items.length).toFixed(1)
    : "0";

  return (
    <DashboardLayout title="إدارة التقييمات" subtitle={`${items.length} تقييم`}>
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">متوسط التقييم</p>
                <p className="text-3xl font-bold text-secondary">{avgRating}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-50 text-secondary">
                <Star className="h-6 w-6 fill-current" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground mb-1">تقييمات إيجابية</p>
            <p className="text-3xl font-bold text-success">
              {items.filter((r) => r.stars >= 4).length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground mb-1">تقييمات سلبية</p>
            <p className="text-3xl font-bold text-destructive">
              {items.filter((r) => r.stars <= 2).length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 mb-5">
        <Select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
          className="w-48"
        >
          <option value="all">كل التقييمات</option>
          <option value="positive">إيجابية (4-5 نجوم)</option>
          <option value="negative">سلبية (1-2 نجوم)</option>
        </Select>
      </div>

      {/* List */}
      {loading ? (
        <LoadingState className="py-20" />
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<MessageSquare className="h-8 w-8" />}
              title="لا توجد تقييمات"
              description="لم يتم العثور على تقييمات مطابقة"
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <Card key={r.id} className="hover:shadow-card-hover transition-all">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  {/* User */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                      {initials(r.user?.name ?? "?")}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="font-bold text-foreground">{r.user?.name}</p>
                      <span className="text-xs text-muted-foreground">{timeAgo(r.created_at)}</span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${i < r.stars ? "fill-secondary text-secondary" : "text-muted-foreground/30"}`}
                          />
                        ))}
                      </div>
                      <Badge variant={r.stars >= 4 ? "success" : r.stars >= 3 ? "warning" : "destructive"}>
                        {r.stars} نجوم
                      </Badge>
                    </div>
                    <p className="text-sm text-foreground/80 leading-relaxed mb-2">
                      {r.comment || "بدون تعليق"}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>عن كتاب: </span>
                      <span className="font-semibold text-foreground">{r.book?.title}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <button
                    onClick={() => setDeleteTarget(r)}
                    className="p-2 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {deleteTarget && (
        <Dialog
          open
          onClose={() => setDeleteTarget(null)}
          title="حذف التقييم"
          size="sm"
          footer={
            <>
              <Button variant="ghost" onClick={() => setDeleteTarget(null)}>إلغاء</Button>
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" /> حذف
              </Button>
            </>
          }
        >
          <p className="text-sm">
            هل تريد حذف تقييم المستخدم <span className="font-bold">{deleteTarget.user?.name}</span> على كتاب{" "}
            <span className="font-bold">"{truncate(deleteTarget.book?.title ?? "", 30)}"</span>؟
          </p>
        </Dialog>
      )}
    </DashboardLayout>
  );
}
