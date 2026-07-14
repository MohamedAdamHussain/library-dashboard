import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, FolderTree, BookOpen } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { LoadingState, EmptyState } from "@/components/ui/States";
import { categoriesApi } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Category } from "@/types";

export function CategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: "", name_ar: "" });
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    setLoading(true);
    setItems(await categoriesApi.list());
    setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", name_ar: "" });
    setModalOpen(true);
  };
  const openEdit = (c: Category) => {
    setEditing(c);
    setForm({ name: c.name, name_ar: c.name_ar ?? "" });
    setModalOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) await categoriesApi.update(editing.id, form);
      else await categoriesApi.create(form);
      setModalOpen(false);
      fetch();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await categoriesApi.delete(deleteTarget.id);
    setDeleteTarget(null);
    fetch();
  };

  return (
    <DashboardLayout title="إدارة التصنيفات" subtitle={`${items.length} تصنيف`}>
      <div className="flex justify-end mb-5">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          إضافة تصنيف
        </Button>
      </div>

      {loading ? (
        <LoadingState className="py-20" />
      ) : items.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<FolderTree className="h-8 w-8" />}
              title="لا توجد تصنيفات"
              description="ابدأ بإضافة تصنيفات لتنظيم الكتب"
              action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> إضافة</Button>}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((c) => (
            <Card key={c.id} className="hover:shadow-card-hover hover:border-primary-200 transition-all">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary">
                    <FolderTree className="h-5 w-5" />
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-accent hover:text-primary transition-colors">
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button onClick={() => setDeleteTarget(c)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <h3 className="font-bold text-foreground mb-1">{c.name_ar ?? c.name}</h3>
                <p className="text-xs text-muted-foreground mb-3" dir="ltr">{c.name}</p>
                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <Badge variant="primary">
                    <BookOpen className="h-3 w-3" />
                    {c.books_count ?? 0} كتاب
                  </Badge>
                  <span className="text-xs text-muted-foreground">{formatDate(c.created_at)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {modalOpen && (
        <Dialog
          open
          onClose={() => setModalOpen(false)}
          title={editing ? "تعديل التصنيف" : "إضافة تصنيف"}
          size="sm"
          footer={
            <>
              <Button variant="ghost" onClick={() => setModalOpen(false)}>إلغاء</Button>
              <Button form="cat-form" type="submit" loading={saving}>
                {editing ? "حفظ" : "إضافة"}
              </Button>
            </>
          }
        >
          <form id="cat-form" onSubmit={save} className="space-y-4">
            <div>
              <Label htmlFor="name">الاسم (إنجليزي) *</Label>
              <Input
                id="name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Novel"
                dir="ltr"
              />
            </div>
            <div>
              <Label htmlFor="name_ar">الاسم (عربي)</Label>
              <Input
                id="name_ar"
                value={form.name_ar}
                onChange={(e) => setForm({ ...form, name_ar: e.target.value })}
                placeholder="رواية"
              />
            </div>
          </form>
        </Dialog>
      )}

      {/* Delete */}
      {deleteTarget && (
        <Dialog
          open
          onClose={() => setDeleteTarget(null)}
          title="تأكيد الحذف"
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
            هل أنت متأكد من حذف التصنيف <span className="font-bold">"{deleteTarget.name_ar ?? deleteTarget.name}"</span>؟
          </p>
        </Dialog>
      )}
    </DashboardLayout>
  );
}
