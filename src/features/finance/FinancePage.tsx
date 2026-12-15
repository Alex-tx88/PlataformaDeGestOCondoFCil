import { ArrowDownRight, ArrowUpRight, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import {
  Badge,
  Button,
  Card,
  Dialog,
  DialogClose,
  DialogContent,
  Field,
  inputClass,
} from "../../components/ui";
import { useTenant } from "../../contexts/TenantContext";
import useLocalStorage from "../../hooks/useLocalStorage";
import { PageHeader } from "../../layouts/AppShell";

interface Transaction {
  id: string;
  condominiumId: string;
  type: "Receita" | "Despesa";
  category: string;
  description: string;
  amount: number;
  date: string;
}
const today = new Date();
const initialTransactions: Transaction[] = [
  {
    id: "fin-1",
    condominiumId: "cond-vista-azul",
    type: "Receita",
    category: "Contribuições",
    description: "Contribuições condominiais",
    amount: 48500,
    date: new Date(today.getFullYear(), today.getMonth(), 5).toISOString(),
  },
  {
    id: "fin-2",
    condominiumId: "cond-vista-azul",
    type: "Despesa",
    category: "Manutenção",
    description: "Manutenção dos elevadores",
    amount: 6800,
    date: new Date(today.getFullYear(), today.getMonth(), 10).toISOString(),
  },
  {
    id: "fin-3",
    condominiumId: "cond-jardins",
    type: "Receita",
    category: "Contribuições",
    description: "Contribuições condominiais",
    amount: 31200,
    date: new Date(today.getFullYear(), today.getMonth(), 5).toISOString(),
  },
];

export default function FinancePage() {
  const { currentTenant, activeRole } = useTenant();
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>(
    "condofacil-finance",
    initialTransactions,
  );
  const [period, setPeriod] = useState("30");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - Number(period));
  const filtered = useMemo(
    () =>
      transactions.filter(
        (item) =>
          (activeRole === "admin" || item.condominiumId === currentTenant?.id) &&
          new Date(item.date) >= cutoff &&
          `${item.description} ${item.category}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [activeRole, currentTenant?.id, cutoff.getTime(), period, query, transactions],
  );
  const revenue = filtered
    .filter((item) => item.type === "Receita")
    .reduce((sum, item) => sum + item.amount, 0);
  const expenses = filtered
    .filter((item) => item.type === "Despesa")
    .reduce((sum, item) => sum + item.amount, 0);
  const chart = Object.values(
    filtered.reduce<Record<string, { category: string; receitas: number; despesas: number }>>(
      (result, item) => {
        result[item.category] ||= { category: item.category, receitas: 0, despesas: 0 };
        result[item.category][item.type === "Receita" ? "receitas" : "despesas"] += item.amount;
        return result;
      },
      {},
    ),
  );
  return (
    <>
      <PageHeader
        title="Financeiro demonstrativo"
        description="Lançamentos locais; nenhuma cobrança ou movimentação externa é realizada."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} />
            Novo lançamento
          </Button>
        }
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Metric label="Receitas" value={revenue} icon={ArrowUpRight} tone="green" />
        <Metric label="Despesas" value={expenses} icon={ArrowDownRight} tone="red" />
        <Metric
          label="Saldo"
          value={revenue - expenses}
          icon={revenue - expenses >= 0 ? ArrowUpRight : ArrowDownRight}
          tone="blue"
        />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_1.3fr]">
        <Card className="p-5">
          <h3 className="font-bold">Por categoria</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="category" fontSize={11} />
                <Tooltip formatter={(value) => `R$ ${Number(value).toLocaleString("pt-BR")}`} />
                <Bar dataKey="receitas" fill="#16a34a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="despesas" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-[1fr_170px]">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                className={`${inputClass} pl-9`}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar lançamento..."
              />
            </div>
            <select
              className={inputClass}
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option value="30">30 dias</option>
              <option value="90">90 dias</option>
              <option value="365">12 meses</option>
            </select>
          </div>
          <div className="divide-y divide-slate-100">
            {filtered.map((item) => (
              <div className="flex items-center justify-between p-4" key={item.id}>
                <div>
                  <p className="text-sm font-semibold">{item.description}</p>
                  <p className="text-xs text-slate-400">
                    {item.category} • {new Date(item.date).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={
                      item.type === "Receita"
                        ? "font-bold text-emerald-600"
                        : "font-bold text-red-600"
                    }
                  >
                    {item.type === "Receita" ? "+" : "-"} R$ {item.amount.toLocaleString("pt-BR")}
                  </p>
                  <Badge tone={item.type === "Receita" ? "green" : "red"}>{item.type}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="Novo lançamento" description="Registro exclusivamente demonstrativo.">
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              setTransactions([
                ...transactions,
                {
                  id: crypto.randomUUID(),
                  condominiumId: currentTenant?.id || "global",
                  type: String(data.get("type")) as Transaction["type"],
                  category: String(data.get("category")),
                  description: String(data.get("description")),
                  amount: Number(data.get("amount")),
                  date: String(data.get("date")),
                },
              ]);
              setOpen(false);
            }}
          >
            <Field label="Tipo">
              <select name="type" className={inputClass}>
                <option>Receita</option>
                <option>Despesa</option>
              </select>
            </Field>
            <Field label="Categoria">
              <input name="category" required className={inputClass} />
            </Field>
            <Field label="Descrição">
              <input name="description" required className={inputClass} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Valor">
                <input
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  className={inputClass}
                />
              </Field>
              <Field label="Data">
                <input
                  name="date"
                  type="date"
                  required
                  defaultValue={new Date().toISOString().slice(0, 10)}
                  className={inputClass}
                />
              </Field>
            </div>
            <div className="flex justify-end gap-2">
              <DialogClose asChild>
                <Button variant="secondary">Cancelar</Button>
              </DialogClose>
              <Button type="submit">Salvar lançamento</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Metric({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: typeof ArrowUpRight;
  tone: "green" | "red" | "blue";
}) {
  const colors = {
    green: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
    blue: "bg-blue-50 text-blue-600",
  };
  return (
    <Card className="p-5">
      <span className={`grid size-10 place-items-center rounded-xl ${colors[tone]}`}>
        <Icon size={18} />
      </span>
      <p className="mt-4 text-2xl font-extrabold">R$ {value.toLocaleString("pt-BR")}</p>
      <p className="text-sm text-slate-500">{label}</p>
    </Card>
  );
}
