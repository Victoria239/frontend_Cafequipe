import { createFileRoute } from "@tanstack/react-router";
import { WAREHOUSES, PRODUCTS } from "@/lib/demo-data";
import { Warehouse, MapPin, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/dashboard/bodegas")({ component: BodegasPage });

function BodegasPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Módulo</p>
        <h1 className="font-serif text-4xl text-foreground mt-1">Bodegas y ubicaciones</h1>
        <p className="text-muted-foreground mt-1">Gestión física de zonas, racks, pasillos y niveles.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {WAREHOUSES.map((w) => {
          const items = PRODUCTS.filter((p) => p.warehouse === w.id);
          return (
            <div key={w.id} className="rounded-2xl bg-card border border-border p-6 shadow-soft hover:shadow-elegant transition">
              <div className="flex items-start justify-between">
                <div className="h-12 w-12 rounded-xl bg-gradient-caramel grid place-items-center shadow-glow">
                  <Warehouse className="h-6 w-6 text-cream" />
                </div>
                <Badge variant="outline" className="bg-muted">{w.id}</Badge>
              </div>
              <h3 className="font-serif text-2xl mt-4">{w.name}</h3>
              <p className="text-sm text-muted-foreground mt-1">{w.purpose}</p>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground"><User className="h-4 w-4" /> {w.responsible}</div>
                <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-4 w-4" /> {items.length} SKUs activos</div>
              </div>
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Capacidad</span>
                  <span className="font-semibold">{w.capacity}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-gradient-caramel" style={{ width: `${w.capacity}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
