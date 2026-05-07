import { createFileRoute } from "@tanstack/react-router";
import { Boxes, TrendingUp, AlertTriangle, Truck, Factory, PackageCheck } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { MOVEMENTS, PRODUCTS, WAREHOUSES, statusOf } from "@/lib/demo-data";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardHome,
});

const flowData = [
  { d: "Lun", entradas: 1200, salidas: 980 },
  { d: "Mar", entradas: 1450, salidas: 1100 },
  { d: "Mié", entradas: 980, salidas: 1320 },
  { d: "Jue", entradas: 1620, salidas: 1240 },
  { d: "Vie", entradas: 1380, salidas: 1490 },
  { d: "Sáb", entradas: 720, salidas: 410 },
  { d: "Dom", entradas: 320, salidas: 180 },
];

const abcData = [
  { name: "Clase A", value: 58, color: "var(--caramel)" },
  { name: "Clase B", value: 28, color: "var(--coffee-medium)" },
  { name: "Clase C", value: 14, color: "var(--beige)" },
];

function DashboardHome() {
  const critical = PRODUCTS.filter((p) => statusOf(p) === "critical" || statusOf(p) === "expiring");
  const totalSku = PRODUCTS.length;
  const totalStock = PRODUCTS.reduce((a, p) => a + p.stock, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Panel ejecutivo</p>
          <h1 className="font-serif text-4xl text-foreground mt-1">Buen día, bienvenido a Syncra</h1>
          <p className="text-muted-foreground mt-1">Visión 360° de inventario, producción y operación logística.</p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Badge variant="outline" className="bg-success/10 text-success border-success/30">● En línea</Badge>
          <Badge variant="outline">Última sincronización · hace 2 min</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard label="SKUs activos" value={totalSku.toString()} delta="+3 este mes" icon={<Boxes className="h-5 w-5" />} accent="caramel" />
        <KpiCard label="Unidades en stock" value={totalStock.toLocaleString()} delta="+8.4%" icon={<PackageCheck className="h-5 w-5" />} accent="success" />
        <KpiCard label="Rotación (mes)" value="4.2x" delta="+0.3" icon={<TrendingUp className="h-5 w-5" />} accent="coffee" />
        <KpiCard label="Alertas críticas" value={critical.length.toString()} delta="Requiere atención" deltaPositive={false} icon={<AlertTriangle className="h-5 w-5" />} accent="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl bg-card border border-border p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-xl text-foreground">Flujo de inventario · 7 días</h3>
              <p className="text-sm text-muted-foreground">Entradas y salidas globales por bodega</p>
            </div>
            <div className="flex gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-caramel" /> Entradas</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-coffee-medium" /> Salidas</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={flowData}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--caramel)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="var(--caramel)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--coffee-medium)" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="var(--coffee-medium)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="d" stroke="var(--muted-foreground)" fontSize={12} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
              <Area type="monotone" dataKey="entradas" stroke="var(--caramel)" strokeWidth={2.5} fill="url(#g1)" />
              <Area type="monotone" dataKey="salidas" stroke="var(--coffee-medium)" strokeWidth={2.5} fill="url(#g2)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl bg-card border border-border p-6 shadow-soft">
          <h3 className="font-serif text-xl text-foreground">Clasificación ABC</h3>
          <p className="text-sm text-muted-foreground">Distribución del valor de inventario</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={abcData} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={3}>
                {abcData.map((d) => <Cell key={d.name} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {abcData.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: d.color }} />
                  {d.name}
                </span>
                <span className="font-medium">{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl bg-card border border-border p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-xl text-foreground">Movimientos recientes</h3>
              <p className="text-sm text-muted-foreground">Últimas operaciones registradas en bodegas</p>
            </div>
          </div>
          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                  <th className="px-6 py-3 font-medium">ID</th>
                  <th className="px-2 py-3 font-medium">Tipo</th>
                  <th className="px-2 py-3 font-medium">Producto</th>
                  <th className="px-2 py-3 font-medium">Bodega</th>
                  <th className="px-2 py-3 font-medium text-right">Cantidad</th>
                  <th className="px-6 py-3 font-medium">Usuario</th>
                </tr>
              </thead>
              <tbody>
                {MOVEMENTS.map((m) => (
                  <tr key={m.id} className="border-b border-border/60 hover:bg-muted/40">
                    <td className="px-6 py-3 font-mono text-xs">{m.id}</td>
                    <td className="px-2 py-3">
                      <Badge variant="outline" className={
                        m.type === "Entrada" ? "bg-success/10 text-success border-success/30" :
                        m.type === "Salida" ? "bg-caramel/10 text-caramel border-caramel/30" :
                        m.type === "Traslado" ? "bg-coffee-medium/10 text-coffee-medium border-coffee-medium/30" :
                        "bg-warning/20 text-warning border-warning/40"
                      }>{m.type}</Badge>
                    </td>
                    <td className="px-2 py-3">{m.product}</td>
                    <td className="px-2 py-3 text-muted-foreground">{m.warehouse}</td>
                    <td className="px-2 py-3 text-right font-medium">{m.qty} {m.unit}</td>
                    <td className="px-6 py-3 text-muted-foreground">{m.user}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl bg-card border border-border p-6 shadow-soft">
          <h3 className="font-serif text-xl text-foreground mb-1">Capacidad por bodega</h3>
          <p className="text-sm text-muted-foreground mb-4">Utilización del almacén</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={WAREHOUSES.map(w => ({ name: w.name, capacidad: w.capacity }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
              <Bar dataKey="capacidad" fill="var(--caramel)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="space-y-3 mt-4">
            {WAREHOUSES.map((w) => (
              <div key={w.id} className="flex items-start gap-3 p-3 rounded-xl bg-muted/40">
                <div className="h-9 w-9 rounded-lg bg-caramel/15 text-caramel grid place-items-center">
                  {w.id === "B4" ? <Factory className="h-4 w-4" /> : w.id === "B12" ? <PackageCheck className="h-4 w-4" /> : <Truck className="h-4 w-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{w.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{w.purpose}</p>
                </div>
                <span className="text-sm font-semibold">{w.capacity}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
