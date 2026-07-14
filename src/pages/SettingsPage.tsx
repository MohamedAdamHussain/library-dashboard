import { useState } from "react";
import {
  Settings as SettingsIcon, Globe, Palette, CreditCard,
  Bell, Shield, Save, Mail, Lock, ToggleLeft, ToggleRight,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<"general" | "appearance" | "payment" | "notifications" | "security">("general");
  const [saved, setSaved] = useState(false);

  const tabs = [
    { id: "general", label: "عام", icon: Globe },
    { id: "appearance", label: "المظهر", icon: Palette },
    { id: "payment", label: "الدفع", icon: CreditCard },
    { id: "notifications", label: "الإشعارات", icon: Bell },
    { id: "security", label: "الأمان", icon: Shield },
  ] as const;

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <DashboardLayout title="الإعدادات" subtitle="إدارة إعدادات النظام">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar tabs */}
        <Card className="lg:col-span-1 h-fit">
          <CardContent className="p-3">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                      activeTab === tab.id
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-foreground/70 hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </CardContent>
        </Card>

        {/* Content */}
        <div className="lg:col-span-3 space-y-5">
          {activeTab === "general" && (
            <Card>
              <CardHeader>
                <CardTitle>الإعدادات العامة</CardTitle>
                <CardDescription>إعدادات النظام الأساسية</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="site_name">اسم المكتبة</Label>
                    <Input id="site_name" defaultValue="Reading Community" />
                  </div>
                  <div>
                    <Label htmlFor="site_email">البريد الرسمي</Label>
                    <Input id="site_email" type="email" defaultValue="admin@library.com" dir="ltr" />
                  </div>
                  <div>
                    <Label htmlFor="default_lang">اللغة الافتراضية</Label>
                    <Select id="default_lang" defaultValue="ar">
                      <option value="ar">العربية</option>
                      <option value="en">English</option>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="currency">العملة</Label>
                    <Select id="currency" defaultValue="USD">
                      <option value="USD">دولار أمريكي (USD)</option>
                      <option value="SAR">ريال سعودي (SAR)</option>
                      <option value="AED">درهم إماراتي (AED)</option>
                      <option value="EGP">جنيه مصري (EGP)</option>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="description">وصف المكتبة</Label>
                  <Textarea
                    id="description"
                    defaultValue="نظام إدارة مكتبة إلكترونية متكامل يخدم القراء وأصحاب المكتبات في بيئة عربية احترافية."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "appearance" && (
            <Card>
              <CardHeader>
                <CardTitle>المظهر والألوان</CardTitle>
                <CardDescription>تخصيص هوية لوحة التحكم</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <Label>الوضع الافتراضي</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="flex items-center gap-3 p-4 rounded-xl border-2 border-primary bg-primary/5">
                      <div className="h-10 w-10 rounded-lg bg-card border border-border" />
                      <div className="text-right">
                        <p className="font-semibold text-sm">فاتح</p>
                        <p className="text-xs text-muted-foreground">الوضع الافتراضي</p>
                      </div>
                    </button>
                    <button className="flex items-center gap-3 p-4 rounded-xl border-2 border-border hover:bg-accent">
                      <div className="h-10 w-10 rounded-lg bg-gray-900" />
                      <div className="text-right">
                        <p className="font-semibold text-sm">داكن</p>
                        <p className="text-xs text-muted-foreground">للقراءة الليلية</p>
                      </div>
                    </button>
                  </div>
                </div>
                <div>
                  <Label>اللون الأساسي</Label>
                  <div className="flex gap-3 flex-wrap">
                    {[
                      { name: "بني دافئ", color: "#B1732E", active: true },
                      { name: "أزرق", color: "#3B82F6" },
                      { name: "أخضر", color: "#10B981" },
                      { name: "بنفسجي", color: "#8B5CF6" },
                      { name: "أحمر", color: "#EF4444" },
                    ].map((c) => (
                      <button
                        key={c.color}
                        className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                          c.active ? "border-primary" : "border-border hover:border-primary-200"
                        }`}
                      >
                        <span
                          className="h-8 w-8 rounded-lg"
                          style={{ backgroundColor: c.color }}
                        />
                        <span className="text-sm font-medium">{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "payment" && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>بوابة الدفع (Stripe)</CardTitle>
                  <CardDescription>إعدادات الربط مع Stripe</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
                    <div>
                      <p className="font-semibold text-sm">تفعيل الدفع الإلكتروني</p>
                      <p className="text-xs text-muted-foreground">السماح للعملاء بالدفع عبر بطاقات الائتمان</p>
                    </div>
                    <ToggleRight className="h-8 w-8 text-success" />
                  </div>
                  <div>
                    <Label htmlFor="stripe_pk">Publishable Key</Label>
                    <Input id="stripe_pk" type="password" placeholder="pk_live_..." dir="ltr" />
                  </div>
                  <div>
                    <Label htmlFor="stripe_sk">Secret Key</Label>
                    <Input id="stripe_sk" type="password" placeholder="sk_live_..." dir="ltr" />
                  </div>
                  <div>
                    <Label htmlFor="webhook">Webhook Endpoint</Label>
                    <Input
                      id="webhook"
                      readOnly
                      value="https://api.library.com/api/stripe/webhook"
                      dir="ltr"
                      className="bg-muted/50 font-mono text-xs"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>سياسة الاسترجاع</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="refund_days">فترة الاسترجاع (أيام)</Label>
                      <Input id="refund_days" type="number" defaultValue={14} />
                    </div>
                    <div>
                      <Label htmlFor="refund_percent">نسبة الاسترجاع (%)</Label>
                      <Input id="refund_percent" type="number" defaultValue={100} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {activeTab === "notifications" && (
            <Card>
              <CardHeader>
                <CardTitle>إعدادات الإشعارات</CardTitle>
                <CardDescription>تحكم في الإشعارات المرسلة</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: "إشعار طلب جديد", desc: "تنبيه عند استلام طلب جديد", enabled: true },
                  { label: "تقرير يومي", desc: "ملخص يومي للنشاط", enabled: true },
                  { label: "مستخدم جديد", desc: "تنبيه عند تسجيل مستخدم جديد", enabled: false },
                  { label: "تقييم منخفض", desc: "تنبيه عند تقييم أقل من 3 نجوم", enabled: true },
                  { label: "تنبيه أمان", desc: "تنبيه محاولات دخول مشبوهة", enabled: true },
                ].map((n) => (
                  <div key={n.label} className="flex items-center justify-between p-3 rounded-xl border border-border hover:bg-accent/30">
                    <div>
                      <p className="font-semibold text-sm">{n.label}</p>
                      <p className="text-xs text-muted-foreground">{n.desc}</p>
                    </div>
                    {n.enabled
                      ? <ToggleRight className="h-7 w-7 text-success cursor-pointer" />
                      : <ToggleLeft className="h-7 w-7 text-muted-foreground cursor-pointer" />
                    }
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {activeTab === "security" && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>تغيير كلمة المرور</CardTitle>
                  <CardDescription>تحديث كلمة مرور حساب المدير</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="current_pass">كلمة المرور الحالية</Label>
                    <Input id="current_pass" type="password" placeholder="••••••••" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="new_pass">كلمة المرور الجديدة</Label>
                      <Input id="new_pass" type="password" placeholder="••••••••" />
                    </div>
                    <div>
                      <Label htmlFor="confirm_pass">تأكيد كلمة المرور</Label>
                      <Input id="confirm_pass" type="password" placeholder="••••••••" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>إعدادات الأمان</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { label: "المصادقة الثنائية (2FA)", desc: "حماية إضافية عبر رمز يُرسل للجوال", enabled: false },
                    { label: "تقييد IP", desc: "السماح بالدخول من عناوين IP محددة فقط", enabled: false },
                    { label: "انتهاء الجلسة التلقائي", desc: "تسجيل خروج تلقائي بعد 30 دقيقة من الخمول", enabled: true },
                    { label: "تسجيل العمليات", desc: "تسجيل كل العمليات الحساسة لأغراض التدقيق", enabled: true },
                  ].map((s) => (
                    <div key={s.label} className="flex items-center justify-between p-3 rounded-xl border border-border">
                      <div>
                        <p className="font-semibold text-sm">{s.label}</p>
                        <p className="text-xs text-muted-foreground">{s.desc}</p>
                      </div>
                      {s.enabled
                        ? <ToggleRight className="h-7 w-7 text-success cursor-pointer" />
                        : <ToggleLeft className="h-7 w-7 text-muted-foreground cursor-pointer" />
                      }
                    </div>
                  ))}
                </CardContent>
              </Card>
            </>
          )}

          {/* Save bar */}
          <div className="flex items-center justify-end gap-3">
            {saved && (
              <Badge variant="success">
                <Save className="h-3 w-3" />
                تم الحفظ
              </Badge>
            )}
            <Button variant="outline">إلغاء</Button>
            <Button onClick={handleSave}>
              <Save className="h-4 w-4" />
              حفظ التغييرات
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
