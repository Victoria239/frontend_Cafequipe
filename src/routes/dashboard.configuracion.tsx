import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Building2, Bell, Shield, Warehouse, Package, Save, ChevronRight,
  Mail, Clock, AlertTriangle, Database, Palette,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/configuracion")({ component: ConfiguracionPage });

type Section = "empresa" | "alertas" | "bodegas" | "categorias" | "notificaciones" | "seguridad";

const NAV: Array<{ id: Section; label: string; icon: React.ElementType; desc: string }> = [
  { id: "empresa",        label: "Empresa",        icon: Building2,     desc: "Datos generales de la organización" },
  { id: "alertas",        label: "Alertas",         icon: AlertTriangle, desc: "Umbrales y reglas de inventario" },
  { id: "bodegas",        label: "Bodegas",         icon: Warehouse,     desc: "Configuración de almacenes" },
  { id: "categorias",     label: "Categorías",      icon: Package,       desc: "Tipos y clasificaciones de productos" },
  { id: "notificaciones", label: "Notificaciones",  icon: Bell,          desc: "Canales y frecuencia de avisos" },
  { id: "seguridad",      label: "Seguridad",       icon: Shield,        desc: "Sesiones, contraseñas y acceso" },
];

function SaveButton({ onSave }: { onSave: () => void }) {
  return (
    <Button className="bg-gradient-caramel text-cream" onClick={onSave}>
      <Save className="h-4 w-4 mr-2" /> Guardar cambios
    </Button>
  );
}

function SectionHeader({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="mb-6">
      <h2 className="font-serif text-2xl text-foreground">{title}</h2>
      <p className="text-sm text-muted-foreground mt-0.5">{desc}</p>
    </div>
  );
}

function FieldRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
      <div className="sm:w-52 shrink-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function EmpresaSection({ onSave }: { onSave: () => void }) {
  return (
    <div className="space-y-6">
      <SectionHeader title="Datos de la empresa" desc="Información general de Cafequipe" />
      <div className="space-y-5">
        <FieldRow label="Nombre de la empresa">
          <Input required defaultValue="Cafequipe S.A.S." className="bg-background max-w-sm" />
        </FieldRow>
        <Separator />
        <FieldRow label="NIT / RUT">
          <Input required defaultValue="901.234.567-1" className="bg-background max-w-sm" />
        </FieldRow>
        <Separator />
        <FieldRow label="Correo administrativo">
          <Input type="email" required defaultValue="admin@cafequipe.co" className="bg-background max-w-sm" />
        </FieldRow>
        <Separator />
        <FieldRow label="Teléfono">
          <Input required defaultValue="+57 310 555 0100" className="bg-background max-w-sm" />
        </FieldRow>
        <Separator />
        <FieldRow label="Ciudad / País">
          <Input required defaultValue="Bogotá, Colombia" className="bg-background max-w-sm" />
        </FieldRow>
        <Separator />
        <FieldRow label="Moneda del sistema">
          <Select defaultValue="cop">
            <SelectTrigger className="bg-background max-w-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cop">COP — Peso colombiano</SelectItem>
              <SelectItem value="usd">USD — Dólar estadounidense</SelectItem>
            </SelectContent>
          </Select>
        </FieldRow>
        <Separator />
        <FieldRow label="Zona horaria">
          <Select defaultValue="bogota">
            <SelectTrigger className="bg-background max-w-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bogota">América/Bogotá (UTC-5)</SelectItem>
              <SelectItem value="mexico">América/México (UTC-6)</SelectItem>
            </SelectContent>
          </Select>
        </FieldRow>
      </div>
      <div className="flex justify-end pt-2"><SaveButton onSave={onSave} /></div>
    </div>
  );
}

function AlertasSection({ onSave }: { onSave: () => void }) {
  const [stockMinPct, setStockMinPct] = useState("60");
  const [expDays, setExpDays] = useState("30");
  const [autoAlert, setAutoAlert] = useState(true);
  const [emailAlert, setEmailAlert] = useState(true);

  return (
    <div className="space-y-6">
      <SectionHeader title="Reglas de alertas" desc="Define cuándo el sistema genera advertencias automáticas" />
      <div className="space-y-5">
        <FieldRow label="Stock crítico" hint="% del mínimo para activar alerta roja">
          <div className="flex items-center gap-3 max-w-sm">
            <Input type="number" value={stockMinPct} onChange={e => setStockMinPct(e.target.value)} className="bg-background w-24" min={0} max={100} />
            <span className="text-sm text-muted-foreground">% del stock mínimo</span>
          </div>
        </FieldRow>
        <Separator />
        <FieldRow label="Días para vencimiento" hint="Días antes del vencimiento para alertar">
          <div className="flex items-center gap-3 max-w-sm">
            <Input type="number" value={expDays} onChange={e => setExpDays(e.target.value)} className="bg-background w-24" min={1} />
            <span className="text-sm text-muted-foreground">días antes de vencer</span>
          </div>
        </FieldRow>
        <Separator />
        <FieldRow label="Alertas automáticas" hint="Evaluar stock al registrar movimientos">
          <Switch checked={autoAlert} onCheckedChange={setAutoAlert} />
        </FieldRow>
        <Separator />
        <FieldRow label="Notificar por correo" hint="Enviar email al jefe de bodega con alertas">
          <Switch checked={emailAlert} onCheckedChange={setEmailAlert} />
        </FieldRow>
        <Separator />
        <FieldRow label="Clasificación ABC automática">
          <Switch defaultChecked />
        </FieldRow>
      </div>
      <div className="flex justify-end pt-2"><SaveButton onSave={onSave} /></div>
    </div>
  );
}

function BodegasSection({ onSave }: { onSave: () => void }) {
  return (
    <div className="space-y-6">
      <SectionHeader title="Configuración de bodegas" desc="Parámetros generales de los almacenes" />
      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="px-5 py-3 font-medium">Bodega</th>
              <th className="px-2 py-3 font-medium">Propósito</th>
              <th className="px-2 py-3 font-medium">Responsable</th>
              <th className="px-2 py-3 font-medium text-center">FIFO activo</th>
              <th className="px-5 py-3 font-medium text-center">Activa</th>
            </tr>
          </thead>
          <tbody>
            {[
              { id: "B12", name: "Bodega 12", purpose: "Producto terminado e insumos", responsible: "Jefe de Bodega", fifo: true, active: true },
              { id: "B4",  name: "Bodega 4",  purpose: "Materia prima",                responsible: "Jefe de Producción", fifo: true, active: true },
              { id: "B3",  name: "Bodega 3",  purpose: "Insumos operativos",           responsible: "Operarios", fifo: false, active: true },
            ].map((w) => (
              <tr key={w.id} className="border-t border-border/60 hover:bg-muted/40">
                <td className="px-5 py-3 font-medium">{w.name}</td>
                <td className="px-2 py-3 text-muted-foreground">{w.purpose}</td>
                <td className="px-2 py-3">{w.responsible}</td>
                <td className="px-2 py-3 text-center"><Switch defaultChecked={w.fifo} /></td>
                <td className="px-5 py-3 text-center"><Switch defaultChecked={w.active} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end pt-2"><SaveButton onSave={onSave} /></div>
    </div>
  );
}

function CategoriasSection({ onSave }: { onSave: () => void }) {
  const cats = [
    { name: "Materia Prima",      sub: ["Lácteo", "Endulzante", "Fruto seco", "Fruto", "Saborizante", "Enzima"], color: "bg-coffee-medium/10 text-coffee-medium" },
    { name: "Insumo",             sub: ["Envase", "Tapa", "Empaque", "Etiqueta"], color: "bg-caramel/10 text-caramel" },
    { name: "Producto Terminado", sub: ["Arequipe", "Cuyabritos", "Saborizado"], color: "bg-success/10 text-success" },
  ];
  return (
    <div className="space-y-6">
      <SectionHeader title="Categorías y subcategorías" desc="Taxonomía de productos del inventario" />
      <div className="space-y-4">
        {cats.map((c) => (
          <div key={c.name} className="rounded-xl border border-border p-5">
            <div className="flex items-center justify-between mb-3">
              <Badge className={`${c.color} border-0 text-sm px-3 py-1`}>{c.name}</Badge>
              <Button variant="ghost" size="sm">+ Subcategoría</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {c.sub.map((s) => (
                <span key={s} className="text-xs px-3 py-1.5 rounded-lg bg-muted text-muted-foreground border border-border">{s}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-end pt-2"><SaveButton onSave={onSave} /></div>
    </div>
  );
}

function NotificacionesSection({ onSave }: { onSave: () => void }) {
  return (
    <div className="space-y-6">
      <SectionHeader title="Notificaciones" desc="Canales y tipos de avisos del sistema" />
      <div className="space-y-5">
        {[
          { label: "Alertas de stock crítico",    hint: "Aviso cuando el stock baje del umbral",    def: true },
          { label: "Solicitudes pendientes",       hint: "Recordatorio de solicitudes sin aprobar",  def: true },
          { label: "Productos por vencer",         hint: "Aviso X días antes del vencimiento",       def: true },
          { label: "Órdenes de producción",        hint: "Cambios de estado en órdenes activas",     def: false },
          { label: "Resumen diario",               hint: "Email con el resumen de movimientos",      def: false },
          { label: "Nuevos usuarios creados",      hint: "Notificar al gerente al crear usuarios",   def: true },
        ].map((n, i) => (
          <div key={n.label}>
            {i > 0 && <Separator className="mb-5" />}
            <FieldRow label={n.label} hint={n.hint}>
              <Switch defaultChecked={n.def} />
            </FieldRow>
          </div>
        ))}
        <Separator />
        <FieldRow label="Correo de notificaciones" hint="Destino de los emails automáticos">
          <Input defaultValue="alertas@cafequipe.co" className="bg-background max-w-sm" />
        </FieldRow>
        <Separator />
        <FieldRow label="Frecuencia del resumen">
          <Select defaultValue="daily">
            <SelectTrigger className="bg-background max-w-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="realtime">Tiempo real</SelectItem>
              <SelectItem value="daily">Diario (8:00 AM)</SelectItem>
              <SelectItem value="weekly">Semanal (lunes)</SelectItem>
            </SelectContent>
          </Select>
        </FieldRow>
      </div>
      <div className="flex justify-end pt-2"><SaveButton onSave={onSave} /></div>
    </div>
  );
}

function SeguridadSection({ onSave }: { onSave: () => void }) {
  return (
    <div className="space-y-6">
      <SectionHeader title="Seguridad y acceso" desc="Políticas de sesión, contraseñas y autenticación" />
      <div className="space-y-5">
        <FieldRow label="Expiración de sesión" hint="Tiempo de inactividad antes de cerrar sesión">
          <Select defaultValue="60">
            <SelectTrigger className="bg-background max-w-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30">30 minutos</SelectItem>
              <SelectItem value="60">1 hora</SelectItem>
              <SelectItem value="120">2 horas</SelectItem>
              <SelectItem value="480">8 horas</SelectItem>
            </SelectContent>
          </Select>
        </FieldRow>
        <Separator />
        <FieldRow label="Intentos de login" hint="Bloquear cuenta tras N intentos fallidos">
          <Input type="number" defaultValue={5} className="bg-background w-24" min={1} max={10} />
        </FieldRow>
        <Separator />
        <FieldRow label="Doble autenticación (2FA)" hint="Requiere código adicional al iniciar sesión">
          <div className="flex items-center gap-3">
            <Switch />
            <Badge variant="outline" className="bg-muted text-muted-foreground">Próximamente</Badge>
          </div>
        </FieldRow>
        <Separator />
        <FieldRow label="Bitácora de accesos" hint="Registrar cada inicio y cierre de sesión">
          <Switch defaultChecked />
        </FieldRow>
        <Separator />
        <FieldRow label="Longitud mínima de contraseña">
          <Input type="number" defaultValue={8} className="bg-background w-24" min={6} max={32} />
        </FieldRow>
        <Separator />
        <FieldRow label="Forzar cambio de contraseña" hint="Cada cuántos días se fuerza renovación">
          <Select defaultValue="never">
            <SelectTrigger className="bg-background max-w-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="never">Nunca</SelectItem>
              <SelectItem value="90">Cada 90 días</SelectItem>
              <SelectItem value="180">Cada 180 días</SelectItem>
              <SelectItem value="365">Anualmente</SelectItem>
            </SelectContent>
          </Select>
        </FieldRow>
      </div>
      <div className="flex justify-end pt-2"><SaveButton onSave={onSave} /></div>
    </div>
  );
}

function ConfiguracionPage() {
  const [active, setActive] = useState<Section>("empresa");

  const handleSave = () => {
    toast.success("Configuración guardada", { description: "Los cambios se aplicaron correctamente." });
  };

  const sections: Record<Section, React.ReactNode> = {
    empresa:        <EmpresaSection onSave={handleSave} />,
    alertas:        <AlertasSection onSave={handleSave} />,
    bodegas:        <BodegasSection onSave={handleSave} />,
    categorias:     <CategoriasSection onSave={handleSave} />,
    notificaciones: <NotificacionesSection onSave={handleSave} />,
    seguridad:      <SeguridadSection onSave={handleSave} />,
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Administración</p>
        <h1 className="font-serif text-4xl text-foreground mt-1">Configuración del sistema</h1>
        <p className="text-muted-foreground mt-1">Ajustes generales, alertas, bodegas y seguridad.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Sidebar nav */}
        <nav className="lg:col-span-1 space-y-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActive(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition ${
                  isActive
                    ? "bg-gradient-caramel text-cream shadow-glow"
                    : "hover:bg-muted/60 text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className={`text-xs truncate ${isActive ? "text-cream/70" : "text-muted-foreground"}`}>{item.desc}</p>
                </div>
                <ChevronRight className={`h-4 w-4 shrink-0 transition-transform ${isActive ? "rotate-90" : "opacity-40"}`} />
              </button>
            );
          })}
        </nav>

        {/* Content */}
        <div className="lg:col-span-3 rounded-2xl bg-card border border-border p-6 shadow-soft">
          {sections[active]}
        </div>
      </div>
    </div>
  );
}
