import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PRODUCTION_ORDERS, PRODUCTS } from "@/lib/demo-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Factory, Plus, CheckCircle, PlayCircle, Clock, Download, FileSpreadsheet, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { exportToExcel, exportToCSV } from "@/hooks/use-export";

export const Route = createFileRoute("/dashboard/produccion")({ component: ProduccionPage });

type OrderStatus = "Planificada" | "En proceso" | "Completada" | "Cancelada";

interface Material { name: string; qty: number; unit: string; }
interface Order {
  id: string;
  product: string;
  planned: number;
  done: number;
  status: OrderStatus;
  date: string;
  responsible: string;
  materials: Material[];
}

const statusCls: Record<OrderStatus, string> = {
  Planificada:  "bg-muted text-muted-foreground",
  "En proceso": "bg-caramel/15 text-caramel border-caramel/30",
  Completada:   "bg-success/10 text-success border-success/30",
  Cancelada:    "bg-destructive/10 text-destructive border-destructive/30",
};

const FINISHED = PRODUCTS.filter(p => p.category === "Producto Terminado");
const RAW_MAT  = PRODUCTS.filter(p => p.category === "Materia Prima");

function NewOrderModal({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (o: Order) => void }) {
  const [product, setProduct] = useState(FINISHED[0]?.name ?? "");
  const [planned, setPlanned] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [responsible, setResponsible] = useState("Luisa Méndez");
  const [materials, setMaterials] = useState<Material[]>([{ name: RAW_MAT[0]?.name ?? "", qty: 0, unit: "Kg" }]);

  const addMaterial  = () => setMaterials(m => [...m, { name: RAW_MAT[0]?.name ?? "", qty: 0, unit: "Kg" }]);
  const removeMaterial = (i: number) => setMaterials(m => m.filter((_, idx) => idx !== i));
  const setMat = (i: number, k: keyof Material, v: string | number) =>
    setMaterials(m => m.map((mat, idx) => idx === i ? { ...mat, [k]: v } : mat));

  const handleSave = () => {
    if (!product || !planned || Number(planned) <= 0) { toast.error("Completa producto y cantidad planificada"); return; }
    const newId = `OP-${2500 + Math.floor(Math.random() * 100)}`;
    onSave({ id: newId, product, planned: Number(planned), done: 0, status: "Planificada", date, responsible, materials });
    toast.success("Orden creada", { description: `${newId} — ${product}` });
    setPlanned(""); setMaterials([{ name: RAW_MAT[0]?.name ?? "", qty: 0, unit: "Kg" }]);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Nueva orden de producción</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Producto a producir *</Label>
            <Select value={product} onValueChange={setProduct}>
              <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
              <SelectContent>
                {FINISHED.map(p => <SelectItem key={p.sku} value={p.name}>{p.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Cantidad planificada *</Label>
              <Input type="number" value={planned} onChange={e => setPlanned(e.target.value)} min={1} placeholder="1000" className="bg-background" />
            </div>
            <div className="space-y-1.5">
              <Label>Fecha programada</Label>
              <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="bg-background" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Responsable</Label>
            <Input value={responsible} onChange={e => setResponsible(e.target.value)} className="bg-background" />
          </div>
          <Separator />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Materiales a consumir</Label>
              <Button variant="outline" size="sm" onClick={addMaterial}><Plus className="h-3.5 w-3.5 mr-1" /> Agregar</Button>
            </div>
            {materials.map((mat, i) => (
              <div key={i} className="grid grid-cols-[1fr_80px_70px_32px] gap-2 items-center">
                <Select value={mat.name} onValueChange={v => setMat(i, "name", v)}>
                  <SelectTrigger className="bg-background text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {RAW_MAT.map(p => <SelectItem key={p.sku} value={p.name}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input type="number" value={mat.qty || ""} onChange={e => setMat(i, "qty", Number(e.target.value))} placeholder="0" className="bg-background text-sm" min={0} />
                <Select value={mat.unit} onValueChange={v => setMat(i, "unit", v)}>
                  <SelectTrigger className="bg-background text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Kg", "L", "Und", "g", "ml"].map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button variant="ghost" size="sm" onClick={() => removeMaterial(i)} className="text-destructive hover:text-destructive px-2">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button className="bg-gradient-caramel text-cream" onClick={handleSave}>Crear orden</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function OrderCard({ order, onAdvance, onCancel }: { order: Order; onAdvance: () => void; onCancel: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const pct = order.planned > 0 ? Math.round((order.done / order.planned) * 100) : 0;

  return (
    <div className="rounded-2xl bg-card border border-border shadow-soft overflow-hidden">
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-coffee-medium/10 text-coffee-medium grid place-items-center shrink-0">
              <Factory className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-xs text-muted-foreground">{order.id}</p>
              <h3 className="font-serif text-xl leading-tight">{order.product}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{order.responsible} · {order.date}</p>
            </div>
          </div>
          <Badge variant="outline" className={statusCls[order.status]}>{order.status}</Badge>
        </div>

        <div className="mt-5 flex items-end justify-between text-sm">
          <span className="text-muted-foreground">Avance de producción</span>
          <span className="font-semibold">{order.done.toLocaleString()} / {order.planned.toLocaleString()} und</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
          <div className={`h-full transition-all ${order.status === "Completada" ? "bg-success" : "bg-gradient-caramel"}`} style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1.5 text-right text-xs text-muted-foreground">{pct}%</p>

        <div className="mt-4 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => setExpanded(v => !v)} className="text-xs text-muted-foreground gap-1">
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            {order.materials.length} materiales
          </Button>
          <div className="flex gap-2">
            {order.status === "Planificada" && (
              <Button size="sm" variant="outline" onClick={onAdvance} className="text-xs gap-1.5">
                <PlayCircle className="h-3.5 w-3.5 text-caramel" /> Iniciar
              </Button>
            )}
            {order.status === "En proceso" && (
              <Button size="sm" variant="outline" onClick={onAdvance} className="text-xs gap-1.5">
                <CheckCircle className="h-3.5 w-3.5 text-success" /> Completar
              </Button>
            )}
            {(order.status === "Planificada" || order.status === "En proceso") && (
              <Button size="sm" variant="ghost" onClick={onCancel} className="text-xs text-destructive hover:text-destructive gap-1.5">
                Cancelar
              </Button>
            )}
          </div>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border bg-muted/30 px-6 py-4">
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Materiales consumidos</p>
          <div className="space-y-2">
            {order.materials.map((m, i) => {
              const prod = PRODUCTS.find(p => p.name === m.name);
              return (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-foreground">{m.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">{m.qty} {m.unit}</span>
                    {prod && (
                      <Badge variant="outline" className={prod.stock >= m.qty ? "bg-success/10 text-success border-success/30" : "bg-destructive/10 text-destructive border-destructive/30"}>
                        {prod.stock >= m.qty ? "Disponible" : "Sin stock"}
                      </Badge>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function ProduccionPage() {
  const [orders, setOrders] = useState<Order[]>(PRODUCTION_ORDERS as Order[]);
  const [showNew, setShowNew] = useState(false);
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [showExportMenu, setShowExportMenu] = useState(false);

  const filtered = orders.filter(o => statusFilter === "Todos" || o.status === statusFilter);

  const advance = (id: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== id) return o;
      const next: OrderStatus = o.status === "Planificada" ? "En proceso" : "Completada";
      const done = next === "Completada" ? o.planned : o.done;
      toast.success(`Orden ${next.toLowerCase()}`, { description: o.id });
      return { ...o, status: next, done };
    }));
  };

  const cancel = (id: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== id) return o;
      toast.info("Orden cancelada", { description: o.id });
      return { ...o, status: "Cancelada" };
    }));
  };

  const exportData = filtered.map(o => ({
    ID: o.id, Producto: o.product, Planificado: o.planned, Completado: o.done,
    Progreso: `${Math.round((o.done / o.planned) * 100)}%`,
    Estado: o.status, Fecha: o.date, Responsable: o.responsible,
  }));

  const kpis = [
    { label: "Total órdenes",   value: orders.length, cls: "text-foreground" },
    { label: "En proceso",      value: orders.filter(o => o.status === "En proceso").length, cls: "text-caramel" },
    { label: "Completadas",     value: orders.filter(o => o.status === "Completada").length, cls: "text-success" },
    { label: "Planificadas",    value: orders.filter(o => o.status === "Planificada").length, cls: "text-coffee-medium" },
  ];

  const statuses: OrderStatus[] = ["Planificada", "En proceso", "Completada", "Cancelada"];

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Módulo</p>
          <h1 className="font-serif text-4xl text-foreground mt-1">Producción</h1>
          <p className="text-muted-foreground mt-1">Órdenes, consumo de materia prima y rendimiento.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <div className="relative">
            <Button variant="outline" onClick={() => setShowExportMenu(v => !v)}>
              <Download className="h-4 w-4 mr-2" /> Exportar
            </Button>
            {showExportMenu && (
              <div className="absolute right-0 top-full mt-1 z-50 bg-card border border-border rounded-xl shadow-elegant p-1 min-w-40">
                <button onClick={() => { exportToExcel(exportData, "Produccion_Cafequipe"); setShowExportMenu(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted">
                  <FileSpreadsheet className="h-4 w-4 text-success" /> Excel (.xlsx)
                </button>
                <button onClick={() => { exportToCSV(exportData, "Produccion_Cafequipe"); setShowExportMenu(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted">
                  <FileSpreadsheet className="h-4 w-4 text-coffee-medium" /> CSV (.csv)
                </button>
              </div>
            )}
          </div>
          <Button className="bg-gradient-caramel text-cream" onClick={() => setShowNew(true)}>
            <Plus className="h-4 w-4 mr-2" /> Nueva orden
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {kpis.map(k => (
          <div key={k.label} className="rounded-2xl bg-card border border-border p-4 shadow-soft text-center">
            <p className={`font-serif text-3xl font-semibold ${k.cls}`}>{k.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{k.label}</p>
          </div>
        ))}
      </div>

      {/* Status filter */}
      <div className="flex gap-2 flex-wrap">
        {["Todos", ...statuses].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`text-xs px-3 py-2 rounded-xl border transition ${statusFilter === s ? "bg-coffee-medium text-cream border-coffee-medium" : "bg-card border-border hover:border-caramel/50"}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(o => (
          <OrderCard key={o.id} order={o} onAdvance={() => advance(o.id)} onCancel={() => cancel(o.id)} />
        ))}
        {filtered.length === 0 && (
          <div className="md:col-span-2 rounded-2xl bg-card border border-border p-12 text-center">
            <Clock className="h-10 w-10 mx-auto mb-3 text-muted-foreground opacity-40" />
            <p className="font-serif text-xl text-muted-foreground">Sin órdenes para el filtro seleccionado</p>
          </div>
        )}
      </div>

      <NewOrderModal open={showNew} onClose={() => setShowNew(false)} onSave={o => setOrders(prev => [o, ...prev])} />
    </div>
  );
}
