import { createFileRoute } from "@tanstack/react-router";
import { PRODUCTS, statusOf } from "@/lib/demo-data";
import { AlertTriangle, Clock, TrendingDown } from "lucide-react";

export const Route = createFileRoute("/dashboard/alertas")({ component: AlertasPage });

function AlertasPage() {
  const critical = PRODUCTS.filter((p) => statusOf(p) === "critical");
  const expiring = PRODUCTS.filter((p) => statusOf(p) === "expiring");
  const low = PRODUCTS.filter((p) => statusOf(p) === "low");

  const groups = [
    { title: "Stock crítico", icon: AlertTriangle, color: "destructive", items: critical, desc: "Por debajo del 60% del mínimo" },
    { title: "Por vencer", icon: Clock, color: "caramel", items: expiring, desc: "Vencen en menos de 30 días" },
    { title: "Stock bajo", icon: TrendingDown, color: "warning", items: low, desc: "En o cerca del punto de reorden" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Operación</p>
        <h1 className="font-serif text-4xl text-foreground mt-1">Alertas inteligentes</h1>
        <p className="text-muted-foreground mt-1">Notificaciones automáticas en tiempo real.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {groups.map((g) => (
          <div key={g.title} className="rounded-2xl bg-card border border-border shadow-soft overflow-hidden">
            <div className="p-5 border-b border-border flex items-center gap-3">
              <div className={`h-10 w-10 rounded-xl grid place-items-center ${
                g.color === "destructive" ? "bg-destructive/10 text-destructive" :
                g.color === "caramel" ? "bg-caramel/15 text-caramel" : "bg-warning/20 text-warning"
              }`}><g.icon className="h-5 w-5" /></div>
              <div className="flex-1">
                <h3 className="font-serif text-lg">{g.title}</h3>
                <p className="text-xs text-muted-foreground">{g.desc}</p>
              </div>
              <span className="text-2xl font-serif">{g.items.length}</span>
            </div>
            <ul className="divide-y divide-border max-h-80 overflow-y-auto">
              {g.items.length === 0 && <li className="p-5 text-sm text-muted-foreground text-center">Sin alertas</li>}
              {g.items.map((p) => (
                <li key={p.sku} className="p-4 hover:bg-muted/40 transition">
                  <p className="text-sm font-medium">{p.name}</p>
                  <div className="flex items-center justify-between mt-1 text-xs text-muted-foreground">
                    <span>{p.warehouse} · {p.location}</span>
                    <span className="font-mono">{p.stock} {p.unit}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
