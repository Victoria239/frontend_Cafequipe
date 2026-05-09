import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PRODUCTS, WAREHOUSES, statusOf, type Category, type ABC, type StockStatus, type Product } from "@/lib/demo-data";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Search, Plus, Download, Filter, ArrowUpDown, Pencil, ArrowLeftRight, PackagePlus, PackageMinus, SlidersHorizontal, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { exportToExcel, exportToCSV } from "@/hooks/use-export";

export const Route = createFileRoute("/dashboard/inventario")({ component: InventarioPage });

const statusLabel: Record<StockStatus, { label: string; cls: string }> = {
  ok:       { label: "Óptimo",    cls: "bg-success/10 text-success border-success/30" },
  low:      { label: "Bajo",      cls: "bg-warning/20 text-warning border-warning/40" },
  critical: { label: "Crítico",   cls: "bg-destructive/10 text-destructive border-destructive/30" },
  expiring: { label: "Por vencer", cls: "bg-caramel/15 text-caramel border-caramel/30" },
};

const CATS = ["Todos", "Materia Prima", "Insumo", "Producto Terminado"];
const ABC_OPTS: ABC[] = ["A", "B", "C"];
const MOVE_TYPES = ["Entrada", "Salida", "Traslado", "Ajuste"] as const;
type MoveType = typeof MOVE_TYPES[number];

const SUBCATS: Record<Category, string[]> = {
  "Materia Prima":     ["Lácteo", "Endulzante", "Fruto seco", "Fruto", "Saborizante", "Enzima"],
  "Insumo":            ["Envase", "Tapa", "Empaque", "Etiqueta"],
  "Producto Terminado": ["Arequipe", "Cuyabritos", "Saborizado"],
};

// ─── Product form modal ─────────────────────────────────────────────────────
interface ProductFormProps {
  open: boolean;
  onClose: () => void;
  editing?: Product | null;
  onSave: (p: Product) => void;
}
function ProductModal({ open, onClose, editing, onSave }: ProductFormProps) {
  const isEdit = !!editing;
  const [form, setForm] = useState<Partial<Product>>(editing ?? {
    category: "Materia Prima", abc: "A", unit: "Kg", warehouse: "B4",
  });

  const set = (k: keyof Product, v: string | number) => setForm(f => ({ ...f, [k]: v }));
  const cat = (form.category ?? "Materia Prima") as Category;

  const handleSave = () => {
    const required: Array<keyof Product> = ["sku", "name", "category", "subcategory", "warehouse", "location", "unit", "lot", "expiry"];
    const missing = required.filter(k => !form[k]);
    if (missing.length) { toast.error("Completa todos los campos obligatorios"); return; }
    if (!form.stock || !form.min || !form.reorder) { toast.error("Ingresa valores de stock"); return; }
    const now = new Date().toISOString().slice(0, 10);
    onSave({ ...(form as Product), updated: now });
    onClose();
    toast.success(isEdit ? "Producto actualizado" : "Producto creado", { description: form.name });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">{isEdit ? "Editar producto" : "Nuevo producto"}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
          <div className="space-y-1.5">
            <Label>SKU *</Label>
            <Input value={form.sku ?? ""} onChange={e => set("sku", e.target.value)} placeholder="MP-LEC-001" className="bg-background" disabled={isEdit} />
          </div>
          <div className="space-y-1.5">
            <Label>Nombre *</Label>
            <Input value={form.name ?? ""} onChange={e => set("name", e.target.value)} placeholder="Leche entera fresca" className="bg-background" />
          </div>
          <div className="space-y-1.5">
            <Label>Categoría *</Label>
            <Select value={form.category} onValueChange={v => { set("category", v); set("subcategory", ""); }}>
              <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
              <SelectContent>
                {(["Materia Prima", "Insumo", "Producto Terminado"] as Category[]).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Subcategoría *</Label>
            <Select value={form.subcategory} onValueChange={v => set("subcategory", v)}>
              <SelectTrigger className="bg-background"><SelectValue placeholder="Selecciona..." /></SelectTrigger>
              <SelectContent>
                {SUBCATS[cat].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Bodega *</Label>
            <Select value={form.warehouse} onValueChange={v => set("warehouse", v)}>
              <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
              <SelectContent>
                {WAREHOUSES.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Ubicación *</Label>
            <Input value={form.location ?? ""} onChange={e => set("location", e.target.value)} placeholder="R1-P1-N1" className="bg-background" />
          </div>
          <div className="space-y-1.5">
            <Label>Lote *</Label>
            <Input value={form.lot ?? ""} onChange={e => set("lot", e.target.value)} placeholder="L-2605-1" className="bg-background" />
          </div>
          <div className="space-y-1.5">
            <Label>Fecha vencimiento *</Label>
            <Input type="date" value={form.expiry ?? ""} onChange={e => set("expiry", e.target.value)} className="bg-background" />
          </div>
          <div className="space-y-1.5">
            <Label>Stock inicial *</Label>
            <Input type="number" value={form.stock ?? ""} onChange={e => set("stock", Number(e.target.value))} min={0} className="bg-background" />
          </div>
          <div className="space-y-1.5">
            <Label>Unidad *</Label>
            <Select value={form.unit} onValueChange={v => set("unit", v)}>
              <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["Kg", "L", "Und", "g", "ml"].map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Stock mínimo *</Label>
            <Input type="number" value={form.min ?? ""} onChange={e => set("min", Number(e.target.value))} min={0} className="bg-background" />
          </div>
          <div className="space-y-1.5">
            <Label>Punto de reorden *</Label>
            <Input type="number" value={form.reorder ?? ""} onChange={e => set("reorder", Number(e.target.value))} min={0} className="bg-background" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Clasificación ABC *</Label>
            <div className="flex gap-2">
              {ABC_OPTS.map(a => (
                <button key={a} onClick={() => set("abc", a)}
                  className={`flex-1 py-2 rounded-xl border text-sm font-bold transition ${form.abc === a
                    ? a === "A" ? "bg-caramel text-cream border-caramel" : a === "B" ? "bg-coffee-medium text-cream border-coffee-medium" : "bg-muted-foreground text-cream"
                    : "bg-background border-border hover:border-caramel/50"}`}>
                  {a}
                </button>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button className="bg-gradient-caramel text-cream" onClick={handleSave}>
            {isEdit ? "Guardar cambios" : "Crear producto"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Movement form modal ─────────────────────────────────────────────────────
interface MoveFormProps {
  open: boolean;
  onClose: () => void;
  products: Product[];
  onSave: (sku: string, type: MoveType, qty: number, destWarehouse?: string, note?: string) => void;
}
function MovementModal({ open, onClose, products, onSave }: MoveFormProps) {
  const [sku, setSku] = useState(products[0]?.sku ?? "");
  const [type, setType] = useState<MoveType>("Entrada");
  const [qty, setQty] = useState("");
  const [destWarehouse, setDestWarehouse] = useState("B12");
  const [note, setNote] = useState("");

  const handleSave = () => {
    if (!sku || !qty || Number(qty) <= 0) { toast.error("Completa todos los campos"); return; }
    onSave(sku, type, Number(qty), destWarehouse, note);
    setQty(""); setNote("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Registrar movimiento</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Tipo de movimiento</Label>
            <div className="grid grid-cols-4 gap-2">
              {MOVE_TYPES.map(t => (
                <button key={t} onClick={() => setType(t)}
                  className={`py-2 rounded-xl border text-xs font-medium transition ${type === t ? "bg-coffee-medium text-cream border-coffee-medium" : "bg-background border-border hover:border-caramel/50"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Producto *</Label>
            <Select value={sku} onValueChange={setSku}>
              <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
              <SelectContent>
                {products.map(p => <SelectItem key={p.sku} value={p.sku}>{p.name} ({p.warehouse})</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Cantidad *</Label>
            <Input type="number" value={qty} onChange={e => setQty(e.target.value)} min={1} placeholder="0" className="bg-background" />
          </div>
          {type === "Traslado" && (
            <div className="space-y-1.5">
              <Label>Bodega destino</Label>
              <Select value={destWarehouse} onValueChange={setDestWarehouse}>
                <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {WAREHOUSES.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="space-y-1.5">
            <Label>Nota (opcional)</Label>
            <Input value={note} onChange={e => setNote(e.target.value)} placeholder="Observación del movimiento" className="bg-background" />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button className="bg-gradient-caramel text-cream" onClick={handleSave}>Registrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
function InventarioPage() {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Todos");
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showMovement, setShowMovement] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const filtered = useMemo(() => products.filter(p => {
    const matchQ = !q || p.name.toLowerCase().includes(q.toLowerCase()) || p.sku.toLowerCase().includes(q.toLowerCase()) || p.lot.toLowerCase().includes(q.toLowerCase());
    const matchCat = cat === "Todos" || p.category === cat;
    return matchQ && matchCat;
  }), [products, q, cat]);

  const handleSaveProduct = (p: Product) => {
    setProducts(prev => {
      const idx = prev.findIndex(x => x.sku === p.sku);
      if (idx >= 0) { const next = [...prev]; next[idx] = p; return next; }
      return [...prev, p];
    });
  };

  const handleMovement = (sku: string, type: MoveType, qty: number, destWarehouse?: string, note?: string) => {
    setProducts(prev => prev.map(p => {
      if (p.sku !== sku) return p;
      const delta = type === "Entrada" ? qty : type === "Salida" ? -qty : type === "Ajuste" ? qty : 0;
      const updated = new Date().toISOString().slice(0, 10);
      const newStock = Math.max(0, p.stock + delta);
      const newWarehouse = type === "Traslado" && destWarehouse ? destWarehouse : p.warehouse;
      return { ...p, stock: newStock, warehouse: newWarehouse, updated };
    }));
    toast.success(`${type} registrada`, { description: `${qty} unidades procesadas correctamente.` });
    if (note) toast.info("Nota", { description: note });
  };

  const handleExcelExport = () => {
    const data = filtered.map(p => ({
      "SKU": p.sku,
      "Producto": p.name,
      "Categoría": p.category,
      "Subcategoría": p.subcategory,
      "Bodega": p.warehouse,
      "Ubicación": p.location,
      "Lote": p.lot,
      "Vencimiento": p.expiry,
      "Stock": p.stock,
      "Unidad": p.unit,
      "Mínimo": p.min,
      "Reorden": p.reorder,
      "ABC": p.abc,
      "Estado": statusLabel[statusOf(p)].label,
      "Actualizado": p.updated,
    }));
    exportToExcel(data, "Inventario_Cafequipe");
    setShowExportMenu(false);
  };

  const handleCSVExport = () => {
    const data = filtered.map(p => ({
      SKU: p.sku, Producto: p.name, Categoría: p.category, Bodega: p.warehouse,
      Stock: p.stock, Unidad: p.unit, Estado: statusLabel[statusOf(p)].label,
    }));
    exportToCSV(data, "Inventario_Cafequipe");
    setShowExportMenu(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Módulo</p>
          <h1 className="font-serif text-4xl text-foreground mt-1">Inventario inteligente</h1>
          <p className="text-muted-foreground mt-1">Control completo de productos, lotes, ubicaciones y trazabilidad.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={() => setShowMovement(true)}>
            <ArrowLeftRight className="h-4 w-4 mr-2" /> Registrar movimiento
          </Button>
          <div className="relative">
            <Button variant="outline" onClick={() => setShowExportMenu(v => !v)}>
              <Download className="h-4 w-4 mr-2" /> Exportar
            </Button>
            {showExportMenu && (
              <div className="absolute right-0 top-full mt-1 z-50 bg-card border border-border rounded-xl shadow-elegant p-1 min-w-40">
                <button onClick={handleExcelExport} className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted transition">
                  <FileSpreadsheet className="h-4 w-4 text-success" /> Excel (.xlsx)
                </button>
                <button onClick={handleCSVExport} className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted transition">
                  <FileSpreadsheet className="h-4 w-4 text-coffee-medium" /> CSV (.csv)
                </button>
              </div>
            )}
          </div>
          <Button className="bg-gradient-caramel text-cream" onClick={() => setShowNewProduct(true)}>
            <Plus className="h-4 w-4 mr-2" /> Nuevo producto
          </Button>
        </div>
      </div>

      <div className="rounded-2xl bg-card border border-border p-5 shadow-soft">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar SKU, producto o lote..." className="pl-10 bg-background" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {CATS.map(c => (
              <button key={c} onClick={() => setCat(c)}
                className={`text-xs px-3 py-2 rounded-xl border transition ${cat === c ? "bg-coffee-medium text-cream border-coffee-medium" : "bg-background border-border hover:border-caramel/50"}`}>
                {c}
              </button>
            ))}
          </div>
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
                <th className="px-2 py-3 font-medium text-right">
                  <span className="inline-flex items-center gap-1">Stock <ArrowUpDown className="h-3 w-3" /></span>
                </th>
                <th className="px-2 py-3 font-medium text-center">ABC</th>
                <th className="px-2 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => {
                const s = statusOf(p);
                return (
                  <tr key={p.sku} className="border-b border-border/60 hover:bg-muted/40 transition">
                    <td className="px-5 py-3 font-mono text-xs">{p.sku}</td>
                    <td className="px-2 py-3 font-medium">
                      {p.name}
                      <div className="text-xs text-muted-foreground">{p.subcategory}</div>
                    </td>
                    <td className="px-2 py-3"><Badge variant="outline" className="bg-muted">{p.category}</Badge></td>
                    <td className="px-2 py-3">
                      <span className="font-medium">{p.warehouse}</span>
                      {" · "}
                      <span className="text-muted-foreground font-mono text-xs">{p.location}</span>
                    </td>
                    <td className="px-2 py-3 font-mono text-xs">{p.lot}</td>
                    <td className="px-2 py-3 text-muted-foreground">{p.expiry}</td>
                    <td className="px-2 py-3 text-right font-semibold">
                      {p.stock.toLocaleString()} <span className="text-xs text-muted-foreground font-normal">{p.unit}</span>
                    </td>
                    <td className="px-2 py-3 text-center">
                      <span className={`inline-flex items-center justify-center h-6 w-6 rounded-md text-xs font-bold ${
                        p.abc === "A" ? "bg-caramel/15 text-caramel" :
                        p.abc === "B" ? "bg-coffee-medium/15 text-coffee-medium" :
                        "bg-muted text-muted-foreground"
                      }`}>{p.abc}</span>
                    </td>
                    <td className="px-2 py-3">
                      <Badge variant="outline" className={statusLabel[s].cls}>{statusLabel[s].label}</Badge>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Button variant="ghost" size="sm" onClick={() => setEditingProduct(p)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>Mostrando {filtered.length} de {products.length} productos</span>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled>Anterior</Button>
            <Button variant="outline" size="sm" disabled>Siguiente</Button>
          </div>
        </div>
      </div>

      <ProductModal
        open={showNewProduct || !!editingProduct}
        onClose={() => { setShowNewProduct(false); setEditingProduct(null); }}
        editing={editingProduct}
        onSave={handleSaveProduct}
      />
      <MovementModal
        open={showMovement}
        onClose={() => setShowMovement(false)}
        products={products}
        onSave={handleMovement}
      />
    </div>
  );
}
