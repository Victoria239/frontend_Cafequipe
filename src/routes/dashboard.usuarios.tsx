import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Mail } from "lucide-react";
import { ROLE_LABELS } from "@/lib/auth";

export const Route = createFileRoute("/dashboard/usuarios")({ component: UsuariosPage });

const USERS = [
  { name: "Carolina Mora", email: "gerente@cafequipe.co", role: "gerente" as const, active: true },
  { name: "Andrés Rojas", email: "bodega@cafequipe.co", role: "jefe_bodega" as const, active: true },
  { name: "Luisa Méndez", email: "produccion@cafequipe.co", role: "jefe_produccion" as const, active: true },
  { name: "Jorge Pérez", email: "operario@cafequipe.co", role: "operario" as const, active: true },
  { name: "María Silva", email: "maria@cafequipe.co", role: "operario" as const, active: false },
];

function UsuariosPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Administración</p>
          <h1 className="font-serif text-4xl text-foreground mt-1">Usuarios y permisos</h1>
          <p className="text-muted-foreground mt-1">Solo el Gerente puede crear y modificar usuarios.</p>
        </div>
        <Button className="bg-gradient-caramel text-cream"><Plus className="h-4 w-4 mr-2" /> Crear usuario</Button>
      </div>
      <div className="rounded-2xl bg-card border border-border shadow-soft overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="px-5 py-3 font-medium">Usuario</th>
              <th className="px-2 py-3 font-medium">Correo</th>
              <th className="px-2 py-3 font-medium">Rol</th>
              <th className="px-2 py-3 font-medium">Estado</th>
              <th className="px-5 py-3 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {USERS.map((u) => (
              <tr key={u.email} className="border-t border-border/60 hover:bg-muted/40">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-gradient-caramel text-cream grid place-items-center font-medium text-sm">
                      {u.name.split(" ").map(n => n[0]).slice(0, 2).join("")}
                    </div>
                    <span className="font-medium">{u.name}</span>
                  </div>
                </td>
                <td className="px-2 py-3 text-muted-foreground"><span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />{u.email}</span></td>
                <td className="px-2 py-3"><Badge variant="outline" className="bg-muted">{ROLE_LABELS[u.role]}</Badge></td>
                <td className="px-2 py-3">
                  <Badge variant="outline" className={u.active ? "bg-success/10 text-success border-success/30" : "bg-muted text-muted-foreground"}>
                    {u.active ? "Activo" : "Inactivo"}
                  </Badge>
                </td>
                <td className="px-5 py-3 text-right space-x-2">
                  <Button variant="outline" size="sm">Editar</Button>
                  <Button variant="ghost" size="sm">Restablecer</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
