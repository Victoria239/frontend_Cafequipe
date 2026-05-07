import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Mail, Lock, ArrowRight, ShieldCheck, Boxes, Truck, BarChart3, Bell, KeyRound, Coffee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth, ROLE_LABELS } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Iniciar sesión · Syncra Cafequipe" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("gerente@cafequipe.co");
  const [password, setPassword] = useState("demo1234");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/dashboard" />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Bienvenido a Syncra");
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid lg:grid-cols-[1.05fr_1fr] bg-background">
      {/* LEFT — dark coffee panel */}
      <aside className="relative hidden lg:flex flex-col justify-between p-12 text-cream overflow-hidden bg-gradient-coffee">
        <div className="absolute inset-0 coffee-pattern opacity-80" />
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-caramel/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-caramel/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-gradient-caramel grid place-items-center shadow-glow">
            <Coffee className="h-6 w-6 text-cream" />
          </div>
          <div>
            <p className="font-serif text-2xl leading-none text-cream">Syncra</p>
            <p className="text-xs uppercase tracking-[0.2em] text-cream/70">by Cafequipe</p>
          </div>
        </div>

        <div className="relative z-10 space-y-8 max-w-xl">
          <h1 className="font-serif text-5xl xl:text-6xl leading-[1.05] text-cream">
            Gestión inteligente de inventario, recepción y despacho.
          </h1>
          <p className="text-cream/75 text-lg leading-relaxed max-w-md">
            Plataforma WMS diseñada para Cafequipe: arequipe, cuyabritos y
            productos derivados lácteos. Trazabilidad completa, control en
            tiempo real y operación sin fricción.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <FeatureCard icon={<Boxes className="h-4 w-4" />} title="Inventario en vivo" desc="Stock, lotes y FEFO" />
            <FeatureCard icon={<Truck className="h-4 w-4" />} title="Despacho regional" desc="Traslados auditados" />
            <FeatureCard icon={<BarChart3 className="h-4 w-4" />} title="Indicadores" desc="KPIs ejecutivos" />
            <FeatureCard icon={<Bell className="h-4 w-4" />} title="Alertas" desc="Vencimiento y reorden" />
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap gap-x-6 gap-y-2 text-xs text-cream/70">
          <span className="inline-flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5 text-caramel" /> Acceso seguro</span>
          <span className="inline-flex items-center gap-2"><KeyRound className="h-3.5 w-3.5 text-caramel" /> Roles y permisos</span>
          <span className="inline-flex items-center gap-2"><BarChart3 className="h-3.5 w-3.5 text-caramel" /> Auditoría operativa</span>
        </div>
      </aside>

      {/* RIGHT — form */}
      <main className="relative flex items-center justify-center p-6 sm:p-12 bg-gradient-cream">
        <div className="absolute inset-0 coffee-pattern opacity-60" />
        <div className="relative w-full max-w-md">
          <div className="lg:hidden mb-8 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-caramel grid place-items-center">
              <Coffee className="h-5 w-5 text-cream" />
            </div>
            <p className="font-serif text-2xl">Syncra</p>
          </div>

          <div className="rounded-3xl bg-card/90 backdrop-blur-xl border border-border shadow-elegant p-8 sm:p-10">
            <div className="space-y-1.5 mb-8">
              <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Bienvenido</p>
              <h2 className="font-serif text-3xl text-coffee-dark">Inicia sesión</h2>
              <p className="text-sm text-muted-foreground">Accede a tu panel operativo de Cafequipe.</p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Correo corporativo</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-11 bg-background" required />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Contraseña</Label>
                  <button type="button" className="text-xs text-caramel hover:underline">¿Olvidaste tu contraseña?</button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 h-11 bg-background" required />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                <Checkbox defaultChecked /> Recordar sesión en este equipo
              </label>

              <Button type="submit" disabled={loading}
                className="w-full h-11 bg-gradient-caramel text-cream hover:opacity-95 shadow-glow group">
                {loading ? "Verificando..." : <>Ingresar al sistema <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" /></>}
              </Button>
            </form>

            <div className="mt-8 pt-6 border-t border-border">
              <p className="text-[11px] uppercase tracking-widest text-muted-foreground mb-3">Roles disponibles</p>
              <div className="flex flex-wrap gap-1.5">
                {Object.values(ROLE_LABELS).map((r) => (
                  <span key={r} className="text-xs px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground border border-border">
                    {r}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-[11px] text-muted-foreground">
                Demo: usa <code className="px-1 rounded bg-muted">gerente@cafequipe.co</code>, <code className="px-1 rounded bg-muted">bodega@cafequipe.co</code>, <code className="px-1 rounded bg-muted">produccion@cafequipe.co</code> u <code className="px-1 rounded bg-muted">operario@cafequipe.co</code>.
              </p>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6">
            © {new Date().getFullYear()} Cafequipe — Syncra WMS · Todos los derechos reservados
          </p>
        </div>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="glass rounded-2xl p-4 hover:bg-white/10 transition">
      <div className="h-8 w-8 rounded-lg bg-caramel/20 text-caramel grid place-items-center mb-3">{icon}</div>
      <p className="text-sm font-medium text-cream">{title}</p>
      <p className="text-xs text-cream/60 mt-0.5">{desc}</p>
    </div>
  );
}
