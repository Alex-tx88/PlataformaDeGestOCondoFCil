import {
  Ban,
  Building2,
  Check,
  Download,
  FileSpreadsheet,
  KeyRound,
  Mail,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Upload,
  UserCog,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  Badge,
  Button,
  Card,
  Dialog,
  DialogClose,
  DialogContent,
  Field,
  inputClass,
} from "../components/ui";
import { currentCondominiumId } from "../data/tenantMock";
import useTenantData from "../hooks/useTenantData";
import { PageHeader } from "../layouts/AppShell";
import type { Condominium, Invite, Membership, TenantRole } from "../types";

const today = "18/06/2025";
const expiration = "25/06/2025";

function createInvite(member: Membership): Invite {
  return {
    id: `inv-${Date.now()}`,
    condominiumId: member.condominiumId,
    membershipId: member.id,
    recipientName: member.name,
    email: member.email,
    role: member.role,
    status: "Pendente",
    sentAt: today,
    expiresAt: expiration,
    token: `${member.id}-${Date.now()}`,
  };
}

function profileForRole(role: TenantRole) {
  if (role === "Síndico") return "sindico" as const;
  if (role === "Morador") return "morador" as const;
  return "porteiro" as const;
}

export function NewCondominiumPage() {
  const navigate = useNavigate();
  const { condominiums, setCondominiums, memberships, setMemberships, invites, setInvites } =
    useTenantData();
  return (
    <>
      <PageHeader
        title="Cadastrar condomínio"
        description="Crie o cliente, vincule o primeiro síndico e gere o convite de ativação."
      />
      <form
        className="grid gap-5 xl:grid-cols-[1fr_360px]"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const id = `cond-${Date.now()}`;
          const condo: Condominium = {
            id,
            name: String(data.get("name")),
            cnpj: String(data.get("cnpj")),
            address: `${data.get("address")} • ${data.get("city")}`,
            phone: String(data.get("phone")),
            units: Number(data.get("units")),
            plan: String(data.get("plan")) as Condominium["plan"],
            status: "Pendente",
            createdAt: today,
          };
          const manager: Membership = {
            id: `mem-${Date.now()}`,
            condominiumId: id,
            name: String(data.get("managerName")),
            email: String(data.get("managerEmail")),
            phone: String(data.get("managerPhone")),
            role: "Síndico",
            active: false,
            permissions: ["Gestão total"],
          };
          const invitation = createInvite(manager);
          setCondominiums([...condominiums, condo]);
          setMemberships([...memberships, manager]);
          setInvites([...invites, invitation]);
          navigate(`/admin/condominios?criado=1&convite=${invitation.token}`);
        }}
      >
        <div className="space-y-5">
          <FormSection title="Dados do condomínio" icon={Building2}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Nome do condomínio">
                <input name="name" required className={inputClass} />
              </Field>
              <Field label="CNPJ">
                <input
                  name="cnpj"
                  required
                  className={inputClass}
                  placeholder="00.000.000/0000-00"
                />
              </Field>
              <Field label="Telefone">
                <input name="phone" required className={inputClass} placeholder="(00) 0000-0000" />
              </Field>
              <Field label="Quantidade de unidades">
                <input name="units" type="number" min="1" required className={inputClass} />
              </Field>
              <Field label="Endereço completo">
                <input
                  name="address"
                  required
                  className={inputClass}
                  placeholder="Rua, número e complemento"
                />
              </Field>
              <Field label="Cidade e estado">
                <input name="city" required className={inputClass} placeholder="São Paulo - SP" />
              </Field>
              <Field label="Plano contratado">
                <select name="plan" className={inputClass}>
                  <option>Essencial</option>
                  <option>Profissional</option>
                  <option>Enterprise</option>
                </select>
              </Field>
            </div>
          </FormSection>
          <FormSection title="Primeiro síndico responsável" icon={ShieldCheck}>
            <p className="mb-4 text-sm text-slate-500">
              Este usuário receberá acesso administrativo somente a este condomínio.
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Nome completo">
                <input name="managerName" required className={inputClass} />
              </Field>
              <Field label="E-mail">
                <input name="managerEmail" type="email" required className={inputClass} />
              </Field>
              <Field label="Telefone">
                <input name="managerPhone" required className={inputClass} />
              </Field>
            </div>
          </FormSection>
        </div>
        <Card className="h-fit p-6">
          <span className="grid size-12 place-items-center rounded-xl bg-blue-50 text-blue-600">
            <Send />
          </span>
          <h3 className="mt-4 font-bold">O que acontece depois?</h3>
          <ol className="mt-4 space-y-4 text-sm text-slate-500">
            {[
              "O condomínio é criado com status pendente.",
              "O primeiro síndico é vinculado ao condomínio.",
              "Um convite de ativação é gerado.",
              "Após ativar, o síndico cadastra moradores e funcionários.",
            ].map((text, index) => (
              <li className="flex gap-3" key={text}>
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                  {index + 1}
                </span>
                {text}
              </li>
            ))}
          </ol>
          <Button className="mt-6 w-full" type="submit">
            Criar e enviar convite
          </Button>
          <Button
            className="mt-2 w-full"
            variant="ghost"
            type="button"
            onClick={() => navigate(-1)}
          >
            Cancelar
          </Button>
        </Card>
      </form>
    </>
  );
}

export function UsersOverviewPage() {
  const { memberships, invites } = useTenantData();
  const tenantMembers = memberships.filter((item) => item.condominiumId === currentCondominiumId);
  return (
    <>
      <PageHeader
        title="Usuários e acessos"
        description="Cada pessoa possui um vínculo e permissões específicas neste condomínio."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard
          icon={Users}
          value={tenantMembers.filter((m) => m.role === "Morador").length}
          label="Moradores vinculados"
          to="../moradores"
        />
        <SummaryCard
          icon={UserCog}
          value={
            tenantMembers.filter((m) => m.role === "Porteiro" || m.role === "Funcionário").length
          }
          label="Funcionários e porteiros"
          to="../funcionarios"
        />
        <SummaryCard
          icon={Mail}
          value={
            invites.filter(
              (i) => i.condominiumId === currentCondominiumId && i.status === "Pendente",
            ).length
          }
          label="Convites pendentes"
          to="../convites"
        />
      </div>
      <Card className="mt-5 p-6">
        <h3 className="font-bold">Hierarquia do Condomínio Vista Azul</h3>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <Hierarchy
            label="Síndico"
            text="Administra usuários, unidades, regras e serviços deste condomínio."
            tone="blue"
          />
          <Hierarchy
            label="Porteiro / Funcionário"
            text="Acessa apenas as funções permitidas pelo síndico."
            tone="amber"
          />
          <Hierarchy
            label="Morador"
            text="Acessa serviços vinculados à sua unidade."
            tone="green"
          />
        </div>
        <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
          Uma mesma pessoa pode ter vínculos diferentes em outros condomínios. As permissões e dados
          nunca são compartilhados entre condomínios.
        </p>
      </Card>
    </>
  );
}

export function ResidentsPage() {
  const { memberships, setMemberships, invites, setInvites, credentials, setCredentials } =
    useTenantData();
  const [open, setOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const residents = memberships.filter(
    (m) => m.condominiumId === currentCondominiumId && m.role === "Morador",
  );
  return (
    <>
      <PageHeader
        title="Moradores"
        description="Cadastre vínculos por unidade e envie convites de ativação."
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setImportOpen(true)}>
              <FileSpreadsheet size={17} />
              Importar planilha
            </Button>
            <Button onClick={() => setOpen(true)}>
              <Plus size={17} />
              Cadastrar morador
            </Button>
          </div>
        }
      />
      <MembersTable members={residents} />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title="Cadastrar morador"
          description="É permitido vincular vários moradores à mesma unidade."
        >
          <MemberForm
            type="resident"
            onSave={(member, password) => {
              setMemberships([...memberships, member]);
              if (password) {
                setCredentials([
                  ...credentials,
                  {
                    id: `cred-${Date.now()}`,
                    email: member.email,
                    password,
                    profile: profileForRole(member.role),
                    membershipId: member.id,
                    condominiumId: member.condominiumId,
                  },
                ]);
              } else {
                setInvites([...invites, createInvite(member)]);
              }
              setOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
      <Dialog open={importOpen} onOpenChange={setImportOpen}>
        <DialogContent
          title="Importar moradores"
          description="Funcionalidade demonstrativa para cadastro em lote."
        >
          <div className="rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center">
            <Upload className="mx-auto text-blue-600" />
            <p className="mt-3 font-semibold">Arraste uma planilha .CSV ou .XLSX</p>
            <p className="mt-1 text-sm text-slate-400">
              Nome, e-mail, telefone, bloco, unidade e vínculo.
            </p>
            <Button variant="secondary" className="mt-5">
              <Upload size={16} />
              Selecionar arquivo
            </Button>
          </div>
          <Button variant="ghost" className="mt-3 w-full">
            <Download size={16} />
            Baixar planilha modelo
          </Button>
          <div className="mt-4 flex justify-end">
            <DialogClose asChild>
              <Button>Concluir demonstração</Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function EmployeesPage() {
  const { memberships, setMemberships, invites, setInvites, credentials, setCredentials } =
    useTenantData();
  const [open, setOpen] = useState(false);
  const employees = memberships.filter(
    (m) =>
      m.condominiumId === currentCondominiumId &&
      (m.role === "Porteiro" || m.role === "Funcionário"),
  );
  return (
    <>
      <PageHeader
        title="Funcionários"
        description="Cadastre colaboradores e determine exatamente o que podem acessar."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={17} />
            Adicionar funcionário
          </Button>
        }
      />
      <MembersTable members={employees} />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title="Adicionar funcionário"
          description="O colaborador receberá um convite para definir sua senha."
        >
          <MemberForm
            type="employee"
            onSave={(member, password) => {
              setMemberships([...memberships, member]);
              if (password) {
                setCredentials([
                  ...credentials,
                  {
                    id: `cred-${Date.now()}`,
                    email: member.email,
                    password,
                    profile: profileForRole(member.role),
                    membershipId: member.id,
                    condominiumId: member.condominiumId,
                  },
                ]);
              } else {
                setInvites([...invites, createInvite(member)]);
              }
              setOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

function MemberForm({
  type,
  onSave,
}: {
  type: "resident" | "employee";
  onSave: (member: Membership, password?: string) => void;
}) {
  const [accessMethod, setAccessMethod] = useState<"invite" | "password">("invite");
  const [passwordError, setPasswordError] = useState("");
  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const role = type === "resident" ? "Morador" : (String(data.get("role")) as TenantRole);
        const password = accessMethod === "password" ? String(data.get("password")) : undefined;
        if (password && password !== String(data.get("confirmPassword"))) {
          setPasswordError("As senhas não coincidem.");
          return;
        }
        onSave(
          {
            id: `mem-${Date.now()}`,
            condominiumId: currentCondominiumId,
            name: String(data.get("name")),
            email: String(data.get("email")),
            phone: String(data.get("phone")),
            role,
            jobTitle: String(data.get("jobTitle") || ""),
            block: String(data.get("block") || ""),
            unit: String(data.get("unit") || ""),
            relation: (data.get("relation") || undefined) as Membership["relation"],
            permissions: data.getAll("permissions").map(String),
            active: accessMethod === "password",
          },
          password,
        );
      }}
    >
      <Field label="Nome completo">
        <input name="name" required className={inputClass} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="E-mail">
          <input name="email" type="email" required className={inputClass} />
        </Field>
        <Field label="Telefone">
          <input name="phone" required className={inputClass} />
        </Field>
      </div>
      {type === "resident" ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Bloco">
            <input name="block" required className={inputClass} />
          </Field>
          <Field label="Unidade">
            <input name="unit" required className={inputClass} />
          </Field>
          <Field label="Vínculo">
            <select name="relation" className={inputClass}>
              <option>Proprietário</option>
              <option>Inquilino</option>
              <option>Dependente</option>
            </select>
          </Field>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Cargo">
              <input name="jobTitle" required className={inputClass} />
            </Field>
            <Field label="Perfil de acesso">
              <select name="role" className={inputClass}>
                <option>Porteiro</option>
                <option>Funcionário</option>
              </select>
            </Field>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Permissões</p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {["Encomendas", "Portaria", "Reservas", "Solicitações"].map((p) => (
                <label key={p} className="flex gap-2 rounded-lg bg-slate-50 p-3">
                  <input type="checkbox" name="permissions" value={p} />
                  {p}
                </label>
              ))}
            </div>
          </div>
        </>
      )}
      <div>
        <p className="mb-2 text-sm font-medium">Como o usuário receberá acesso?</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setAccessMethod("invite");
              setPasswordError("");
            }}
            className={`rounded-xl border p-3 text-left text-sm ${accessMethod === "invite" ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/40" : "border-slate-200 dark:border-slate-700"}`}
          >
            <span className="block font-semibold">Enviar convite</span>
            <span className="mt-1 block text-xs opacity-75">O usuário cria a própria senha.</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAccessMethod("password");
              setPasswordError("");
            }}
            className={`rounded-xl border p-3 text-left text-sm ${accessMethod === "password" ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/40" : "border-slate-200 dark:border-slate-700"}`}
          >
            <span className="block font-semibold">Definir senha inicial</span>
            <span className="mt-1 block text-xs opacity-75">A conta fica ativa imediatamente.</span>
          </button>
        </div>
      </div>
      {accessMethod === "password" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Senha inicial">
            <input
              name="password"
              type="password"
              minLength={8}
              required
              className={inputClass}
              placeholder="Mínimo de 8 caracteres"
            />
          </Field>
          <Field label="Confirmar senha">
            <input
              name="confirmPassword"
              type="password"
              minLength={8}
              required
              className={inputClass}
            />
          </Field>
        </div>
      )}
      {passwordError && <p className="text-sm font-medium text-red-600">{passwordError}</p>}
      <div className="flex justify-end gap-2">
        <DialogClose asChild>
          <Button type="button" variant="secondary">
            Cancelar
          </Button>
        </DialogClose>
        <Button type="submit">
          <Send size={16} />
          {accessMethod === "invite" ? "Cadastrar e convidar" : "Cadastrar e ativar"}
        </Button>
      </div>
    </form>
  );
}

export function InvitesPage() {
  const { invites, setInvites } = useTenantData();
  const tenantInvites = invites.filter((i) => i.condominiumId === currentCondominiumId);
  const tone = (status: Invite["status"]) =>
    status === "Aceito"
      ? "green"
      : status === "Pendente"
        ? "amber"
        : status === "Cancelado"
          ? "red"
          : "slate";
  return (
    <>
      <PageHeader
        title="Convites de ativação"
        description="Acompanhe o acesso de moradores, síndicos e funcionários."
      />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400">
              <tr>
                {["Convidado", "Perfil", "Enviado", "Expira em", "Status", "Ações"].map((h) => (
                  <th className="px-5 py-4" key={h}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tenantInvites.map((invite) => (
                <tr key={invite.id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold">{invite.recipientName}</p>
                    <p className="text-xs text-slate-400">{invite.email}</p>
                  </td>
                  <td className="px-5 py-4">{invite.role}</td>
                  <td className="px-5 py-4">{invite.sentAt}</td>
                  <td className="px-5 py-4">{invite.expiresAt}</td>
                  <td className="px-5 py-4">
                    <Badge tone={tone(invite.status)}>{invite.status}</Badge>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-1">
                      {invite.status !== "Aceito" && invite.status !== "Cancelado" && (
                        <>
                          <Button
                            title="Reenviar"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setInvites(
                                invites.map((i) =>
                                  i.id === invite.id
                                    ? {
                                        ...i,
                                        status: "Pendente",
                                        sentAt: today,
                                        expiresAt: expiration,
                                      }
                                    : i,
                                ),
                              )
                            }
                          >
                            <RefreshCw size={15} />
                          </Button>
                          <Button
                            title="Cancelar"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setInvites(
                                invites.map((i) =>
                                  i.id === invite.id ? { ...i, status: "Cancelado" } : i,
                                ),
                              )
                            }
                          >
                            <Ban size={15} />
                          </Button>
                        </>
                      )}
                      <Button asChild variant="ghost" size="sm">
                        <Link to={`/ativar-convite/${invite.token}`} title="Abrir ativação">
                          <KeyRound size={15} />
                        </Link>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

export function ResponsibleAdminsPage() {
  const { memberships, setMemberships, invites, setInvites } = useTenantData();
  const [open, setOpen] = useState(false);
  const manager = memberships.find(
    (m) => m.condominiumId === currentCondominiumId && m.role === "Síndico" && m.active,
  );
  return (
    <>
      <PageHeader
        title="Responsáveis pela administração"
        description="Transfira a gestão sem perder dados ou histórico do condomínio."
      />
      <Card className="p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Síndico atual</p>
        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="grid size-12 place-items-center rounded-full bg-blue-100 font-bold text-blue-700">
              RA
            </span>
            <div>
              <p className="font-bold">{manager?.name}</p>
              <p className="text-sm text-slate-500">{manager?.email}</p>
            </div>
          </div>
          <Button onClick={() => setOpen(true)}>Iniciar transferência</Button>
        </div>
      </Card>
      <Card className="mt-5 border-blue-200 bg-blue-50/50 p-5">
        <p className="font-semibold text-blue-900">Os dados permanecem seguros</p>
        <p className="mt-1 text-sm text-blue-700">
          A transferência altera apenas o responsável. Moradores, reservas, encomendas, documentos e
          histórico continuam vinculados ao condomínio.
        </p>
      </Card>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title="Transferir responsabilidade"
          description="O novo síndico precisa aceitar o convite antes da conclusão."
        >
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const member: Membership = {
                id: `mem-${Date.now()}`,
                condominiumId: currentCondominiumId,
                name: String(data.get("name")),
                email: String(data.get("email")),
                phone: String(data.get("phone")),
                role: "Síndico",
                active: false,
                permissions: ["Gestão total"],
              };
              setMemberships([...memberships, member]);
              setInvites([...invites, createInvite(member)]);
              setOpen(false);
            }}
          >
            <Field label="Nome do novo síndico">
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
              <Button type="submit">Enviar convite de transferência</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function ActivationPage() {
  const { token = "" } = useParams();
  const navigate = useNavigate();
  const { invites, setInvites, memberships, setMemberships, credentials, setCredentials } =
    useTenantData();
  const invite = invites.find((i) => i.token === token);
  const [done, setDone] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  if (!invite)
    return (
      <ActivationFrame>
        <h1 className="text-2xl font-bold">Convite não encontrado</h1>
        <p className="mt-2 text-slate-500">
          Verifique o link recebido ou solicite um novo convite.
        </p>
      </ActivationFrame>
    );
  if (invite.status === "Cancelado" || invite.status === "Expirado")
    return (
      <ActivationFrame>
        <h1 className="text-2xl font-bold">Este convite não está mais disponível</h1>
        <p className="mt-2 text-slate-500">
          Status atual: {invite.status}. Peça ao administrador para reenviar.
        </p>
      </ActivationFrame>
    );
  if (done || invite.status === "Aceito")
    return (
      <ActivationFrame>
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-700">
          <Check />
        </span>
        <h1 className="mt-4 text-2xl font-bold">Conta ativada!</h1>
        <p className="mt-2 text-slate-500">
          Seu vínculo como {invite.role.toLowerCase()} está pronto.
        </p>
        <Button className="mt-6 w-full" onClick={() => navigate("/")}>
          Ir para o login
        </Button>
      </ActivationFrame>
    );
  return (
    <ActivationFrame>
      <span className="mx-auto grid size-12 place-items-center rounded-xl bg-blue-600 text-white">
        <KeyRound />
      </span>
      <h1 className="mt-4 text-2xl font-bold">Ative sua conta</h1>
      <p className="mt-2 text-sm text-slate-500">
        Você foi convidado como <strong>{invite.role}</strong> no Condomínio Vista Azul.
      </p>
      <form
        className="mt-6 grid gap-4 text-left"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const password = String(data.get("password"));
          if (password !== data.get("confirm")) {
            setPasswordError("As senhas não coincidem.");
            return;
          }
          setInvites(invites.map((i) => (i.id === invite.id ? { ...i, status: "Aceito" } : i)));
          setMemberships(
            memberships.map((m) => (m.id === invite.membershipId ? { ...m, active: true } : m)),
          );
          setCredentials([
            ...credentials.filter((item) => item.membershipId !== invite.membershipId),
            {
              id: `cred-${Date.now()}`,
              email: invite.email,
              password,
              profile: profileForRole(invite.role),
              membershipId: invite.membershipId,
              condominiumId: invite.condominiumId,
            },
          ]);
          setDone(true);
        }}
      >
        <Field label="Nome">
          <input className={inputClass} value={invite.recipientName} readOnly />
        </Field>
        <Field label="E-mail">
          <input className={inputClass} value={invite.email} readOnly />
        </Field>
        <Field label="Crie uma senha">
          <input name="password" type="password" minLength={8} required className={inputClass} />
        </Field>
        <Field label="Confirme a senha">
          <input name="confirm" type="password" minLength={8} required className={inputClass} />
        </Field>
        {passwordError && <p className="text-sm font-medium text-red-600">{passwordError}</p>}
        <Button type="submit">Confirmar e ativar conta</Button>
      </form>
    </ActivationFrame>
  );
}

function ActivationFrame({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-4">
      <Card className="w-full max-w-md p-8 text-center">{children}</Card>
    </main>
  );
}
function FormSection({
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
function SummaryCard({
  icon: Icon,
  value,
  label,
  to,
}: {
  icon: typeof Users;
  value: number;
  label: string;
  to: string;
}) {
  return (
    <Link to={to}>
      <Card className="flex items-center gap-4 p-5 transition hover:border-blue-300">
        <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue-600">
          <Icon />
        </span>
        <div>
          <p className="text-2xl font-extrabold">{value}</p>
          <p className="text-sm text-slate-500">{label}</p>
        </div>
      </Card>
    </Link>
  );
}
function Hierarchy({
  label,
  text,
  tone,
}: {
  label: string;
  text: string;
  tone: "blue" | "amber" | "green";
}) {
  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <Badge tone={tone}>{label}</Badge>
      <p className="mt-3 text-sm text-slate-500">{text}</p>
    </div>
  );
}
function MembersTable({ members }: { members: Membership[] }) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-400">
            <tr>
              {["Nome", "Contato", "Vínculo / Cargo", "Unidade", "Conta"].map((h) => (
                <th key={h} className="px-5 py-4">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {members.map((member) => (
              <tr key={member.id}>
                <td className="px-5 py-4 font-semibold">{member.name}</td>
                <td className="px-5 py-4">
                  <p>{member.email}</p>
                  <p className="text-xs text-slate-400">{member.phone}</p>
                </td>
                <td className="px-5 py-4">{member.relation || member.jobTitle || member.role}</td>
                <td className="px-5 py-4">
                  {member.unit ? `${member.unit} - ${member.block}` : "—"}
                </td>
                <td className="px-5 py-4">
                  <Badge tone={member.active ? "green" : "amber"}>
                    {member.active ? "Ativa" : "Convite enviado"}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
