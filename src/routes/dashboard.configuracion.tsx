import { createFileRoute } from "@tanstack/react-router";
import { Construction } from "lucide-react";

export const Route = createFileRoute("/dashboard/configuracion")({ component: Page });

function Page() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-caramel font-medium">Módulo</p>
        <h1 className="font-serif text-4xl text-foreground mt-1 capitalize">configuracion</h1>
        <p className="text-muted-foreground mt-1">Próximamente — módulo en preparación.</p>
      </div>
      <div className="rounded-2xl bg-card border border-border shadow-soft p-12 text-center">
        <div className="h-14 w-14 rounded-2xl bg-caramel/15 text-caramel grid place-items-center mx-auto mb-4"><Construction className="h-7 w-7" /></div>
        <p className="font-serif text-xl">En construcción</p>
        <p className="text-sm text-muted-foreground mt-1">Este módulo estará disponible en la siguiente iteración.</p>
      </div>
    </div>
  );
}
