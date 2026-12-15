import { Check, CreditCard, Download, Edit3, Plus, Power, Users } from "lucide-react";
import { useMemo, useState } from "react";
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
import useLocalStorage from "../../hooks/useLocalStorage";
import useTenantData from "../../hooks/useTenantData";
import { PageHeader } from "../../layouts/AppShell";

interface Plan {
  id: string;
  name: string;
  price: number;
  active: boolean;
  unitsLimit: number;
  features: string[];
}
const initialPlans: Plan[] = [
  {
    id: "essential",
    name: "Essencial",
    price: 399,
    active: true,
    unitsLimit: 100,
    features: ["Moradores", "Encomendas", "Comunicados"],
  },
  {
    id: "professional",
    name: "Profissional",
    price: 799,
    active: true,
    unitsLimit: 300,
    features: ["Todos do Essencial", "Reservas", "Relatórios", "Permissões"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 1499,
    active: true,
    unitsLimit: 1000,
    features: ["Todos os recursos", "Suporte prioritário", "Integrações"],
  },
];

export function PlansPage() {
  const [plans, setPlans] = useLocalStorage<Plan[]>("condofacil-plans", initialPlans);
  const [open, setOpen] = useState(false);
  return (
    <>
      <PageHeader
        title="Planos"
        description="Recursos e limites comerciais demonstrativos."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} />
            Novo plano
          </Button>
        }
      />
      <div className="grid gap-5 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.id} className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">{plan.name}</h3>
              <Badge tone={plan.active ? "green" : "slate"}>
                {plan.active ? "Ativo" : "Inativo"}
              </Badge>
            </div>
            <p className="mt-5 text-3xl font-extrabold">
              R$ {plan.price.toLocaleString("pt-BR")}
              <span className="text-sm font-normal text-slate-400">/mês</span>
            </p>
            <p className="mt-2 text-sm text-slate-500">Até {plan.unitsLimit} unidades</p>
            <div className="mt-5 space-y-2">
              {plan.features.map((feature) => (
                <p className="flex items-center gap-2 text-sm" key={feature}>
                  <Check size={15} className="text-emerald-600" />
                  {feature}
                </p>
              ))}
            </div>
            <Button
              className="mt-6 w-full"
              variant="secondary"
              onClick={() =>
                setPlans(
                  plans.map((item) =>
                    item.id === plan.id ? { ...item, active: !item.active } : item,
                  ),
                )
              }
            >
              <Power size={15} />
              {plan.active ? "Desativar" : "Ativar"}
            </Button>
          </Card>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="Criar plano" description="Configuração comercial demonstrativa.">
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              setPlans([
                ...plans,
                {
                  id: crypto.randomUUID(),
                  name: String(data.get("name")),
                  price: Number(data.get("price")),
                  unitsLimit: Number(data.get("limit")),
                  active: true,
                  features: String(data.get("features"))
                    .split(",")
                    .map((item) => item.trim()),
                },
              ]);
              setOpen(false);
            }}
          >
            <Field label="Nome">
              <input name="name" required className={inputClass} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Preço mensal">
                <input name="price" required type="number" className={inputClass} />
              </Field>
              <Field label="Limite de unidades">
                <input name="limit" required type="number" className={inputClass} />
              </Field>
            </div>
            <Field label="Recursos separados por vírgula">
              <textarea name="features" required className={`${inputClass} h-24 py-3`} />
            </Field>
            <div className="flex justify-end gap-2">
              <DialogClose asChild>
                <Button variant="secondary">Cancelar</Button>
              </DialogClose>
              <Button type="submit">Criar plano</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function SubscriptionsPage() {
  const { condominiums, setCondominiums } = useTenantData();
  return (
    <>
      <PageHeader title="Assinaturas" description="Situação contratual por condomínio." />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400">
              <tr>
                {["Condomínio", "Plano", "Situação", "Início", "Próxima renovação", "Ações"].map(
                  (title) => (
                    <th className="px-5 py-4" key={title}>
                      {title}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {condominiums.map((condo) => {
                const renewal = new Date();
                renewal.setMonth(renewal.getMonth() + 1);
                return (
                  <tr key={condo.id}>
                    <td className="px-5 py-4 font-semibold">{condo.name}</td>
                    <td className="px-5 py-4">{condo.plan}</td>
                    <td className="px-5 py-4">
                      <Badge
                        tone={
                          condo.status === "Ativo"
                            ? "green"
                            : condo.status === "Pendente"
                              ? "amber"
                              : "red"
                        }
                      >
                        {condo.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">{condo.createdAt}</td>
                    <td className="px-5 py-4">{renewal.toLocaleDateString("pt-BR")}</td>
                    <td className="px-5 py-4">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setCondominiums(
                            condominiums.map((item) =>
                              item.id === condo.id
                                ? {
                                    ...item,
                                    status: item.status === "Suspenso" ? "Ativo" : "Suspenso",
                                  }
                                : item,
                            ),
                          )
                        }
                      >
                        {condo.status === "Suspenso" ? "Simular renovação" : "Simular cancelamento"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

export function GlobalUsersPage() {
  const { memberships, condominiums } = useTenantData();
  const grouped = useMemo(
    () =>
      Array.from(new Set(memberships.map((item) => item.email))).map((email) => ({
        email,
        memberships: memberships.filter((item) => item.email === email),
      })),
    [memberships],
  );
  return (
    <>
      <PageHeader
        title="Usuários globais"
        description="Consulta de pessoas e seus vínculos; papéis continuam isolados por condomínio."
      />
      <div className="grid gap-4">
        {grouped.map((user) => (
          <Card key={user.email} className="p-5">
            <div className="flex items-start gap-4">
              <span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
                <Users size={18} />
              </span>
              <div>
                <p className="font-bold">{user.memberships[0].name}</p>
                <p className="text-sm text-slate-500">{user.email}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {user.memberships.map((membership) => (
                    <Badge key={membership.id} tone="blue">
                      {membership.role} •{" "}
                      {condominiums.find((item) => item.id === membership.condominiumId)?.name}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
