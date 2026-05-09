import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { REQUESTS, PRODUCTS, WAREHOUSES } from "@/lib/demo-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, CheckCircle, XCircle, Truck, Search, Download, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { exportToExcel, exportToCSV } from "@/hooks/use-export";

export const Route = createFileRoute("/dashboard/solicitudes")({ component: SolicitudesPage });

type Status = "Pendiente" | "Aprobado" | "En proceso" | "Entregado" | "Rechazado";

interface Request {
  id: string;
  date: string;
  product: string;
  qty: number;
  unit: string;
  from: string;
  to: string;
  requester: string;
  status: Status;
  note?: string;
}

const statusCls: Record<Status, string> = {
  Pendiente:    "bg-warning/20 text-warning border-warning/40",
  Aprobado:     "bg-success/10 text-success border-success/30",
  "En proceso": "bg-coffee-medium/10 text-coffee-medium border-coffee-medium/30",
  Entregado:    "bg-muted text-muted-foreground",
  Rechazado:    "bg-destructive/10 text-destructive border-destructive/30",
};

const STATUS_FLOW: Partial<Record<Status, Status>> = {
  Pendiente:    "Aprobado",
  Aprobado:     "En proceso",
  "En proceso": "Entregado",
};

function NewRequestModal({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (r: Request) => void }) {
  const [form, setForm] = useState({ product: PRODUCTS[0]?.name ?? "", qty: "", unit: "Kg", from: "B4", to: "Producción", note: "" });

  const set = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => {
    if (!form.product || !form.qty || Number(form.qty) <= 0) { toast.error("Completa todos los campos"); return; }
    const prod = PRODUCTS.find(p => p.name === form.product);
    const newReq: Request = {
      id: `SOL-${100 + Math.floor(Math.random() * 900)}`,
      date: new Date().toISOString().slice(0, 10),
      product: form.product,
      qty: Number(form.qty),
      unit: prod?.unit ?? form.unit,
      from: form.from,
      to: form.to,
      requester: "Usuario actual",
      status: "Pendiente",
      note: form.note || undefined,
    };
    onSave(newReq);
    setForm({ product: PRODUCTS[0]?.name ?? "", qty: "", unit: "Kg", from: "B4", to: "Producción", note: "" });
    onClose();
    toast.success("Solicitud creada", { description: `${newReq.id} — ${form.product}` });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Nueva solicitud</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Producto *</Label>
            <Select value={form.product} onValueChange={v => set("product", v)}>
              <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
              <SelectContent>
                {PRODUCTS.map(p => <SelectItem key={p.sku} value={p.name}>{p.name} — {p.warehouse}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Cantidad *</Label>
              <Input type="number" value={form.qty} onChange={e => set("qty", e.target.value)} min={1} placeholder="0" className="bg-background" />
            </div>
            <div className="space-y-1.5">
              <Label>Unidad</Label>
              <Select value={form.unit} onValueChange={v => set("unit", v)}>
                <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Kg", "L", "Und", "g", "ml"].map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Bodega origen</Label>
              <Select value={form.from} onValueChange={v => set("from", v)}>
                <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {WAREHOUSES.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Destino</Label>
              <Select value={form.to} onValueChange={v => set("to", v)}>
                <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Producción">Producción</SelectItem>
                  {WAREHOUSES.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Observación (opcional)</Label>
            <Input value={form.note} onChange={e => set("note", e.target.value)} placeholder="Motivo de la solicitud..." className="bg-background" />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button className="bg-gradient-caramel text-cream" onClick={handleSave}>Crear solicitud</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function SolicitudesPage() {
  const [requests, setRequests] = useState<Request[]>(REQUESTS as Request[]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [showNew, setShowNew] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const filtered = requests.filter(r => {
    const matchQ = !q || r.product.toLowerCase().includes(q.toLowerCase()) || r.id.toLowerCase().includes(q.toLowerCase()) || r.requester.toLowerCase().includes(q.toLowerCase());
    const matchStatus = statusFilter === "Todos" || r.status === statusFilter;
    return matchQ && matchStatus;
  });

  const advance = (id: string) => {
    setRequests(prev => prev.map(r => {
      if (r.id !== id) return r;
      const next = STATUS_FLOW[r.status];
      if (!next) return r;
      toast.success(`Solicitud ${next.toLowerCase()}`, { description: `${r.id} — ${r.product}` });
      return { ...r, status: next };
    }));
  };

  const reject = (id: string) => {
    setRequests(prev => prev.map(r => {
      if (r.id !== id || r.status === "Entregado") return r;
      toast.info("Solicitud rechazada", { description: r.id });
      return { ...r, status: "Rechazado" };
    }));
  };

  const exportData = filtered.map(r => ({
    ID: r.id, Fecha: r.date, Producto: r.product, Cantidad: r.qty, Unidad: r.unit,
    Origen: r.from, Destino: r.to, Solicitante: r.requester, Estado: r.status,
  }));

  const statuses: Status[] = ["Pendiente", "Aprobado", "En proceso", "Entregado", "Rechazado"];

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Operación</p>
          <h1 className="font-serif text-4xl text-foreground mt-1">Solicitudes internas</h1>
          <p className="text-muted-foreground mt-1">Flujo: solicitud → aprobación → despacho → recepción.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <div className="relative">
            <Button variant="outline" onClick={() => setShowExportMenu(v => !v)}>
              <Download className="h-4 w-4 mr-2" /> Exportar
            </Button>
            {showExportMenu && (
              <div className="absolute right-0 top-full mt-1 z-50 bg-card border border-border rounded-xl shadow-elegant p-1 min-w-40">
                <button onClick={() => { exportToExcel(exportData, "Solicitudes_Cafequipe"); setShowExportMenu(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted">
                  <FileSpreadsheet className="h-4 w-4 text-success" /> Excel (.xlsx)
                </button>
                <button onClick={() => { exportToCSV(exportData, "Solicitudes_Cafequipe"); setShowExportMenu(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted">
                  <FileSpreadsheet className="h-4 w-4 text-coffee-medium" /> CSV (.csv)
                </button>
              </div>
            )}
          </div>
          <Button className="bg-gradient-caramel text-cream" onClick={() => setShowNew(true)}>
            <Plus className="h-4 w-4 mr-2" /> Nueva solicitud
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-card border border-border p-4 shadow-soft flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-52">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar por ID, producto o solicitante..." className="pl-10 bg-background" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {["Todos", ...statuses].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`text-xs px-3 py-2 rounded-xl border transition ${statusFilter === s ? "bg-coffee-medium text-cream border-coffee-medium" : "bg-background border-border hover:border-caramel/50"}`}>
              {s}
            </button>
          ))}
        </div>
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
              <th className="px-2 py-3 font-medium">Estado</th>
              <th className="px-5 py-3 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-5 py-12 text-center text-muted-foreground">Sin solicitudes para los filtros seleccionados</td></tr>
            )}
            {filtered.map(r => (
              <tr key={r.id} className="border-t border-border/60 hover:bg-muted/40">
                <td className="px-5 py-3 font-mono text-xs">{r.id}</td>
                <td className="px-2 py-3 text-muted-foreground">{r.date}</td>
                <td className="px-2 py-3 font-medium">{r.product}</td>
                <td className="px-2 py-3 text-right">{r.qty} {r.unit}</td>
                <td className="px-2 py-3 text-muted-foreground">{r.from} → {r.to}</td>
                <td className="px-2 py-3">{r.requester}</td>
                <td className="px-2 py-3">
                  <Badge variant="outline" className={statusCls[r.status]}>{r.status}</Badge>
                </td>
                <td className="px-5 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {STATUS_FLOW[r.status] && (
                      <Button size="sm" variant="outline" onClick={() => advance(r.id)}
                        className="text-xs gap-1.5">
                        {r.status === "Pendiente" && <><CheckCircle className="h-3.5 w-3.5 text-success" /> Aprobar</>}
                        {r.status === "Aprobado" && <><Truck className="h-3.5 w-3.5 text-coffee-medium" /> Despachar</>}
                        {r.status === "En proceso" && <><CheckCircle className="h-3.5 w-3.5 text-success" /> Entregar</>}
                      </Button>
                    )}
                    {(r.status === "Pendiente" || r.status === "Aprobado") && (
                      <Button size="sm" variant="ghost" onClick={() => reject(r.id)} className="text-xs text-destructive hover:text-destructive gap-1.5">
                        <XCircle className="h-3.5 w-3.5" /> Rechazar
                      </Button>
                    )}
                    {(r.status === "Entregado" || r.status === "Rechazado") && (
                      <span className="text-xs text-muted-foreground px-2">Finalizado</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-5 py-3 border-t border-border/60 flex items-center justify-between text-sm text-muted-foreground">
          <span>Mostrando {filtered.length} de {requests.length} solicitudes</span>
          <span className="text-xs">
            {requests.filter(r => r.status === "Pendiente").length} pendientes ·{" "}
            {requests.filter(r => r.status === "En proceso").length} en proceso
          </span>
        </div>
      </div>

      <NewRequestModal open={showNew} onClose={() => setShowNew(false)} onSave={r => setRequests(prev => [r, ...prev])} />
    </div>
  );
}
