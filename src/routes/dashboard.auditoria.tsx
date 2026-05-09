import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AUDIT_LOGS, type AuditAction } from "@/lib/demo-data";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Download, Shield, LogIn, LogOut, Plus, Pencil, Trash2, CheckCircle, XCircle, ArrowRightLeft, SlidersHorizontal, FileDown } from "lucide-react";
import { toast } from "sonner";
import { exportToExcel } from "@/hooks/use-export";

export const Route = createFileRoute("/dashboard/auditoria")({ component: AuditoriaPage });

const ACTION_META: Record<AuditAction, { label: string; icon: React.ElementType; cls: string }> = {
  login:    { label: "Login",     icon: LogIn,           cls: "bg-success/10 text-success border-success/30" },
  logout:   { label: "Logout",    icon: LogOut,          cls: "bg-muted text-muted-foreground" },
  create:   { label: "Crear",     icon: Plus,            cls: "bg-coffee-medium/10 text-coffee-medium border-coffee-medium/30" },
  edit:     { label: "Editar",    icon: Pencil,          cls: "bg-caramel/15 text-caramel border-caramel/30" },
  delete:   { label: "Eliminar",  icon: Trash2,          cls: "bg-destructive/10 text-destructive border-destructive/30" },
  approve:  { label: "Aprobar",   icon: CheckCircle,     cls: "bg-success/10 text-success border-success/30" },
  reject:   { label: "Rechazar",  icon: XCircle,         cls: "bg-destructive/10 text-destructive border-destructive/30" },
  transfer: { label: "Traslado",  icon: ArrowRightLeft,  cls: "bg-coffee-medium/10 text-coffee-medium border-coffee-medium/30" },
  adjust:   { label: "Ajuste",    icon: SlidersHorizontal, cls: "bg-warning/20 text-warning border-warning/40" },
  export:   { label: "Exportar",  icon: FileDown,        cls: "bg-caramel/15 text-caramel border-caramel/30" },
};

const MODULES = ["Todos", "Auth", "Inventario", "Solicitudes", "Producción", "Usuarios", "Reportes"];
const ACTIONS: Array<"Todos" | AuditAction> = ["Todos", "login", "logout", "create", "edit", "delete", "approve", "reject", "transfer", "adjust", "export"];

function AuditoriaPage() {
  const [q, setQ] = useState("");
  const [module, setModule] = useState("Todos");
  const [action, setAction] = useState<"Todos" | AuditAction>("Todos");

  const filtered = useMemo(() => AUDIT_LOGS.filter((log) => {
    const matchQ = !q || log.description.toLowerCase().includes(q.toLowerCase()) || log.user.toLowerCase().includes(q.toLowerCase()) || log.id.toLowerCase().includes(q.toLowerCase());
    const matchModule = module === "Todos" || log.module === module;
    const matchAction = action === "Todos" || log.action === action;
    return matchQ && matchModule && matchAction;
  }), [q, module, action]);

  const handleExport = () => {
    const data = filtered.map(log => ({
      ID: log.id,
      "Fecha y hora": log.date,
      Usuario: log.user,
      Rol: log.role,
      Acción: ACTION_META[log.action].label,
      Módulo: log.module,
      Descripción: log.description,
      IP: log.ip,
    }));
    exportToExcel(data, "Auditoria_Cafequipe", "Bitácora");
  };

  const hasFilters = q !== "" || module !== "Todos" || action !== "Todos";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Gestión</p>
          <h1 className="font-serif text-4xl text-foreground mt-1">Auditoría del sistema</h1>
          <p className="text-muted-foreground mt-1">Registro completo de todas las acciones realizadas.</p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" /> Exportar bitácora
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total registros", value: AUDIT_LOGS.length, cls: "text-foreground" },
          { label: "Usuarios activos", value: new Set(AUDIT_LOGS.map(l => l.user)).size, cls: "text-coffee-medium" },
          { label: "Módulos auditados", value: new Set(AUDIT_LOGS.map(l => l.module)).size, cls: "text-caramel" },
          { label: "Hoy", value: AUDIT_LOGS.filter(l => l.date.startsWith("2026-05-07")).length, cls: "text-success" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl bg-card border border-border p-4 shadow-soft text-center">
            <p className={`font-serif text-3xl font-semibold ${s.cls}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-card border border-border p-5 shadow-soft space-y-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por usuario, descripción o ID..." className="pl-10 bg-background" />
          </div>
          <Select value={module} onValueChange={setModule}>
            <SelectTrigger className="w-40 bg-background">
              <SelectValue placeholder="Módulo" />
            </SelectTrigger>
            <SelectContent>
              {MODULES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={action} onValueChange={(v) => setAction(v as "Todos" | AuditAction)}>
            <SelectTrigger className="w-36 bg-background">
              <SelectValue placeholder="Acción" />
            </SelectTrigger>
            <SelectContent>
              {ACTIONS.map(a => (
                <SelectItem key={a} value={a}>
                  {a === "Todos" ? "Todos" : ACTION_META[a].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={() => { setQ(""); setModule("Todos"); setAction("Todos"); }}>
              Limpiar
            </Button>
          )}
        </div>

        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                <th className="px-5 py-3 font-medium">ID</th>
                <th className="px-2 py-3 font-medium">Fecha y hora</th>
                <th className="px-2 py-3 font-medium">Usuario</th>
                <th className="px-2 py-3 font-medium">Acción</th>
                <th className="px-2 py-3 font-medium">Módulo</th>
                <th className="px-2 py-3 font-medium">Descripción</th>
                <th className="px-5 py-3 font-medium">IP</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-muted-foreground">
                    <Shield className="h-8 w-8 mx-auto mb-2 opacity-30" />
                    <p>Sin registros para los filtros seleccionados</p>
                  </td>
                </tr>
              )}
              {filtered.map((log) => {
                const meta = ACTION_META[log.action];
                const Icon = meta.icon;
                return (
                  <tr key={log.id} className="border-b border-border/60 hover:bg-muted/40 transition">
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{log.id}</td>
                    <td className="px-2 py-3 text-muted-foreground whitespace-nowrap">{log.date}</td>
                    <td className="px-2 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-full bg-gradient-caramel text-cream grid place-items-center text-xs font-medium shrink-0">
                          {log.user.split(" ").map(n => n[0]).slice(0, 2).join("")}
                        </div>
                        <div>
                          <p className="font-medium leading-tight">{log.user}</p>
                          <p className="text-xs text-muted-foreground">{log.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-3">
                      <Badge variant="outline" className={`inline-flex items-center gap-1.5 ${meta.cls}`}>
                        <Icon className="h-3 w-3" />
                        {meta.label}
                      </Badge>
                    </td>
                    <td className="px-2 py-3">
                      <Badge variant="outline" className="bg-muted">{log.module}</Badge>
                    </td>
                    <td className="px-2 py-3 text-muted-foreground max-w-xs">
                      <span className="line-clamp-2">{log.description}</span>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{log.ip}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between text-sm text-muted-foreground pt-2">
          <span>Mostrando {filtered.length} de {AUDIT_LOGS.length} registros</span>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled>Anterior</Button>
            <Button variant="outline" size="sm" disabled>Siguiente</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
