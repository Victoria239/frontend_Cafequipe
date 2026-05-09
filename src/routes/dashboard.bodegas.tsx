import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { WAREHOUSES, PRODUCTS, WAREHOUSE_LOCATIONS } from "@/lib/demo-data";
import { Warehouse, MapPin, User, ChevronDown, ChevronUp, Download, FileSpreadsheet, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { exportToExcel } from "@/hooks/use-export";

export const Route = createFileRoute("/dashboard/bodegas")({ component: BodegasPage });

function BodegasPage() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const toggle = (id: string) => setExpanded(v => v === id ? null : id);

  const handleExport = () => {
    const data = PRODUCTS.map(p => {
      const w = WAREHOUSES.find(x => x.id === p.warehouse);
      return {
        Bodega: w?.name ?? p.warehouse,
        Responsable: w?.responsible ?? "",
        SKU: p.sku,
        Producto: p.name,
        Categoría: p.category,
        Ubicación: p.location,
        Stock: p.stock,
        Unidad: p.unit,
      };
    });
    exportToExcel(data, "Inventario_Por_Bodega", "Bodegas");
    setShowExportMenu(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Módulo</p>
          <h1 className="font-serif text-4xl text-foreground mt-1">Bodegas y ubicaciones</h1>
          <p className="text-muted-foreground mt-1">Gestión física de zonas, racks, pasillos y niveles.</p>
        </div>
        <div className="relative">
          <Button variant="outline" onClick={() => setShowExportMenu(v => !v)}>
            <Download className="h-4 w-4 mr-2" /> Exportar
          </Button>
          {showExportMenu && (
            <div className="absolute right-0 top-full mt-1 z-50 bg-card border border-border rounded-xl shadow-elegant p-1 min-w-48">
              <button onClick={handleExport} className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted">
                <FileSpreadsheet className="h-4 w-4 text-success" /> Inventario por bodega (.xlsx)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {WAREHOUSES.map((w) => {
          const items = PRODUCTS.filter(p => p.warehouse === w.id);
          const isExpanded = expanded === w.id;
          const locations = WAREHOUSE_LOCATIONS[w.id as keyof typeof WAREHOUSE_LOCATIONS] ?? [];

          return (
            <div key={w.id} className="rounded-2xl bg-card border border-border shadow-soft hover:shadow-elegant transition overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="h-12 w-12 rounded-xl bg-gradient-caramel grid place-items-center shadow-glow">
                    <Warehouse className="h-6 w-6 text-cream" />
                  </div>
                  <Badge variant="outline" className="bg-muted font-mono">{w.id}</Badge>
                </div>
                <h3 className="font-serif text-2xl mt-4">{w.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{w.purpose}</p>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <User className="h-4 w-4" /> {w.responsible}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" /> {items.length} SKUs activos
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Layers className="h-4 w-4" /> {locations.length} zonas configuradas
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Capacidad utilizada</span>
                    <span className={`font-semibold ${w.capacity >= 80 ? "text-destructive" : w.capacity >= 60 ? "text-caramel" : "text-success"}`}>
                      {w.capacity}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full transition-all ${w.capacity >= 80 ? "bg-destructive" : w.capacity >= 60 ? "bg-gradient-caramel" : "bg-success"}`}
                      style={{ width: `${w.capacity}%` }}
                    />
                  </div>
                </div>

                <button
                  onClick={() => toggle(w.id)}
                  className="mt-4 w-full flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition py-1"
                >
                  {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  {isExpanded ? "Ocultar detalle" : "Ver zonas y productos"}
                </button>
              </div>

              {isExpanded && (
                <div className="border-t border-border bg-muted/30">
                  {/* Zones */}
                  <div className="p-4 border-b border-border/60">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Zonas de almacenamiento</p>
                    <div className="space-y-2">
                      {locations.map(loc => (
                        <div key={loc.zone} className="flex items-center justify-between text-sm">
                          <div>
                            <p className="font-medium text-xs">{loc.zone}</p>
                            <p className="text-xs text-muted-foreground">{loc.racks.join(", ")}</p>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-2">
                              <div className="w-20 h-1.5 rounded-full bg-muted overflow-hidden">
                                <div className="h-full bg-caramel/70" style={{ width: `${loc.capacity}%` }} />
                              </div>
                              <span className="text-xs font-medium w-8">{loc.capacity}%</span>
                            </div>
                            <p className="text-xs text-muted-foreground">{loc.items} SKU</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Products in warehouse */}
                  <div className="p-4">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Productos en esta bodega</p>
                    <div className="space-y-2 max-h-52 overflow-y-auto">
                      {items.map(p => (
                        <div key={p.sku} className="flex items-center justify-between text-xs hover:bg-muted/50 rounded-lg px-2 py-1.5 transition">
                          <div>
                            <p className="font-medium text-sm">{p.name}</p>
                            <p className="text-muted-foreground font-mono">{p.sku} · {p.location}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{p.stock.toLocaleString()} {p.unit}</p>
                            <span className={`inline-block px-1.5 py-0.5 rounded text-xs font-bold ${
                              p.abc === "A" ? "bg-caramel/15 text-caramel" :
                              p.abc === "B" ? "bg-coffee-medium/15 text-coffee-medium" :
                              "bg-muted text-muted-foreground"
                            }`}>{p.abc}</span>
                          </div>
                        </div>
                      ))}
                      {items.length === 0 && <p className="text-xs text-muted-foreground text-center py-2">Sin productos registrados</p>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Global inventory table */}
      <div className="rounded-2xl bg-card border border-border shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="font-serif text-xl">Resumen de stock por bodega</h3>
          <p className="text-sm text-muted-foreground">Vista consolidada de todos los productos</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3 font-medium">Bodega</th>
                <th className="px-2 py-3 font-medium">SKU</th>
                <th className="px-2 py-3 font-medium">Producto</th>
                <th className="px-2 py-3 font-medium">Ubicación</th>
                <th className="px-2 py-3 font-medium text-right">Stock</th>
                <th className="px-5 py-3 font-medium text-center">ABC</th>
              </tr>
            </thead>
            <tbody>
              {WAREHOUSES.map(w =>
                PRODUCTS.filter(p => p.warehouse === w.id).map((p, i) => (
                  <tr key={p.sku} className="border-t border-border/60 hover:bg-muted/40">
                    {i === 0 && (
                      <td className="px-5 py-3 font-medium" rowSpan={PRODUCTS.filter(x => x.warehouse === w.id).length}>
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-lg bg-caramel/15 text-caramel grid place-items-center">
                            <Warehouse className="h-3.5 w-3.5" />
                          </div>
                          {w.name}
                        </div>
                      </td>
                    )}
                    <td className="px-2 py-3 font-mono text-xs">{p.sku}</td>
                    <td className="px-2 py-3">{p.name}</td>
                    <td className="px-2 py-3 font-mono text-xs text-muted-foreground">{p.location}</td>
                    <td className="px-2 py-3 text-right font-semibold">
                      {p.stock.toLocaleString()} <span className="text-xs text-muted-foreground font-normal">{p.unit}</span>
                    </td>
                    <td className="px-5 py-3 text-center">
                      <span className={`inline-flex items-center justify-center h-6 w-6 rounded-md text-xs font-bold ${
                        p.abc === "A" ? "bg-caramel/15 text-caramel" :
                        p.abc === "B" ? "bg-coffee-medium/15 text-coffee-medium" :
                        "bg-muted text-muted-foreground"
                      }`}>{p.abc}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
