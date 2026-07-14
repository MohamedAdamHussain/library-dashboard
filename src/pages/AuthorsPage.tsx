import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, PenTool, BookOpen } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { LoadingState, EmptyState } from "@/components/ui/States";
import { authorsApi } from "@/lib/api";
import { initials } from "@/lib/utils";
import type { Author } from "@/types";

export function AuthorsPage() {
  const [items, setItems] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Author | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Author | null>(null);
  const [form, setForm] = useState({ name: "", bio: "" });
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    setLoading(true);
    setItems(await authorsApi.list());
    setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", bio: "" });
    setModalOpen(true);
  };
  const openEdit = (a: Author) => {
    setEditing(a);
    setForm({ name: a.name, bio: a.bio ?? "" });
    setModalOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) await authorsApi.update(editing.id, form);
      else await authorsApi.create(form);
      setModalOpen(false);
      fetch();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await authorsApi.delete(deleteTarget.id);
    setDeleteTarget(null);
    fetch();
  };

  return (
    <DashboardLayout title="إدارة المؤلفين" subtitle={`${items.length} مؤلف`}>
      <div className="flex justify-end mb-5">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          إضافة مؤلف
        </Button>
      </div>

      {loading ? (
        <LoadingState className="py-20" />
      ) : items.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<PenTool className="h-8 w-8" />}
              title="لا يوجد مؤلفون"
              description="أضف مؤلفين لربطهم بالكتب"
              action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> إضافة</Button>}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((a) => (
            <Card key={a.id} className="hover:shadow-card-hover hover:border-primary-200 transition-all">
              <CardContent className="p-5">
                <div className="flex items-start gap-3 mb-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-white font-bold">
                    {initials(a.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-foreground truncate">{a.name}</h3>
                    <Badge variant="primary" className="mt-1">
                      <BookOpen className="h-3 w-3" />
                      {a.books_count ?? 0} كتاب
                    </Badge>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(a)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-accent hover:text-primary transition-colors">
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button onClick={() => setDeleteTarget(a)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {a.bio && (
                  <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{a.bio}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {modalOpen && (
        <Dialog
          open
          onClose={() => setModalOpen(false)}
          title={editing ? "تعديل المؤلف" : "إضافة مؤلف"}
          size="sm"
          footer={
            <>
              <Button variant="ghost" onClick={() => setModalOpen(false)}>إلغاء</Button>
              <Button form="author-form" type="submit" loading={saving}>
                {editing ? "حفظ" : "إضافة"}
              </Button>
            </>
          }
        >
          <form id="author-form" onSubmit={save} className="space-y-4">
            <div>
              <Label htmlFor="name">الاسم *</Label>
              <Input
                id="name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="نجيب محفوظ"
              />
            </div>
            <div>
              <Label htmlFor="bio">نبذة</Label>
              <Textarea
                id="bio"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="معلومات عن المؤلف..."
                rows={4}
              />
            </div>
          </form>
        </Dialog>
      )}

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
            هل أنت متأكد من حذف المؤلف <span className="font-bold">"{deleteTarget.name}"</span>؟
          </p>
        </Dialog>
      )}
    </DashboardLayout>
  );
}
