import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, Boxes, Warehouse, Factory, ClipboardList, Bell, Users, FileBarChart, ScrollText, Settings, LogOut, ChevronLeft, ChevronRight, Coffee } from "lucide-react";
import { useState } from "react";
import { useAuth, ROLE_LABELS, type Role } from "@/lib/auth";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Role[];
}

const NAV: { section: string; items: NavItem[] }[] = [
  {
    section: "Operación",
    items: [
      { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "/dashboard/inventario", label: "Inventario", icon: Boxes },
      { to: "/dashboard/bodegas", label: "Bodegas", icon: Warehouse },
      { to: "/dashboard/produccion", label: "Producción", icon: Factory, roles: ["gerente", "jefe_produccion", "jefe_bodega"] },
      { to: "/dashboard/solicitudes", label: "Solicitudes", icon: ClipboardList },
      { to: "/dashboard/alertas", label: "Alertas", icon: Bell },
    ],
  },
  {
    section: "Gestión",
    items: [
      { to: "/dashboard/reportes", label: "Reportes", icon: FileBarChart, roles: ["gerente", "jefe_bodega", "jefe_produccion"] },
      { to: "/dashboard/auditoria", label: "Auditoría", icon: ScrollText, roles: ["gerente"] },
      { to: "/dashboard/usuarios", label: "Usuarios", icon: Users, roles: ["gerente"] },
      { to: "/dashboard/configuracion", label: "Configuración", icon: Settings, roles: ["gerente"] },
    ],
  },
];

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const onLogout = () => {
    logout();
    navigate({ to: "/login" });
  };

  return (
    <aside className={cn(
      "relative h-screen sticky top-0 bg-sidebar text-sidebar-foreground flex flex-col border-r border-sidebar-border transition-all duration-300",
      collapsed ? "w-[76px]" : "w-[260px]"
    )}>
      <div className="p-4 flex items-center gap-3 border-b border-sidebar-border">
        <div className="h-10 w-10 rounded-xl bg-gradient-caramel grid place-items-center shrink-0 shadow-glow">
          <Coffee className="h-5 w-5 text-cream" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="font-serif text-lg leading-none text-cream">Syncra</p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-cream/60 mt-1">Cafequipe WMS</p>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {NAV.map((group) => (
          <div key={group.section}>
            {!collapsed && (
              <p className="px-3 mb-2 text-[10px] uppercase tracking-[0.18em] text-cream/40 font-medium">{group.section}</p>
            )}
            <ul className="space-y-0.5">
              {group.items
                .filter((it) => !it.roles || it.roles.includes(user.role))
                .map((it) => {
                  const active = pathname === it.to || (it.to !== "/dashboard" && pathname.startsWith(it.to));
                  return (
                    <li key={it.to}>
                      <Link
                        to={it.to}
                        className={cn(
                          "group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all",
                          active
                            ? "bg-gradient-caramel text-cream shadow-glow"
                            : "text-cream/70 hover:bg-sidebar-accent hover:text-cream"
                        )}
                      >
                        <it.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="truncate">{it.label}</span>}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-sidebar-border space-y-2">
        {!collapsed && (
          <div className="px-3 py-2.5 rounded-xl bg-sidebar-accent/50">
            <p className="text-sm text-cream truncate">{user.name}</p>
            <p className="text-[11px] text-cream/60 truncate">{ROLE_LABELS[user.role]}</p>
          </div>
        )}
        <div className="flex gap-2">
          <button onClick={onLogout}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-cream/70 hover:bg-sidebar-accent hover:text-cream text-sm transition">
            <LogOut className="h-4 w-4" />
            {!collapsed && <span>Salir</span>}
          </button>
          <button onClick={() => setCollapsed(!collapsed)}
            className="px-2.5 py-2 rounded-xl text-cream/60 hover:bg-sidebar-accent hover:text-cream transition">
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </aside>
  );
}
