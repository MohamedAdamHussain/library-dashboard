import { useState, useEffect, type FormEvent } from "react";
import {
  Plus, Search, Filter, Edit2, Trash2, Eye, BookOpen,
  Star, DollarSign, FileText, Image as ImageIcon,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState, LoadingState, ErrorState } from "@/components/ui/States";
import { booksApi, categoriesApi, authorsApi, type BookQuery } from "@/lib/api";
import { formatCurrency, formatDate, truncate } from "@/lib/utils";
import type { Book, Category, Author } from "@/types";

export function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState<BookQuery>({ page: 1, per_page: 8 });
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [viewingBook, setViewingBook] = useState<Book | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Book | null>(null);

  const fetchBooks = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await booksApi.list(query);
      setBooks(res.data);
      setTotal(res.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : "حدث خطأ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [query]);

  useEffect(() => {
    categoriesApi.list().then(setCategories);
    authorsApi.list().then(setAuthors);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setQuery((q) => ({ ...q, search, page: 1 }));
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const openCreate = () => {
    setEditingBook(null);
    setModalOpen(true);
  };
  const openEdit = (b: Book) => {
    setEditingBook(b);
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await booksApi.delete(deleteTarget.id);
      setDeleteTarget(null);
      fetchBooks();
    } catch (e) {
      alert(e instanceof Error ? e.message : "فشل الحذف");
    }
  };

  return (
    <DashboardLayout title="إدارة الكتب" subtitle={`${total} كتاب في المكتبة`}>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="بحث بالعنوان أو رقم ISBN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-10"
          />
        </div>
        <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
          <Filter className="h-4 w-4" />
          فلترة
        </Button>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          إضافة كتاب
        </Button>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <Card className="mb-5">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <Label>التصنيف</Label>
                <Select
                  value={query.category_id ?? ""}
                  onChange={(e) =>
                    setQuery((q) => ({ ...q, category_id: e.target.value ? Number(e.target.value) : undefined, page: 1 }))
                  }
                >
                  <option value="">الكل</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name_ar ?? c.name}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>المؤلف</Label>
                <Select
                  value={query.author_id ?? ""}
                  onChange={(e) =>
                    setQuery((q) => ({ ...q, author_id: e.target.value ? Number(e.target.value) : undefined, page: 1 }))
                  }
                >
                  <option value="">الكل</option>
                  {authors.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>اللغة</Label>
                <Select
                  value={query.language ?? "all"}
                  onChange={(e) =>
                    setQuery((q) => ({ ...q, language: e.target.value as BookQuery["language"], page: 1 }))
                  }
                >
                  <option value="all">الكل</option>
                  <option value="arabic">عربي</option>
                  <option value="english">إنجليزي</option>
                </Select>
              </div>
              <div className="flex items-end gap-2">
                <Button variant="ghost" onClick={() => { setQuery({ page: 1, per_page: 8 }); setSearch(""); }}>
                  إعادة تعيين
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Books grid */}
      {loading ? (
        <LoadingState className="py-20" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchBooks} />
      ) : books.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<BookOpen className="h-8 w-8" />}
              title="لا توجد كتب"
              description="لم يتم العثور على كتب مطابقة. جرب تعديل الفلاتر أو أضف كتاباً جديداً."
              action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> إضافة كتاب</Button>}
            />
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {books.map((book) => (
              <Card key={book.id} className="overflow-hidden hover:shadow-card-hover hover:border-primary-200 transition-all group">
                <div className="relative aspect-[3/4] bg-muted overflow-hidden">
                  {book.image_url ? (
                    <img
                      src={book.image_url}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex gap-1.5">
                    <Badge variant={book.language === "arabic" ? "primary" : "secondary"}>
                      {book.language === "arabic" ? "عربي" : "إنجليزي"}
                    </Badge>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="absolute bottom-3 right-3 left-3 flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 bg-card/95 backdrop-blur-sm"
                        onClick={() => setViewingBook(book)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 bg-card/95 backdrop-blur-sm"
                        onClick={() => openEdit(book)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setDeleteTarget(book)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-bold text-foreground text-sm mb-1 line-clamp-1">{book.title}</h3>
                  <p className="text-xs text-muted-foreground mb-2">
                    {book.authors?.map((a) => a.name).join("، ") || "بدون مؤلف"}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-primary">{formatCurrency(book.price)}</span>
                      {book.ratings_avg ? (
                        <Badge variant="warning"><Star className="h-3 w-3 fill-current" />{book.ratings_avg}</Badge>
                      ) : null}
                    </div>
                    {book.sales_count ? (
                      <span className="text-xs text-muted-foreground">{book.sales_count} مبيعة</span>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Pagination
            className="mt-6"
            page={query.page ?? 1}
            lastPage={Math.ceil(total / (query.per_page ?? 8))}
            total={total}
            perPage={query.per_page ?? 8}
            onPageChange={(p) => setQuery((q) => ({ ...q, page: p }))}
          />
        </>
      )}

      {/* Create/Edit Modal */}
      {modalOpen && (
        <BookFormModal
          book={editingBook}
          categories={categories}
          authors={authors}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setModalOpen(false);
            fetchBooks();
          }}
        />
      )}

      {/* View Modal */}
      {viewingBook && (
        <Dialog
          open
          onClose={() => setViewingBook(null)}
          title={viewingBook.title}
          description={`ISBN: ${viewingBook.isbn}`}
          size="lg"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="sm:col-span-1">
              {viewingBook.image_url ? (
                <img src={viewingBook.image_url} alt={viewingBook.title} className="w-full rounded-xl shadow-md" />
              ) : (
                <div className="aspect-[3/4] rounded-xl bg-muted flex items-center justify-center">
                  <ImageIcon className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
            </div>
            <div className="sm:col-span-2 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">السعر</p>
                  <p className="text-lg font-bold text-primary">{formatCurrency(viewingBook.price)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">التقييم</p>
                  <p className="text-lg font-bold">{viewingBook.ratings_avg ? `${viewingBook.ratings_avg} ★` : "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">اللغة</p>
                  <p className="text-sm font-semibold">{viewingBook.language === "arabic" ? "عربي" : "إنجليزي"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">تاريخ النشر</p>
                  <p className="text-sm font-semibold">{formatDate(viewingBook.publish_date)}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">التصنيفات</p>
                <div className="flex flex-wrap gap-1.5">
                  {viewingBook.categories?.length ? viewingBook.categories.map((c) => (
                    <Badge key={c.id} variant="primary">{c.name_ar ?? c.name}</Badge>
                  )) : <span className="text-sm text-muted-foreground">—</span>}
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">المؤلفون</p>
                <div className="flex flex-wrap gap-1.5">
                  {viewingBook.authors?.length ? viewingBook.authors.map((a) => (
                    <Badge key={a.id} variant="secondary">{a.name}</Badge>
                  )) : <span className="text-sm text-muted-foreground">—</span>}
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">الوصف</p>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  {viewingBook.description || "لا يوجد وصف"}
                </p>
              </div>
            </div>
          </div>
        </Dialog>
      )}

      {/* Delete Confirmation */}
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
                <Trash2 className="h-4 w-4" />
                حذف نهائي
              </Button>
            </>
          }
        >
          <p className="text-sm text-foreground">
            هل أنت متأكد من حذف الكتاب{" "}
            <span className="font-bold">"{truncate(deleteTarget.title, 40)}"</span>؟
            لا يمكن التراجع عن هذا الإجراء. سيتم حذف الكتاب وملفاته نهائياً.
          </p>
        </Dialog>
      )}
    </DashboardLayout>
  );
}

// ============================================================
// Book Form Modal
// ============================================================
interface BookFormModalProps {
  book: Book | null;
  categories: Category[];
  authors: Author[];
  onClose: () => void;
  onSaved: () => void;
}

function BookFormModal({ book, categories, authors, onClose, onSaved }: BookFormModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: book?.title ?? "",
    isbn: book?.isbn ?? "",
    description: book?.description ?? "",
    price: book?.price ?? 0,
    language: book?.language ?? "arabic" as const,
    file_type: book?.file_type ?? "pdf" as const,
    publish_date: book?.publish_date ?? new Date().toISOString().slice(0, 10),
    categoryIds: book?.categories?.map((c) => c.id) ?? [],
    authorIds: book?.authors?.map((a) => a.id) ?? [],
  });
  const [imagePreview, setImagePreview] = useState<string | null>(book?.image_url ?? null);
  const [filePreview, setFilePreview] = useState<string | null>(book?.file_path ?? null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload = {
        ...form,
        categoryIds: form.categoryIds,
        authorIds: form.authorIds,
      };
      if (book) {
        await booksApi.update(book.id, payload);
      } else {
        await booksApi.create(payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل الحفظ");
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (id: number) => {
    setForm((f) => ({
      ...f,
      categoryIds: f.categoryIds.includes(id)
        ? f.categoryIds.filter((x) => x !== id)
        : [...f.categoryIds, id],
    }));
  };
  const toggleAuthor = (id: number) => {
    setForm((f) => ({
      ...f,
      authorIds: f.authorIds.includes(id)
        ? f.authorIds.filter((x) => x !== id)
        : [...f.authorIds, id],
    }));
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={book ? "تعديل كتاب" : "إضافة كتاب جديد"}
      description={book ? `تعديل بيانات: ${book.title}` : "املأ بيانات الكتاب الجديد"}
      size="xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>إلغاء</Button>
          <Button type="submit" form="book-form" loading={loading}>
            {book ? "حفظ التعديلات" : "إضافة الكتاب"}
          </Button>
        </>
      }
    >
      <form id="book-form" onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Label htmlFor="title">عنوان الكتاب *</Label>
            <Input
              id="title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="مثال: ظل الريح"
            />
          </div>

          <div>
            <Label htmlFor="isbn">رقم ISBN *</Label>
            <Input
              id="isbn"
              required
              value={form.isbn}
              onChange={(e) => setForm({ ...form, isbn: e.target.value })}
              placeholder="978-0-00-000000-0"
              dir="ltr"
            />
          </div>

          <div>
            <Label htmlFor="price">السعر (USD) *</Label>
            <div className="relative">
              <DollarSign className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="pr-10"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="language">اللغة *</Label>
            <Select
              id="language"
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value as Book["language"] })}
            >
              <option value="arabic">عربي</option>
              <option value="english">إنجليزي</option>
            </Select>
          </div>

          <div>
            <Label htmlFor="file_type">نوع الملف *</Label>
            <Select
              id="file_type"
              value={form.file_type}
              onChange={(e) => setForm({ ...form, file_type: e.target.value as Book["file_type"] })}
            >
              <option value="pdf">PDF</option>
              <option value="epub">EPUB</option>
            </Select>
          </div>

          <div>
            <Label htmlFor="publish_date">تاريخ النشر *</Label>
            <Input
              id="publish_date"
              type="date"
              required
              value={form.publish_date}
              onChange={(e) => setForm({ ...form, publish_date: e.target.value })}
            />
          </div>
        </div>

        <div>
          <Label htmlFor="description">الوصف</Label>
          <Textarea
            id="description"
            value={form.description ?? ""}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="ملخص عن محتوى الكتاب..."
            rows={3}
          />
        </div>

        {/* Image upload */}
        <div>
          <Label>صورة الغلاف</Label>
          <div className="flex items-center gap-4">
            <div className="h-28 w-20 rounded-xl bg-muted border-2 border-dashed border-border overflow-hidden flex items-center justify-center">
              {imagePreview ? (
                <img src={imagePreview} alt="معاينة" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="h-8 w-8 text-muted-foreground" />
              )}
            </div>
            <label className="cursor-pointer">
              <span className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium hover:bg-accent hover:border-primary-200 transition-colors">
                <ImageIcon className="h-4 w-4" />
                اختر صورة
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setImagePreview(URL.createObjectURL(f));
                  }
                }}
              />
            </label>
            <p className="text-xs text-muted-foreground">JPG, PNG, WebP — حد أقصى 2MB</p>
          </div>
        </div>

        {/* File upload */}
        <div>
          <Label>ملف الكتاب (PDF / EPUB)</Label>
          <div className="rounded-xl border-2 border-dashed border-border p-4">
            <label className="cursor-pointer flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary">
                <FileText className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">
                  {filePreview ? "تم اختيار ملف" : "اختر ملف الكتاب"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {filePreview ?? "PDF أو EPUB — حد أقصى 10MB"}
                </p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-accent">
                استعراض
              </span>
              <input
                type="file"
                accept=".pdf,.epub"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setFilePreview(f.name);
                }}
              />
            </label>
          </div>
        </div>

        {/* Categories */}
        <div>
          <Label>التصنيفات</Label>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleCategory(c.id)}
                className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors ${
                  form.categoryIds.includes(c.id)
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-foreground border-border hover:bg-accent"
                }`}
              >
                {c.name_ar ?? c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Authors */}
        <div>
          <Label>المؤلفون</Label>
          <div className="flex flex-wrap gap-2">
            {authors.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => toggleAuthor(a.id)}
                className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors ${
                  form.authorIds.includes(a.id)
                    ? "bg-secondary text-secondary-foreground border-secondary"
                    : "bg-card text-foreground border-border hover:bg-accent"
                }`}
              >
                {a.name}
              </button>
            ))}
          </div>
        </div>
      </form>
    </Dialog>
  );
}
