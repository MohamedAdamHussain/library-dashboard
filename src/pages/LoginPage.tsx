import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Library, Mail, Lock, Eye, EyeOff, AlertCircle, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@library.com");
  const [password, setPassword] = useState("password");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login({ email, password });
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" dir="rtl">
      {/* Right side - Form (RTL) */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-card">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/20">
              <Library className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">لوحة التحكم</h1>
              <p className="text-sm text-muted-foreground">Reading Community Admin</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">مرحباً بعودتك 👋</h2>
            <p className="text-muted-foreground">سجّل دخولك للوصول إلى لوحة الإدارة</p>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 mb-5 text-sm text-destructive">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@library.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pr-10"
                  required
                  autoFocus
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password">كلمة المرور</Label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10 pl-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-muted-foreground cursor-pointer">
                <input type="checkbox" className="rounded border-input text-primary focus:ring-primary" />
                تذكرني
              </label>
              <a href="#" className="text-primary hover:underline font-medium">
                نسيت كلمة المرور؟
              </a>
            </div>

            <Button type="submit" size="lg" loading={loading} className="w-full">
              تسجيل الدخول
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </form>

          {/* Demo credentials hint */}
          <div className="mt-6 rounded-xl bg-secondary-50 border border-secondary-100 p-4 text-sm">
            <p className="font-semibold text-secondary-800 mb-1">بيانات تجريبية للدخول:</p>
            <p className="text-secondary-700">
              البريد: <code className="font-mono bg-white px-1.5 py-0.5 rounded text-xs">admin@library.com</code>
            </p>
            <p className="text-secondary-700">
              كلمة المرور: <code className="font-mono bg-white px-1.5 py-0.5 rounded text-xs">password</code>
            </p>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-8">
            © 2026 Reading Community · جميع الحقوق محفوظة
          </p>
        </div>
      </div>

      {/* Left side - Visual (RTL: this is on the left visually) */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 w-72 h-72 rounded-full bg-secondary-400 blur-3xl" />
          <div className="absolute bottom-20 left-20 w-96 h-96 rounded-full bg-highlight blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-center p-16 text-white">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
              <Library className="h-8 w-8" />
            </div>
            <h2 className="text-4xl font-bold leading-tight mb-4">
              نظام إدارة المكتبة
              <br />
              <span className="text-secondary-300">الإلكترونية المتكامل</span>
            </h2>
            <p className="text-lg text-white/80 leading-relaxed">
              منصة واحدة لإدارة الكتب والمستخدمين والمبيعات والتقارير المالية في بيئة عربية احترافية.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-8">
            {[
              { label: "إدارة الكتب", value: "CRUD كامل" },
              { label: "تقارير مالية", value: "لحظية" },
              { label: "دعم RTL", value: "كامل" },
              { label: "حماية", value: "Sanctum" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 p-4">
                <p className="text-xs text-white/60 mb-1">{item.label}</p>
                <p className="text-lg font-bold">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
