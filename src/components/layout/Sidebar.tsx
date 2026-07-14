import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, BookOpen, FolderTree, Users, ShoppingCart,
  BarChart3, Star, Settings, PenTool, Library, X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const navItems = [
  { to: "/", label: "نظرة عامة", icon: LayoutDashboard, end: true },
  { to: "/books", label: "الكتب", icon: BookOpen },
  { to: "/categories", label: "التصنيفات", icon: FolderTree },
  { to: "/authors", label: "المؤلفون", icon: PenTool },
  { to: "/orders", label: "الطلبات", icon: ShoppingCart },
  { to: "/users", label: "المستخدمون", icon: Users },
  { to: "/reports", label: "التقارير", icon: BarChart3 },
  { to: "/reviews", label: "التقييمات", icon: Star },
  { to: "/settings", label: "الإعدادات", icon: Settings },
];

export function Sidebar({ open, onClose }: SidebarProps) {
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-50 w-72 bg-card border-l border-border transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto",
          "flex flex-col",
          open ? "translate-x-0" : "translate-x-full lg:translate-x-0",
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Library className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground leading-tight">لوحة التحكم</h1>
              <p className="text-xs text-muted-foreground">Reading Community</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-muted-foreground hover:text-foreground rounded-lg p-1.5 hover:bg-accent"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.end
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => onClose()}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-foreground/70 hover:bg-accent hover:text-foreground",
                )}
              >
                <Icon className={cn("h-5 w-5 shrink-0", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border">
          <div className="rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 p-4 text-center">
            <p className="text-xs font-medium text-primary-foreground/80 mb-1">الإصدار 1.0.0</p>
            <p className="text-sm font-bold text-primary-foreground">© Reading Community</p>
          </div>
        </div>
      </aside>
    </>
  );
}
