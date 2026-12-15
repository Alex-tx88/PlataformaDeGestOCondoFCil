import { Bell, Building2, Save, UserRound } from "lucide-react";
import { useState } from "react";
import { Button, Card, Field, inputClass } from "../../components/ui";
import { useTenant } from "../../contexts/TenantContext";
import useTenantData from "../../hooks/useTenantData";
import { PageHeader } from "../../layouts/AppShell";

export default function ProfilePage() {
  const { currentMembership, availableTenants } = useTenant();
  const { memberships, setMemberships } = useTenantData();
  const [message, setMessage] = useState("");
  return (
    <>
      <PageHeader
        title="Meu perfil"
        description="Dados pessoais, vínculos e preferências de notificação."
      />
      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <Card className="p-6">
          <div className="mb-6 flex items-center gap-4">
            <span className="grid size-16 place-items-center rounded-full bg-blue-100 text-blue-700">
              <UserRound size={28} />
            </span>
            <div>
              <h3 className="font-bold">{currentMembership?.name}</h3>
              <p className="text-sm text-slate-500">{currentMembership?.email}</p>
            </div>
          </div>
          {message && (
            <p className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>
          )}
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!currentMembership) return;
              const data = new FormData(event.currentTarget);
              setMemberships(
                memberships.map((item) =>
                  item.id === currentMembership.id
                    ? { ...item, name: String(data.get("name")), phone: String(data.get("phone")) }
                    : item,
                ),
              );
              setMessage("Dados atualizados.");
            }}
          >
            <Field label="Nome">
              <input
                name="name"
                defaultValue={currentMembership?.name}
                required
                className={inputClass}
              />
            </Field>
            <Field label="E-mail">
              <input value={currentMembership?.email || ""} disabled className={inputClass} />
            </Field>
            <Field label="Telefone">
              <input
                name="phone"
                defaultValue={currentMembership?.phone}
                required
                className={inputClass}
              />
            </Field>
            <Field label="Papel no condomínio">
              <input value={currentMembership?.role || ""} disabled className={inputClass} />
            </Field>
            <Button className="w-fit" type="submit">
              <Save size={16} />
              Salvar dados
            </Button>
          </form>
        </Card>
        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="flex items-center gap-2 font-bold">
              <Building2 size={18} />
              Condomínios associados
            </h3>
            <div className="mt-4 space-y-2">
              {availableTenants.map((tenant) => (
                <div className="rounded-xl bg-slate-50 p-3" key={tenant.id}>
                  <p className="text-sm font-semibold">{tenant.name}</p>
                  <p className="text-xs text-slate-400">{tenant.address}</p>
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-5">
            <h3 className="flex items-center gap-2 font-bold">
              <Bell size={18} />
              Preferências
            </h3>
            {["Encomendas", "Reservas", "Comunicados", "Solicitações"].map((item) => (
              <label
                key={item}
                className="flex items-center justify-between border-b border-slate-100 py-3 text-sm"
              >
                <span>{item}</span>
                <input type="checkbox" defaultChecked className="accent-blue-600" />
              </label>
            ))}
            <p className="mt-3 text-xs text-slate-400">
              Alterações de senha acontecem somente pelo fluxo de autenticação.
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}
