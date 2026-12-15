import { Building2, Mail, Send, ShieldCheck, UserCog, Users } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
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
import useTenantData from "../../hooks/useTenantData";
import { PageHeader } from "../../layouts/AppShell";
import { createInvitation } from "../../services/invitationService";
import type { Condominium, Membership } from "../../types";

export function NewCondominiumPage() {
  const navigate = useNavigate();
  const { condominiums, setCondominiums, memberships, setMemberships, invites, setInvites } =
    useTenantData();
  return (
    <>
      <PageHeader
        title="Cadastrar condomínio"
        description="Crie o cliente, o primeiro vínculo administrativo e seu convite."
      />
      <form
        className="grid gap-5 xl:grid-cols-[1fr_340px]"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const condominiumId = `cond-${crypto.randomUUID()}`;
          const condo: Condominium = {
            id: condominiumId,
            name: String(data.get("name")),
            cnpj: String(data.get("cnpj")),
            address: `${data.get("address")} • ${data.get("city")}`,
            phone: String(data.get("phone")),
            units: Number(data.get("units")),
            plan: String(data.get("plan")) as Condominium["plan"],
            status: "Pendente",
            createdAt: new Date().toISOString(),
          };
          const manager: Membership = {
            id: `mem-${crypto.randomUUID()}`,
            condominiumId,
            name: String(data.get("managerName")),
            email: String(data.get("managerEmail")),
            phone: String(data.get("managerPhone")),
            role: "Síndico",
            permissions: [],
            active: false,
            status: "Convite enviado",
            createdAt: new Date().toISOString(),
            history: [
              {
                id: crypto.randomUUID(),
                type: "Cadastro",
                description: "Primeiro síndico vinculado pelo administrador global.",
                createdAt: new Date().toISOString(),
              },
            ],
          };
          const invitation = createInvitation(manager);
          setCondominiums([...condominiums, condo]);
          setMemberships([...memberships, manager]);
          setInvites([...invites, invitation]);
          navigate(`/admin/condominios?criado=1&convite=${invitation.token}`);
        }}
      >
        <div className="space-y-5">
          <Section title="Dados do condomínio" icon={Building2}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome">
                <input name="name" required className={inputClass} />
              </Field>
              <Field label="CNPJ">
                <input name="cnpj" required className={inputClass} />
              </Field>
              <Field label="Telefone">
                <input name="phone" required className={inputClass} />
              </Field>
              <Field label="Unidades">
                <input name="units" type="number" min="1" required className={inputClass} />
              </Field>
              <Field label="Endereço">
                <input name="address" required className={inputClass} />
              </Field>
              <Field label="Cidade / UF">
                <input name="city" required className={inputClass} />
              </Field>
              <Field label="Plano">
                <select name="plan" className={inputClass}>
                  <option>Essencial</option>
                  <option>Profissional</option>
                  <option>Enterprise</option>
                </select>
              </Field>
            </div>
          </Section>
          <Section title="Primeiro síndico" icon={ShieldCheck}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome">
                <input name="managerName" required className={inputClass} />
              </Field>
              <Field label="E-mail">
                <input name="managerEmail" type="email" required className={inputClass} />
              </Field>
              <Field label="Telefone">
                <input name="managerPhone" required className={inputClass} />
              </Field>
            </div>
          </Section>
        </div>
        <Card className="h-fit p-6">
          <Send className="text-blue-600" />
          <h3 className="mt-4 font-bold">Fluxo conectado</h3>
          <p className="mt-2 text-sm text-slate-500">
            O condomínio, o vínculo e o convite individual são criados juntos. O síndico define a
            própria senha.
          </p>
          <Button type="submit" className="mt-5 w-full">
            Criar e convidar
          </Button>
        </Card>
      </form>
    </>
  );
}

export function UsersOverviewPage() {
  const { currentTenant } = useTenant();
  const { memberships, invites } = useTenantData();
  const members = memberships.filter(
    (item) => item.condominiumId === currentTenant?.id && !item.endedAt,
  );
  return (
    <>
      <PageHeader
        title="Usuários e acessos"
        description={`${currentTenant?.name || ""} • papéis e permissões pertencem ao vínculo.`}
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Summary
          icon={Users}
          label="Moradores"
          value={members.filter((item) => item.role === "Morador").length}
        />
        <Summary
          icon={UserCog}
          label="Funcionários"
          value={members.filter((item) => ["Porteiro", "Funcionário"].includes(item.role)).length}
        />
        <Summary
          icon={Mail}
          label="Convites pendentes"
          value={
            invites.filter(
              (item) => item.condominiumId === currentTenant?.id && item.status === "Pendente",
            ).length
          }
        />
      </div>
      <Card className="mt-5 p-6">
        <h3 className="font-bold">Vínculos ativos</h3>
        <div className="mt-4 space-y-3">
          {members.map((member) => (
            <div
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4"
              key={member.id}
            >
              <div>
                <p className="font-semibold">{member.name}</p>
                <p className="text-xs text-slate-400">{member.email}</p>
              </div>
              <div className="flex gap-2">
                <Badge tone="blue">{member.role}</Badge>
                <Badge tone={member.active ? "green" : "amber"}>
                  {member.status || "Pendente"}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

export function ResponsibleAdminsPage() {
  const { currentTenant } = useTenant();
  const { memberships, setMemberships, invites, setInvites } = useTenantData();
  const [open, setOpen] = useState(false);
  const managers = memberships.filter(
    (item) => item.condominiumId === currentTenant?.id && item.role === "Síndico" && !item.endedAt,
  );
  return (
    <>
      <PageHeader
        title="Responsáveis pela administração"
        description="Transferências preservam dados e histórico."
      />
      <Card className="p-6">
        {managers.map((manager) => (
          <div className="flex items-center justify-between" key={manager.id}>
            <div>
              <p className="font-bold">{manager.name}</p>
              <p className="text-sm text-slate-500">{manager.email}</p>
            </div>
            <Badge tone={manager.active ? "green" : "amber"}>
              {manager.active ? "Síndico atual" : "Aguardando ativação"}
            </Badge>
          </div>
        ))}
        <Button className="mt-5" onClick={() => setOpen(true)}>
          Iniciar transferência
        </Button>
      </Card>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title="Transferir responsabilidade"
          description="O novo responsável precisa aceitar o convite."
        >
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const member: Membership = {
                id: `mem-${crypto.randomUUID()}`,
                condominiumId: currentTenant?.id || "",
                name: String(data.get("name")),
                email: String(data.get("email")),
                phone: String(data.get("phone")),
                role: "Síndico",
                active: false,
                status: "Convite enviado",
                createdAt: new Date().toISOString(),
                history: [
                  {
                    id: crypto.randomUUID(),
                    type: "Cadastro",
                    description: "Transferência administrativa iniciada.",
                    createdAt: new Date().toISOString(),
                  },
                ],
              };
              setMemberships([...memberships, member]);
              setInvites([...invites, createInvitation(member)]);
              setOpen(false);
            }}
          >
            <Field label="Nome">
              <input name="name" required className={inputClass} />
            </Field>
            <Field label="E-mail">
              <input name="email" type="email" required className={inputClass} />
            </Field>
            <Field label="Telefone">
              <input name="phone" required className={inputClass} />
            </Field>
            <div className="flex justify-end gap-2">
              <DialogClose asChild>
                <Button variant="secondary">Cancelar</Button>
              </DialogClose>
              <Button type="submit">Enviar convite</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof Building2;
  children: React.ReactNode;
}) {
  return (
    <Card className="p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-lg bg-blue-50 text-blue-600">
          <Icon size={18} />
        </span>
        <h3 className="font-bold">{title}</h3>
      </div>
      {children}
    </Card>
  );
}
function Summary({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: number;
}) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue-600">
        <Icon />
      </span>
      <div>
        <p className="text-2xl font-extrabold">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </Card>
  );
}
