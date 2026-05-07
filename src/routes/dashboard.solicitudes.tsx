import { createFileRoute } from "@tanstack/react-router";
import { REQUESTS } from "@/lib/demo-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/dashboard/solicitudes")({ component: SolicitudesPage });

const statusCls: Record<string, string> = {
  Pendiente: "bg-warning/20 text-warning border-warning/40",
  Aprobado: "bg-success/10 text-success border-success/30",
  "En proceso": "bg-coffee-medium/10 text-coffee-medium border-coffee-medium/30",
  Entregado: "bg-muted text-muted-foreground",
  Rechazado: "bg-destructive/10 text-destructive border-destructive/30",
};

function SolicitudesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Operación</p>
          <h1 className="font-serif text-4xl text-foreground mt-1">Solicitudes internas</h1>
          <p className="text-muted-foreground mt-1">Flujo: solicitud → aprobación → despacho → recepción.</p>
        </div>
        <Button className="bg-gradient-caramel text-cream"><Plus className="h-4 w-4 mr-2" /> Nueva solicitud</Button>
      </div>
      <div className="rounded-2xl bg-card border border-border shadow-soft overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="px-5 py-3 font-medium">ID</th>
              <th className="px-2 py-3 font-medium">Fecha</th>
              <th className="px-2 py-3 font-medium">Producto</th>
              <th className="px-2 py-3 font-medium text-right">Cantidad</th>
              <th className="px-2 py-3 font-medium">Origen → Destino</th>
              <th className="px-2 py-3 font-medium">Solicitante</th>
              <th className="px-5 py-3 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody>
            {REQUESTS.map((r) => (
              <tr key={r.id} className="border-t border-border/60 hover:bg-muted/40">
                <td className="px-5 py-3 font-mono text-xs">{r.id}</td>
                <td className="px-2 py-3 text-muted-foreground">{r.date}</td>
                <td className="px-2 py-3 font-medium">{r.product}</td>
                <td className="px-2 py-3 text-right">{r.qty} {r.unit}</td>
                <td className="px-2 py-3 text-muted-foreground">{r.from} → {r.to}</td>
                <td className="px-2 py-3">{r.requester}</td>
                <td className="px-5 py-3"><Badge variant="outline" className={statusCls[r.status]}>{r.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
