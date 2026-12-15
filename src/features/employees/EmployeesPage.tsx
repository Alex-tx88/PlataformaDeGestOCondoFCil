import { Ban, Eye, Plus, RefreshCw, Search, ShieldCheck } from "lucide-react";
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
import { useTenant } from "../../contexts/TenantContext";
import useTenantData from "../../hooks/useTenantData";
import { PageHeader } from "../../layouts/AppShell";
import type { Invite, Membership } from "../../types";

const permissionOptions = [
  "Registrar encomendas",
  "Consultar encomendas",
  "Atualizar retirada",
  "Consultar moradores autorizados",
  "Consultar solicitações",
  "Atualizar tarefas",
  "Registrar ocorrências",
  "Gerenciar reservas",
];

function employeeInvite(member: Membership): Invite {
  const expires = new Date();
  expires.setDate(expires.getDate() + 7);
  return {
    id: `inv-${crypto.randomUUID()}`,
    condominiumId: member.condominiumId,
    membershipId: member.id,
    recipientName: member.name,
    email: member.email,
    role: member.role,
    status: "Pendente",
    sentAt: new Date().toISOString(),
    expiresAt: expires.toISOString(),
    token: crypto.randomUUID(),
  };
}

export default function EmployeesPage() {
  const { currentTenant } = useTenant();
  const { memberships, setMemberships, invites, setInvites } = useTenantData();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Todos");
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Membership | null>(null);
  const [permissionsFor, setPermissionsFor] = useState<Membership | null>(null);
  const [message, setMessage] = useState("");
  const tenantId = currentTenant?.id || "";
  const employees = memberships.filter(
    (item) =>
      item.condominiumId === tenantId &&
      (item.role === "Porteiro" || item.role === "Funcionário") &&
      !item.endedAt,
  );
  const filtered = useMemo(
    () =>
      employees
        .filter((item) =>
          `${item.name} ${item.email} ${item.jobTitle}`.toLowerCase().includes(query.toLowerCase()),
        )
        .filter(
          (item) =>
            status === "Todos" ||
            (item.status || (item.active ? "Ativo" : "Convite enviado")) === status,
        ),
    [employees, query, status],
  );

  const save = (data: FormData) => {
    const member: Membership = {
      id: `mem-${crypto.randomUUID()}`,
      condominiumId: tenantId,
      name: String(data.get("name")),
      email: String(data.get("email")).toLowerCase(),
      phone: String(data.get("phone")),
      role: String(data.get("profile")) as Membership["role"],
      jobTitle: String(data.get("jobTitle")),
      permissions: data.getAll("permissions").map(String),
      active: false,
      status: "Convite enviado",
      createdAt: new Date().toISOString(),
    };
    setMemberships([...memberships, member]);
    setInvites([...invites, employeeInvite(member)]);
    setOpen(false);
    setMessage("Funcionário cadastrado. O convite para criação de senha foi gerado.");
  };
  return (
    <>
      <PageHeader
        title="Funcionários"
        description={`${currentTenant?.name || ""} • permissões individuais e menor privilégio.`}
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={17} />
            Adicionar funcionário
          </Button>
        }
      />
      {message && (
        <div className="mb-4 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">{message}</div>
      )}
      <Card>
        <div className="grid gap-3 border-b border-slate-100 p-4 md:grid-cols-[1fr_200px]">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-slate-400" size={18} />
            <input
              className={`${inputClass} pl-10`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar funcionário..."
            />
          </div>
          <select
            className={inputClass}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option>Todos</option>
            <option>Ativo</option>
            <option>Convite enviado</option>
            <option>Suspenso</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400">
              <tr>
                {[
                  "Funcionário",
                  "Contato",
                  "Cargo",
                  "Perfil",
                  "Permissões",
                  "Situação",
                  "Ações",
                ].map((title) => (
                  <th className="px-5 py-4" key={title}>
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((member) => {
                const invite = invites.find((item) => item.membershipId === member.id);
                return (
                  <tr key={member.id}>
                    <td className="px-5 py-4">
                      <p className="font-semibold">{member.name}</p>
                      <p className="text-xs text-slate-400">
                        {member.createdAt
                          ? new Date(member.createdAt).toLocaleDateString("pt-BR")
                          : "—"}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p>{member.email}</p>
                      <p className="text-xs text-slate-400">{member.phone}</p>
                    </td>
                    <td className="px-5 py-4">{member.jobTitle}</td>
                    <td className="px-5 py-4">{member.role}</td>
                    <td className="max-w-[220px] px-5 py-4">
                      <p className="truncate">{member.permissions?.join(", ") || "Nenhuma"}</p>
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        tone={
                          member.active ? "green" : member.status === "Suspenso" ? "red" : "amber"
                        }
                      >
                        {member.status || (member.active ? "Ativo" : "Convite enviado")}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          title="Detalhes"
                          onClick={() => setSelected(member)}
                        >
                          <Eye size={15} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          title="Permissões"
                          onClick={() => setPermissionsFor(member)}
                        >
                          <ShieldCheck size={15} />
                        </Button>
                        {invite?.status === "Pendente" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            title="Reenviar convite"
                            onClick={() => {
                              setInvites(
                                invites.map((item) =>
                                  item.id === invite.id
                                    ? { ...item, sentAt: new Date().toISOString() }
                                    : item,
                                ),
                              );
                              setMessage("Reenvio simulado; nenhuma mensagem externa foi enviada.");
                            }}
                          >
                            <RefreshCw size={15} />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          title="Suspender"
                          onClick={() =>
                            setMemberships(
                              memberships.map((item) =>
                                item.id === member.id
                                  ? {
                                      ...item,
                                      active: member.status === "Suspenso",
                                      status: member.status === "Suspenso" ? "Ativo" : "Suspenso",
                                    }
                                  : item,
                              ),
                            )
                          }
                        >
                          <Ban size={15} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!filtered.length && (
            <div className="p-10 text-center text-sm text-slate-500">
              Nenhum funcionário encontrado.
            </div>
          )}
        </div>
      </Card>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title="Adicionar funcionário"
          description="O funcionário criará a própria senha pelo convite."
        >
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              save(new FormData(event.currentTarget));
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
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Cargo">
                <select name="jobTitle" className={inputClass}>
                  {[
                    "Porteiro",
                    "Zelador",
                    "Auxiliar de limpeza",
                    "Administrador do condomínio",
                    "Outro",
                  ].map((job) => (
                    <option key={job}>{job}</option>
                  ))}
                </select>
              </Field>
              <Field label="Perfil de acesso">
                <select name="profile" className={inputClass}>
                  <option>Porteiro</option>
                  <option>Funcionário</option>
                </select>
              </Field>
            </div>
            <PermissionsChecklist />
            <div className="rounded-xl bg-blue-50 p-3 text-sm text-blue-700">
              Nenhuma senha será definida pelo síndico. O convite é individual.
            </div>
            <div className="flex justify-end gap-2">
              <DialogClose asChild>
                <Button variant="secondary">Cancelar</Button>
              </DialogClose>
              <Button type="submit">Cadastrar e gerar convite</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={!!permissionsFor} onOpenChange={(value) => !value && setPermissionsFor(null)}>
        <DialogContent
          title="Editar permissões"
          description={`Acesso individual de ${permissionsFor?.name || ""}.`}
        >
          {permissionsFor && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                setMemberships(
                  memberships.map((item) =>
                    item.id === permissionsFor.id
                      ? { ...item, permissions: data.getAll("permissions").map(String) }
                      : item,
                  ),
                );
                setPermissionsFor(null);
                setMessage("Permissões atualizadas.");
              }}
            >
              <PermissionsChecklist selected={permissionsFor.permissions} />
              <div className="mt-5 flex justify-end">
                <Button type="submit">Salvar permissões</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={!!selected} onOpenChange={(value) => !value && setSelected(null)}>
        <DialogContent
          title="Histórico do funcionário"
          description="Vínculo e alterações preservados."
        >
          {selected && (
            <div className="space-y-3 text-sm">
              <p>
                <strong>Cadastro:</strong>{" "}
                {selected.createdAt
                  ? new Date(selected.createdAt).toLocaleString("pt-BR")
                  : "Não informado"}
              </p>
              <p>
                <strong>Cargo:</strong> {selected.jobTitle}
              </p>
              <p>
                <strong>Permissões atuais:</strong> {selected.permissions?.join(", ") || "Nenhuma"}
              </p>
              <div className="rounded-xl bg-slate-50 p-4">
                Convite criado e vínculo associado ao condomínio selecionado.
              </div>
              <Button
                variant="danger"
                onClick={() => {
                  setMemberships(
                    memberships.map((item) =>
                      item.id === selected.id
                        ? {
                            ...item,
                            active: false,
                            status: "Inativo",
                            endedAt: new Date().toISOString(),
                          }
                        : item,
                    ),
                  );
                  setSelected(null);
                }}
              >
                Encerrar vínculo
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function PermissionsChecklist({ selected = [] }: { selected?: string[] }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold">Permissões individuais</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {permissionOptions.map((permission) => (
          <label
            key={permission}
            className="flex items-start gap-2 rounded-xl border border-slate-200 p-3 text-sm"
          >
            <input
              type="checkbox"
              name="permissions"
              value={permission}
              defaultChecked={selected.includes(permission)}
              className="mt-0.5 accent-blue-600"
            />
            <span>{permission}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
