import { createFileRoute } from "@tanstack/react-router";
import { PRODUCTION_ORDERS } from "@/lib/demo-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Factory, Plus } from "lucide-react";

export const Route = createFileRoute("/dashboard/produccion")({ component: ProduccionPage });

function ProduccionPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Módulo</p>
          <h1 className="font-serif text-4xl text-foreground mt-1">Producción</h1>
          <p className="text-muted-foreground mt-1">Órdenes, consumo de materia prima y rendimiento.</p>
        </div>
        <Button className="bg-gradient-caramel text-cream"><Plus className="h-4 w-4 mr-2" /> Nueva orden</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PRODUCTION_ORDERS.map((o) => {
          const pct = Math.round((o.done / o.planned) * 100);
          return (
            <div key={o.id} className="rounded-2xl bg-card border border-border p-6 shadow-soft">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-coffee-medium/10 text-coffee-medium grid place-items-center"><Factory className="h-5 w-5" /></div>
                  <div>
                    <p className="font-mono text-xs text-muted-foreground">{o.id}</p>
                    <h3 className="font-serif text-xl">{o.product}</h3>
                  </div>
                </div>
                <Badge variant="outline" className={
                  o.status === "Completada" ? "bg-success/10 text-success border-success/30" :
                  o.status === "En proceso" ? "bg-caramel/15 text-caramel border-caramel/30" :
                  "bg-muted text-muted-foreground"
                }>{o.status}</Badge>
              </div>
              <div className="mt-5 flex items-end justify-between text-sm">
                <span className="text-muted-foreground">Avance · {o.date}</span>
                <span className="font-semibold">{o.done.toLocaleString()} / {o.planned.toLocaleString()} und</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
                <div className="h-full bg-gradient-caramel transition-all" style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-2 text-right text-xs text-muted-foreground">{pct}%</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
