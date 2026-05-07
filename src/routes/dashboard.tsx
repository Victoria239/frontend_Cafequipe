import { createFileRoute, Outlet, Navigate, useRouterState } from "@tanstack/react-router";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { useAuth, ROLE_LABELS } from "@/lib/auth";
import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/dashboard")({
  component: DashboardLayout,
});

function DashboardLayout() {
  const { user } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (!user) return <Navigate to="/login" />;

  const crumbs = pathname.split("/").filter(Boolean);

  return (
    <div className="min-h-screen flex bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-xl border-b border-border flex items-center gap-4 px-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {crumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-2">
                {i > 0 && <span className="text-border">/</span>}
                <span className={i === crumbs.length - 1 ? "text-foreground font-medium capitalize" : "capitalize"}>{c}</span>
              </span>
            ))}
          </div>
          <div className="flex-1 max-w-md mx-auto hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar producto, lote, bodega..." className="pl-10 h-10 bg-muted/50 border-transparent" />
            </div>
          </div>
          <button className="relative h-10 w-10 grid place-items-center rounded-xl hover:bg-muted transition">
            <Bell className="h-4 w-4" />
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-caramel" />
          </button>
          <div className="flex items-center gap-3 pl-3 border-l border-border">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium leading-none">{user.name}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{ROLE_LABELS[user.role]}</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-gradient-caramel grid place-items-center text-cream font-medium text-sm">
              {user.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
