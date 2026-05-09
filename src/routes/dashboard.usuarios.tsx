import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Plus, Mail, Pencil, KeyRound, Search } from "lucide-react";
import { ROLE_LABELS, type Role } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/usuarios")({ component: UsuariosPage });

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  created: string;
}

const INITIAL_USERS: UserRecord[] = [
  { id: "1", name: "Carolina Mora",  email: "gerente@cafequipe.co",    role: "gerente",         active: true,  created: "2026-01-10" },
  { id: "2", name: "Andrés Rojas",   email: "bodega@cafequipe.co",     role: "jefe_bodega",     active: true,  created: "2026-01-10" },
  { id: "3", name: "Luisa Méndez",   email: "produccion@cafequipe.co", role: "jefe_produccion", active: true,  created: "2026-01-10" },
  { id: "4", name: "Jorge Pérez",    email: "operario@cafequipe.co",   role: "operario",        active: true,  created: "2026-02-05" },
  { id: "5", name: "María Silva",    email: "maria@cafequipe.co",      role: "operario",        active: false, created: "2026-05-05" },
];

const ROLE_COLORS: Record<Role, string> = {
  gerente:         "bg-caramel/15 text-caramel border-caramel/30",
  jefe_bodega:     "bg-coffee-medium/15 text-coffee-medium border-coffee-medium/30",
  jefe_produccion: "bg-success/10 text-success border-success/30",
  operario:        "bg-muted text-muted-foreground",
};

interface UserFormProps {
  open: boolean;
  onClose: () => void;
  editing?: UserRecord | null;
  onSave: (u: UserRecord) => void;
}

function UserModal({ open, onClose, editing, onSave }: UserFormProps) {
  const isEdit = !!editing;
  const [form, setForm] = useState<Partial<UserRecord>>(editing ?? { role: "operario", active: true });
  const set = (k: keyof UserRecord, v: string | boolean) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => {
    if (!form.name?.trim() || !form.email?.trim()) { toast.error("Nombre y correo son obligatorios"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email ?? "")) { toast.error("Correo inválido"); return; }
    const now = new Date().toISOString().slice(0, 10);
    onSave({
      id: editing?.id ?? String(Date.now()),
      name: form.name!,
      email: form.email!,
      role: (form.role ?? "operario") as Role,
      active: form.active ?? true,
      created: editing?.created ?? now,
    });
    onClose();
    toast.success(isEdit ? "Usuario actualizado" : "Usuario creado", { description: form.name });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">{isEdit ? "Editar usuario" : "Nuevo usuario"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Nombre completo *</Label>
            <Input required value={form.name ?? ""} onChange={e => set("name", e.target.value)} placeholder="Juan García" className="bg-background" />
          </div>
          <div className="space-y-1.5">
            <Label>Correo corporativo *</Label>
            <Input type="email" required value={form.email ?? ""} onChange={e => set("email", e.target.value)} placeholder="usuario@cafequipe.co" className="bg-background" />
          </div>
          <div className="space-y-1.5">
            <Label>Rol *</Label>
            <Select value={form.role} onValueChange={v => set("role", v)}>
              <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
              <SelectContent>
                {(Object.keys(ROLE_LABELS) as Role[]).map(r => (
                  <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {form.role === "gerente" && "Acceso completo al sistema."}
              {form.role === "jefe_bodega" && "Gestión de inventario y bodegas."}
              {form.role === "jefe_produccion" && "Producción y solicitudes de materiales."}
              {form.role === "operario" && "Solicitudes y confirmación de materiales."}
            </p>
          </div>
          {!isEdit && (
            <>
              <Separator />
              <div className="space-y-1.5">
                <Label>Contraseña temporal</Label>
                <Input type="password" defaultValue="Cafequipe2026!" className="bg-background" />
                <p className="text-xs text-muted-foreground">El usuario deberá cambiarla en su primer inicio de sesión.</p>
              </div>
            </>
          )}
          {isEdit && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
              <div>
                <p className="text-sm font-medium">Estado de la cuenta</p>
                <p className="text-xs text-muted-foreground">{form.active ? "Cuenta activa" : "Cuenta desactivada"}</p>
              </div>
              <Switch checked={!!form.active} onCheckedChange={v => set("active", v)} />
            </div>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button className="bg-gradient-caramel text-cream" onClick={handleSave}>
            {isEdit ? "Guardar cambios" : "Crear usuario"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ResetPasswordModal({ open, onClose, userName }: { open: boolean; onClose: () => void; userName: string }) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Restablecer contraseña</DialogTitle>
        </DialogHeader>
        <div className="py-2 space-y-3">
          <p className="text-sm text-muted-foreground">Se enviará un enlace de restablecimiento al correo de <span className="font-medium text-foreground">{userName}</span>.</p>
          <div className="p-3 rounded-xl bg-muted/50 text-sm">
            <p className="text-xs text-muted-foreground mb-1">Nueva contraseña temporal</p>
            <p className="font-mono font-semibold">Cafequipe2026!</p>
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button className="bg-gradient-caramel text-cream" onClick={() => { toast.success("Contraseña restablecida", { description: `Correo enviado a ${userName}` }); onClose(); }}>
            Confirmar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function UsuariosPage() {
  const [users, setUsers] = useState<UserRecord[]>(INITIAL_USERS);
  const [showNew, setShowNew] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [resetUser, setResetUser] = useState<UserRecord | null>(null);
  const [q, setQ] = useState("");

  const filtered = users.filter(u => !q || u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()));

  const handleSave = (u: UserRecord) => {
    setUsers(prev => {
      const idx = prev.findIndex(x => x.id === u.id);
      if (idx >= 0) { const next = [...prev]; next[idx] = u; return next; }
      return [...prev, u];
    });
  };

  const toggleActive = (id: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id !== id) return u;
      const next = { ...u, active: !u.active };
      toast.success(next.active ? "Usuario activado" : "Usuario desactivado", { description: u.name });
      return next;
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Administración</p>
          <h1 className="font-serif text-4xl text-foreground mt-1">Usuarios y permisos</h1>
          <p className="text-muted-foreground mt-1">Solo el Gerente puede crear y modificar usuarios.</p>
        </div>
        <Button className="bg-gradient-caramel text-cream" onClick={() => setShowNew(true)}>
          <Plus className="h-4 w-4 mr-2" /> Crear usuario
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total usuarios", value: users.length, cls: "text-foreground" },
          { label: "Activos",        value: users.filter(u => u.active).length, cls: "text-success" },
          { label: "Inactivos",      value: users.filter(u => !u.active).length, cls: "text-muted-foreground" },
          { label: "Roles distintos", value: new Set(users.map(u => u.role)).size, cls: "text-caramel" },
        ].map(s => (
          <div key={s.label} className="rounded-2xl bg-card border border-border p-4 shadow-soft text-center">
            <p className={`font-serif text-3xl font-semibold ${s.cls}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar por nombre o correo..." className="pl-10 bg-card" />
      </div>

      <div className="rounded-2xl bg-card border border-border shadow-soft overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="px-5 py-3 font-medium">Usuario</th>
              <th className="px-2 py-3 font-medium">Correo</th>
              <th className="px-2 py-3 font-medium">Rol</th>
              <th className="px-2 py-3 font-medium">Creado</th>
              <th className="px-2 py-3 font-medium text-center">Activo</th>
              <th className="px-5 py-3 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id} className="border-t border-border/60 hover:bg-muted/40 transition">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className={`h-9 w-9 rounded-full grid place-items-center font-medium text-sm shrink-0 ${u.active ? "bg-gradient-caramel text-cream" : "bg-muted text-muted-foreground"}`}>
                      {u.name.split(" ").map(n => n[0]).slice(0, 2).join("")}
                    </div>
                    <span className={`font-medium ${!u.active ? "opacity-50" : ""}`}>{u.name}</span>
                  </div>
                </td>
                <td className="px-2 py-3 text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" />{u.email}
                  </span>
                </td>
                <td className="px-2 py-3">
                  <Badge variant="outline" className={ROLE_COLORS[u.role]}>{ROLE_LABELS[u.role]}</Badge>
                </td>
                <td className="px-2 py-3 text-muted-foreground">{u.created}</td>
                <td className="px-2 py-3 text-center">
                  <Switch checked={u.active} onCheckedChange={() => toggleActive(u.id)} />
                </td>
                <td className="px-5 py-3 text-right space-x-1">
                  <Button variant="outline" size="sm" onClick={() => setEditingUser(u)} className="gap-1.5">
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setResetUser(u)} className="gap-1.5">
                    <KeyRound className="h-3.5 w-3.5" /> Contraseña
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-5 py-3 border-t border-border/60 text-sm text-muted-foreground">
          {filtered.length} usuario{filtered.length !== 1 ? "s" : ""} mostrado{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      <UserModal
        open={showNew || !!editingUser}
        onClose={() => { setShowNew(false); setEditingUser(null); }}
        editing={editingUser}
        onSave={handleSave}
      />
      {resetUser && (
        <ResetPasswordModal open={!!resetUser} onClose={() => setResetUser(null)} userName={resetUser.name} />
      )}
    </div>
  );
}
