import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PRODUCTS, statusOf, type StockStatus } from "@/lib/demo-data";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Download, Filter, ArrowUpDown } from "lucide-react";

export const Route = createFileRoute("/dashboard/inventario")({
  component: InventarioPage,
});

const statusLabel: Record<StockStatus, { label: string; cls: string }> = {
  ok: { label: "Óptimo", cls: "bg-success/10 text-success border-success/30" },
  low: { label: "Bajo", cls: "bg-warning/20 text-warning border-warning/40" },
  critical: { label: "Crítico", cls: "bg-destructive/10 text-destructive border-destructive/30" },
  expiring: { label: "Por vencer", cls: "bg-caramel/15 text-caramel border-caramel/30" },
};

function InventarioPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("Todos");

  const filtered = useMemo(() => PRODUCTS.filter((p) => {
    const matchesQ = !q || p.name.toLowerCase().includes(q.toLowerCase()) || p.sku.toLowerCase().includes(q.toLowerCase()) || p.lot.toLowerCase().includes(q.toLowerCase());
    const matchesCat = cat === "Todos" || p.category === cat;
    return matchesQ && matchesCat;
  }), [q, cat]);

  const cats = ["Todos", "Materia Prima", "Insumo", "Producto Terminado"];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Módulo</p>
          <h1 className="font-serif text-4xl text-foreground mt-1">Inventario inteligente</h1>
          <p className="text-muted-foreground mt-1">Control completo de productos, lotes, ubicaciones y trazabilidad.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline"><Download className="h-4 w-4 mr-2" /> Exportar</Button>
          <Button className="bg-gradient-caramel text-cream"><Plus className="h-4 w-4 mr-2" /> Nuevo producto</Button>
        </div>
      </div>

      <div className="rounded-2xl bg-card border border-border p-5 shadow-soft">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar SKU, producto o lote..." className="pl-10 bg-background" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(c)}
                className={`text-xs px-3 py-2 rounded-xl border transition ${cat === c ? "bg-coffee-medium text-cream border-coffee-medium" : "bg-background border-border hover:border-caramel/50"}`}>
                {c}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm"><Filter className="h-4 w-4 mr-2" /> Más filtros</Button>
        </div>

        <div className="mt-5 overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                <th className="px-5 py-3 font-medium">SKU</th>
                <th className="px-2 py-3 font-medium">Producto</th>
                <th className="px-2 py-3 font-medium">Categoría</th>
                <th className="px-2 py-3 font-medium">Bodega · Ubic.</th>
                <th className="px-2 py-3 font-medium">Lote</th>
                <th className="px-2 py-3 font-medium">Vencimiento</th>
                <th className="px-2 py-3 font-medium text-right"><span className="inline-flex items-center gap-1">Stock <ArrowUpDown className="h-3 w-3" /></span></th>
                <th className="px-2 py-3 font-medium text-center">ABC</th>
                <th className="px-5 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const s = statusOf(p);
                return (
                  <tr key={p.sku} className="border-b border-border/60 hover:bg-muted/40 transition">
                    <td className="px-5 py-3 font-mono text-xs">{p.sku}</td>
                    <td className="px-2 py-3 font-medium">{p.name}<div className="text-xs text-muted-foreground">{p.subcategory}</div></td>
                    <td className="px-2 py-3"><Badge variant="outline" className="bg-muted">{p.category}</Badge></td>
                    <td className="px-2 py-3"><span className="font-medium">{p.warehouse}</span> · <span className="text-muted-foreground font-mono text-xs">{p.location}</span></td>
                    <td className="px-2 py-3 font-mono text-xs">{p.lot}</td>
                    <td className="px-2 py-3 text-muted-foreground">{p.expiry}</td>
                    <td className="px-2 py-3 text-right font-semibold">{p.stock.toLocaleString()} <span className="text-xs text-muted-foreground font-normal">{p.unit}</span></td>
                    <td className="px-2 py-3 text-center">
                      <span className={`inline-flex items-center justify-center h-6 w-6 rounded-md text-xs font-bold ${
                        p.abc === "A" ? "bg-caramel/15 text-caramel" : p.abc === "B" ? "bg-coffee-medium/15 text-coffee-medium" : "bg-muted text-muted-foreground"
                      }`}>{p.abc}</span>
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant="outline" className={statusLabel[s].cls}>{statusLabel[s].label}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>Mostrando {filtered.length} de {PRODUCTS.length} productos</span>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled>Anterior</Button>
            <Button variant="outline" size="sm" disabled>Siguiente</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
