import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { Card } from "./ui";

export default function StatCard({
  label,
  value,
  icon: Icon,
  tone = "blue",
  trend,
  trendDown,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "blue" | "green" | "amber" | "violet" | "rose";
  trend?: string;
  trendDown?: boolean;
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    violet: "bg-violet-50 text-violet-600",
    rose: "bg-rose-50 text-rose-600",
  };
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">{value}</p>
        </div>
        <span className={`grid size-11 place-items-center rounded-xl ${colors[tone]}`}>
          <Icon size={21} />
        </span>
      </div>
      {trend && (
        <p
          className={`mt-4 flex items-center gap-1 text-xs font-semibold ${trendDown ? "text-red-600" : "text-emerald-600"}`}
        >
          {trendDown ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
          {trend}
          <span className="font-normal text-slate-400"> no período</span>
        </p>
      )}
    </Card>
  );
}
