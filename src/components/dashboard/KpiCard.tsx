import { cn } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export function KpiCard({
  label, value, delta, deltaPositive = true, icon, accent = "caramel",
}: {
  label: string; value: string; delta?: string; deltaPositive?: boolean;
  icon: React.ReactNode; accent?: "caramel" | "coffee" | "success" | "warning";
}) {
  const accentMap = {
    caramel: "from-caramel/20 to-caramel/0 text-caramel",
    coffee: "from-coffee-medium/20 to-coffee-medium/0 text-coffee-medium",
    success: "from-success/20 to-success/0 text-success",
    warning: "from-warning/30 to-warning/0 text-warning",
  };
  return (
    <div className="relative overflow-hidden rounded-2xl bg-card border border-border p-5 shadow-soft hover:shadow-elegant transition-shadow">
      <div className={cn("absolute -top-12 -right-12 h-32 w-32 rounded-full bg-gradient-to-br blur-2xl opacity-60", accentMap[accent])} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">{label}</p>
          <p className="mt-2 font-serif text-3xl text-foreground">{value}</p>
          {delta && (
            <div className={cn("mt-2 inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full",
              deltaPositive ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>
              {deltaPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {delta}
            </div>
          )}
        </div>
        <div className={cn("h-11 w-11 rounded-xl grid place-items-center", accentMap[accent].split(" ").pop())}>
          <div className="h-11 w-11 rounded-xl bg-current/10 grid place-items-center">{icon}</div>
        </div>
      </div>
    </div>
  );
}
