import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis, Legend,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FileText, TrendingUp, TrendingDown, BarChart2, Package, FileSpreadsheet } from "lucide-react";
import { MONTHLY_FLOW, TOP_PRODUCTS, PRODUCTS, WAREHOUSES, statusOf } from "@/lib/demo-data";
import { toast } from "sonner";
import { exportToExcel, exportToCSV } from "@/hooks/use-export";

export const Route = createFileRoute("/dashboard/reportes")({ component: ReportesPage });

const abcData = [
  { name: "Clase A", value: 58, color: "var(--caramel)" },
  { name: "Clase B", value: 28, color: "var(--coffee-medium)" },
  { name: "Clase C", value: 14, color: "var(--beige)" },
];

const categoryData = [
  { name: "Materia Prima", value: PRODUCTS.filter(p => p.category === "Materia Prima").length, color: "var(--coffee-medium)" },
  { name: "Insumo", value: PRODUCTS.filter(p => p.category === "Insumo").length, color: "var(--caramel)" },
  { name: "Producto Terminado", value: PRODUCTS.filter(p => p.category === "Producto Terminado").length, color: "var(--success)" },
];

function ReportesPage() {
  const [period, setPeriod] = useState("6m");
  const [warehouse, setWarehouse] = useState("all");

  const totalEntradas = MONTHLY_FLOW.reduce((a, m) => a + m.entradas, 0);
  const totalSalidas = MONTHLY_FLOW.reduce((a, m) => a + m.salidas, 0);
  const criticalCount = PRODUCTS.filter(p => statusOf(p) === "critical" || statusOf(p) === "expiring").length;
  const [showExportMenu, setShowExportMenu] = useState(false);

  const handleExportExcel = () => {
    const data = PRODUCTS.map(p => ({
      SKU: p.sku, Producto: p.name, Categoría: p.category, Bodega: p.warehouse,
      Stock: p.stock, Unidad: p.unit, Mínimo: p.min, ABC: p.abc, Vencimiento: p.expiry,
    }));
    exportToExcel(data, "Reporte_Inventario_Cafequipe", "Inventario");
    setShowExportMenu(false);
  };

  const handleExportCSV = () => {
    const data = MONTHLY_FLOW.map(m => ({ Mes: m.mes, Entradas: m.entradas, Salidas: m.salidas, Balance: m.entradas - m.salidas }));
    exportToCSV(data, "Reporte_Flujo_Mensual");
    setShowExportMenu(false);
  };

  const handleExportTopProducts = () => {
    exportToExcel(TOP_PRODUCTS.map(p => ({ Producto: p.name, Movimientos: p.movements })), "Productos_Mas_Movidos");
    setShowExportMenu(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Gestión</p>
          <h1 className="font-serif text-4xl text-foreground mt-1">Reportes ejecutivos</h1>
          <p className="text-muted-foreground mt-1">Análisis de inventario, movimientos y producción.</p>
        </div>
        <div className="relative">
          <Button variant="outline" onClick={() => setShowExportMenu(v => !v)}>
            <Download className="h-4 w-4 mr-2" /> Exportar
          </Button>
          {showExportMenu && (
            <div className="absolute right-0 top-full mt-1 z-50 bg-card border border-border rounded-xl shadow-elegant p-1 min-w-52">
              <button onClick={handleExportExcel} className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted">
                <FileSpreadsheet className="h-4 w-4 text-success" /> Inventario completo (.xlsx)
              </button>
              <button onClick={handleExportCSV} className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted">
                <FileSpreadsheet className="h-4 w-4 text-coffee-medium" /> Flujo mensual (.csv)
              </button>
              <button onClick={handleExportTopProducts} className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted">
                <FileSpreadsheet className="h-4 w-4 text-caramel" /> Productos más movidos (.xlsx)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-card border border-border p-4 shadow-soft flex flex-wrap gap-4 items-center">
        <span className="text-sm text-muted-foreground font-medium">Filtros:</span>
        <div className="flex gap-3 flex-wrap">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-40 bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1m">Último mes</SelectItem>
              <SelectItem value="3m">Últimos 3 meses</SelectItem>
              <SelectItem value="6m">Últimos 6 meses</SelectItem>
              <SelectItem value="12m">Último año</SelectItem>
            </SelectContent>
          </Select>
          <Select value={warehouse} onValueChange={setWarehouse}>
            <SelectTrigger className="w-44 bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las bodegas</SelectItem>
              {WAREHOUSES.map(w => (
                <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {(period !== "6m" || warehouse !== "all") && (
            <Button variant="ghost" size="sm" onClick={() => { setPeriod("6m"); setWarehouse("all"); }}>
              Limpiar filtros
            </Button>
          )}
        </div>
        <div className="ml-auto flex gap-2">
          <Badge variant="outline" className="bg-muted">Período: {period === "6m" ? "6 meses" : period === "1m" ? "1 mes" : period === "3m" ? "3 meses" : "1 año"}</Badge>
          <Badge variant="outline" className="bg-muted">{warehouse === "all" ? "Todas las bodegas" : warehouse}</Badge>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: "Total entradas", value: totalEntradas.toLocaleString(), sub: "unidades", icon: TrendingUp, color: "text-success bg-success/10" },
          { label: "Total salidas", value: totalSalidas.toLocaleString(), sub: "unidades", icon: TrendingDown, color: "text-caramel bg-caramel/10" },
          { label: "Balance neto", value: (totalEntradas - totalSalidas).toLocaleString(), sub: "unidades", icon: BarChart2, color: "text-coffee-medium bg-coffee-medium/10" },
          { label: "Alertas activas", value: criticalCount.toString(), sub: "requieren atención", icon: Package, color: "text-destructive bg-destructive/10" },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl bg-card border border-border p-5 shadow-soft flex items-center gap-4">
            <div className={`h-12 w-12 rounded-xl grid place-items-center shrink-0 ${kpi.color}`}>
              <kpi.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">{kpi.label}</p>
              <p className="font-serif text-2xl font-semibold">{kpi.value}</p>
              <p className="text-xs text-muted-foreground">{kpi.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Flow Chart */}
      <div className="rounded-2xl bg-card border border-border p-6 shadow-soft">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-serif text-xl text-foreground">Flujo mensual de inventario</h3>
            <p className="text-sm text-muted-foreground">Entradas vs. Salidas acumuladas por mes</p>
          </div>
          <div className="flex gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-caramel" /> Entradas</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-coffee-medium" /> Salidas</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={MONTHLY_FLOW}>
            <defs>
              <linearGradient id="rg1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--caramel)" stopOpacity={0.5} />
                <stop offset="100%" stopColor="var(--caramel)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="rg2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--coffee-medium)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="var(--coffee-medium)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="mes" stroke="var(--muted-foreground)" fontSize={12} />
            <YAxis stroke="var(--muted-foreground)" fontSize={12} />
            <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
            <Area type="monotone" dataKey="entradas" stroke="var(--caramel)" strokeWidth={2.5} fill="url(#rg1)" name="Entradas" />
            <Area type="monotone" dataKey="salidas" stroke="var(--coffee-medium)" strokeWidth={2.5} fill="url(#rg2)" name="Salidas" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Products */}
        <div className="rounded-2xl bg-card border border-border p-6 shadow-soft">
          <h3 className="font-serif text-xl mb-1">Productos más movidos</h3>
          <p className="text-sm text-muted-foreground mb-5">Por número de movimientos registrados</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={TOP_PRODUCTS} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} />
              <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={10} width={160} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
              <Bar dataKey="movements" fill="var(--caramel)" radius={[0, 6, 6, 0]} name="Movimientos" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Charts */}
        <div className="grid grid-rows-2 gap-4">
          <div className="rounded-2xl bg-card border border-border p-5 shadow-soft">
            <h3 className="font-serif text-lg mb-3">Distribución ABC</h3>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={120} height={100}>
                <PieChart>
                  <Pie data={abcData} dataKey="value" innerRadius={30} outerRadius={48} paddingAngle={3}>
                    {abcData.map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 flex-1">
                {abcData.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: d.color }} />
                      {d.name}
                    </span>
                    <span className="font-semibold">{d.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="rounded-2xl bg-card border border-border p-5 shadow-soft">
            <h3 className="font-serif text-lg mb-3">SKUs por categoría</h3>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={120} height={100}>
                <PieChart>
                  <Pie data={categoryData} dataKey="value" innerRadius={30} outerRadius={48} paddingAngle={3}>
                    {categoryData.map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 flex-1">
                {categoryData.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: d.color }} />
                      <span className="truncate max-w-30">{d.name}</span>
                    </span>
                    <span className="font-semibold">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Capacity Table */}
      <div className="rounded-2xl bg-card border border-border p-6 shadow-soft">
        <h3 className="font-serif text-xl mb-1">Utilización de bodegas</h3>
        <p className="text-sm text-muted-foreground mb-5">Capacidad ocupada por bodega</p>
        <div className="space-y-4">
          {WAREHOUSES.map((w) => (
            <div key={w.id} className="flex items-center gap-4">
              <div className="w-28 text-sm font-medium shrink-0">{w.name}</div>
              <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${w.capacity >= 80 ? "bg-destructive" : w.capacity >= 60 ? "bg-caramel" : "bg-success"}`}
                  style={{ width: `${w.capacity}%` }}
                />
              </div>
              <div className="w-12 text-sm font-semibold text-right">{w.capacity}%</div>
              <Badge variant="outline" className={
                w.capacity >= 80 ? "bg-destructive/10 text-destructive border-destructive/30" :
                w.capacity >= 60 ? "bg-caramel/15 text-caramel border-caramel/30" :
                "bg-success/10 text-success border-success/30"
              }>{w.capacity >= 80 ? "Alta" : w.capacity >= 60 ? "Media" : "Baja"}</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
