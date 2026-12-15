import {
  Ban,
  Copy,
  Eye,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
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

const relations: Membership["relation"][] = [
  "Proprietário",
  "Cônjuge",
  "Dependente",
  "Inquilino",
  "Outro",
];

function createResidentInvite(member: Membership): Invite {
  const expires = new Date();
  expires.setDate(expires.getDate() + 7);
  return {
    id: `inv-${crypto.randomUUID()}`,
    condominiumId: member.condominiumId,
    membershipId: member.id,
    recipientName: member.name,
    email: member.email,
    role: "Morador",
    status: "Pendente",
    sentAt: new Date().toISOString(),
    expiresAt: expires.toISOString(),
    token: crypto.randomUUID(),
  };
}

export default function ResidentsPage() {
  const { currentTenant } = useTenant();
  const { memberships, setMemberships, invites, setInvites, blocks, units } = useTenantData();
  const [query, setQuery] = useState("");
  const [blockFilter, setBlockFilter] = useState("Todos");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [selected, setSelected] = useState<Membership | null>(null);
  const [message, setMessage] = useState("");
  const tenantId = currentTenant?.id || "";
  const tenantBlocks = blocks.filter((item) => item.condominiumId === tenantId && item.active);
  const tenantUnits = units.filter((item) => item.condominiumId === tenantId && item.active);
  const residents = memberships.filter(
    (item) => item.condominiumId === tenantId && item.role === "Morador" && !item.endedAt,
  );
  const filtered = useMemo(
    () =>
      residents
        .filter((item) =>
          `${item.name} ${item.email} ${item.unit}`.toLowerCase().includes(query.toLowerCase()),
        )
        .filter((item) => blockFilter === "Todos" || item.block === blockFilter)
        .filter(
          (item) =>
            statusFilter === "Todos" ||
            (item.status || (item.active ? "Ativo" : "Convite enviado")) === statusFilter,
        )
        .sort((a, b) => a.name.localeCompare(b.name)),
    [blockFilter, query, residents, statusFilter],
  );
  const pageSize = 5;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  const saveResident = (data: FormData) => {
    const email = String(data.get("email")).trim().toLowerCase();
    if (
      memberships.some(
        (item) => item.condominiumId === tenantId && item.email.toLowerCase() === email,
      )
    ) {
      setMessage("Já existe uma pessoa com este e-mail neste condomínio.");
      return;
    }
    const unitId = String(data.get("unitId"));
    const unit = tenantUnits.find((item) => item.id === unitId);
    const block = tenantBlocks.find((item) => item.id === unit?.blockId);
    if (!unit || !block) {
      setMessage("Selecione uma unidade válida.");
      return;
    }
    const member: Membership = {
      id: `mem-${crypto.randomUUID()}`,
      condominiumId: tenantId,
      name: String(data.get("name")),
      email,
      phone: String(data.get("phone")),
      role: "Morador",
      block: block.name,
      unit: unit.identifier,
      relation: String(data.get("relation")) as Membership["relation"],
      active: false,
      status: "Convite enviado",
      createdAt: new Date().toISOString(),
    };
    setMemberships([...memberships, member]);
    setInvites([...invites, createResidentInvite(member)]);
    setFormOpen(false);
    setMessage("Morador cadastrado e convite individual criado.");
  };

  const residentInvite = (memberId: string) =>
    invites.find((item) => item.membershipId === memberId && item.status !== "Cancelado");
  const updateStatus = (member: Membership, status: Membership["status"]) =>
    setMemberships(
      memberships.map((item) =>
        item.id === member.id ? { ...item, status, active: status === "Ativo" } : item,
      ),
    );

  return (
    <>
      <PageHeader
        title="Moradores"
        description={`${currentTenant?.name || ""} • contas individuais e vínculos por unidade.`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setImportOpen(true)}>
              <FileSpreadsheet size={17} /> Importar planilha
            </Button>
            <Button onClick={() => setFormOpen(true)}>
              <Plus size={17} /> Cadastrar morador
            </Button>
          </div>
        }
      />
      {message && (
        <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
          {message}
        </div>
      )}
      <Card>
        <div className="grid gap-3 border-b border-slate-100 p-4 md:grid-cols-[1fr_180px_190px]">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-slate-400" size={18} />
            <input
              className={`${inputClass} pl-10`}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Buscar nome, e-mail ou unidade..."
            />
          </div>
          <select
            className={inputClass}
            value={blockFilter}
            onChange={(event) => setBlockFilter(event.target.value)}
          >
            <option>Todos</option>
            {tenantBlocks.map((block) => (
              <option key={block.id}>{block.name}</option>
            ))}
          </select>
          <select
            className={inputClass}
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option>Todos</option>
            {["Ativo", "Convite enviado", "Suspenso", "Inativo"].map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400">
              <tr>
                {[
                  "Morador",
                  "Contato",
                  "Bloco / unidade",
                  "Vínculo",
                  "Conta",
                  "Convite",
                  "Ações",
                ].map((title) => (
                  <th className="px-5 py-4" key={title}>
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((member) => {
                const invite = residentInvite(member.id);
                return (
                  <tr key={member.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold">{member.name}</p>
                      <p className="text-xs text-slate-400">{formatDate(member.createdAt)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p>{member.email}</p>
                      <p className="text-xs text-slate-400">{member.phone}</p>
                    </td>
                    <td className="px-5 py-4">
                      {member.block} • {member.unit}
                    </td>
                    <td className="px-5 py-4">{member.relation}</td>
                    <td className="px-5 py-4">
                      <AccountBadge
                        status={member.status || (member.active ? "Ativo" : "Convite enviado")}
                      />
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        tone={
                          invite?.status === "Aceito"
                            ? "green"
                            : invite?.status === "Cancelado"
                              ? "red"
                              : "amber"
                        }
                      >
                        {invite?.status || "Aguardando convite"}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          title="Visualizar"
                          onClick={() => setSelected(member)}
                        >
                          <Eye size={15} />
                        </Button>
                        {invite && invite.status !== "Aceito" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Copiar link"
                            onClick={() => {
                              navigator.clipboard.writeText(
                                `${location.origin}/ativar-convite/${invite.token}`,
                              );
                              setMessage("Link de ativação copiado.");
                            }}
                          >
                            <Copy size={15} />
                          </Button>
                        )}
                        {invite && invite.status === "Pendente" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Reenviar convite"
                            onClick={() => {
                              setInvites(
                                invites.map((item) =>
                                  item.id === invite.id
                                    ? { ...item, sentAt: new Date().toISOString() }
                                    : item,
                                ),
                              );
                              setMessage("Reenvio simulado. Nenhum e-mail real foi enviado.");
                            }}
                          >
                            <RefreshCw size={15} />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          title={member.status === "Suspenso" ? "Reativar" : "Suspender"}
                          onClick={() =>
                            updateStatus(
                              member,
                              member.status === "Suspenso" ? "Ativo" : "Suspenso",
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
          {!visible.length && (
            <div className="p-10 text-center text-sm text-slate-500">
              Nenhum morador encontrado com os filtros atuais.
            </div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 p-4 text-sm text-slate-500">
          <span>{filtered.length} moradores</span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              Anterior
            </Button>
            <span>
              {page} de {pageCount}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={page === pageCount}
              onClick={() => setPage(page + 1)}
            >
              Próxima
            </Button>
          </div>
        </div>
      </Card>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent
          title="Cadastrar morador"
          description="Será criado um convite individual para o morador definir a própria senha."
        >
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              saveResident(new FormData(event.currentTarget));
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
              <Field label="Unidade cadastrada">
                <select name="unitId" required className={inputClass}>
                  <option value="">Selecione...</option>
                  {tenantUnits.map((unit) => {
                    const block = tenantBlocks.find((item) => item.id === unit.blockId);
                    return (
                      <option key={unit.id} value={unit.id}>
                        Bloco {block?.name} — Unidade {unit.identifier}
                      </option>
                    );
                  })}
                </select>
              </Field>
              <Field label="Tipo de vínculo">
                <select name="relation" className={inputClass}>
                  {relations.map((relation) => (
                    <option key={relation}>{relation}</option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-sm text-blue-700">
              O síndico não define senhas. O morador criará sua senha pelo convite.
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
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent
          title="Detalhes do morador"
          description="Conta individual e vínculo com a unidade."
        >
          {selected && (
            <div className="grid gap-4">
              <Detail label="Nome" value={selected.name} />
              <Detail label="Contato" value={`${selected.email} • ${selected.phone}`} />
              <Detail label="Unidade" value={`Bloco ${selected.block} — ${selected.unit}`} />
              <Detail label="Vínculo" value={selected.relation || "—"} />
              <div className="flex justify-end">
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
                    setMessage("Vínculo encerrado sem apagar o histórico.");
                  }}
                >
                  Encerrar vínculo
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <ResidentImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        tenantId={tenantId}
        blocks={tenantBlocks}
        units={tenantUnits}
        existing={residents}
        onImport={(newMembers, newInvites) => {
          setMemberships([...memberships, ...newMembers]);
          setInvites([...invites, ...newInvites]);
          setImportOpen(false);
          setMessage(`${newMembers.length} moradores importados com sucesso.`);
        }}
      />
    </>
  );
}

interface ImportRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  block: string;
  unit: string;
  relation: string;
  errors: string[];
}

function ResidentImportDialog({
  open,
  onOpenChange,
  tenantId,
  blocks,
  units,
  existing,
  onImport,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tenantId: string;
  blocks: { id: string; name: string }[];
  units: { blockId: string; identifier: string }[];
  existing: Membership[];
  onImport: (members: Membership[], invites: Invite[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [generateInvites, setGenerateInvites] = useState(true);
  const validate = (row: Omit<ImportRow, "errors">, allEmails: string[]) => {
    const errors: string[] = [];
    if (!row.name) errors.push("Nome obrigatório");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) errors.push("E-mail inválido");
    if (
      existing.some((item) => item.email.toLowerCase() === row.email.toLowerCase()) ||
      allEmails.filter((email) => email === row.email.toLowerCase()).length > 1
    )
      errors.push("E-mail duplicado");
    const block = blocks.find((item) => item.name.toLowerCase() === row.block.toLowerCase());
    if (!block) errors.push("Bloco inexistente");
    if (!block || !units.some((unit) => unit.blockId === block.id && unit.identifier === row.unit))
      errors.push("Unidade inexistente");
    if (!relations.includes(row.relation as Membership["relation"]))
      errors.push("Vínculo inválido");
    return errors;
  };
  const readFile = async (file: File) => {
    setLoading(true);
    try {
      const XLSX = await import("xlsx");
      const workbook = XLSX.read(await file.arrayBuffer());
      const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        workbook.Sheets[workbook.SheetNames[0]],
        { defval: "" },
      );
      const mapped = raw.map((item, index) => ({
        id: `row-${index}`,
        name: String(item.Nome || item.nome || "").trim(),
        email: String(item.Email || item.email || "")
          .trim()
          .toLowerCase(),
        phone: String(item.Telefone || item.telefone || ""),
        block: String(item.Bloco || item.bloco || ""),
        unit: String(item.Unidade || item.unidade || ""),
        relation: String(item["Tipo de vínculo"] || item.Vinculo || item.vinculo || ""),
      }));
      const emails = mapped.map((item) => item.email);
      setRows(mapped.map((item) => ({ ...item, errors: validate(item, emails) })));
    } finally {
      setLoading(false);
    }
  };
  const validRows = rows.filter((row) => !row.errors.length);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Importar moradores"
        description="CSV ou Excel • revise e confirme antes de importar."
        className="max-w-4xl"
      >
        {!rows.length ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 p-10 text-center">
            <Upload className="mx-auto text-blue-600" />
            <p className="mt-3 font-semibold">
              {loading ? "Lendo e validando arquivo..." : "Selecione uma planilha"}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Colunas: Nome, Email, Telefone, Bloco, Unidade e Tipo de vínculo.
            </p>
            <input
              ref={inputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={(event) => event.target.files?.[0] && readFile(event.target.files[0])}
            />
            <Button className="mt-5" disabled={loading} onClick={() => inputRef.current?.click()}>
              <FileSpreadsheet size={16} />
              Selecionar arquivo
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-4 grid gap-3 sm:grid-cols-3">
              <ImportStat label="Linhas válidas" value={validRows.length} tone="green" />
              <ImportStat label="Com erros" value={rows.length - validRows.length} tone="red" />
              <ImportStat label="Total lido" value={rows.length} tone="blue" />
            </div>
            <div className="max-h-80 overflow-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead className="sticky top-0 bg-slate-50">
                  <tr>
                    {["Nome", "E-mail", "Bloco / unidade", "Vínculo", "Validação", ""].map(
                      (item) => (
                        <th className="p-3" key={item}>
                          {item}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className="p-3 font-semibold">{row.name || "—"}</td>
                      <td className="p-3">{row.email || "—"}</td>
                      <td className="p-3">
                        {row.block} / {row.unit}
                      </td>
                      <td className="p-3">{row.relation}</td>
                      <td className="p-3">
                        {row.errors.length ? (
                          <span className="text-red-600">{row.errors.join(", ")}</span>
                        ) : (
                          <span className="text-emerald-600">Válida</span>
                        )}
                      </td>
                      <td className="p-3">
                        <button onClick={() => setRows(rows.filter((item) => item.id !== row.id))}>
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={generateInvites}
                onChange={(event) => setGenerateInvites(event.target.checked)}
              />
              Gerar convites individuais para os registros válidos
            </label>
            <div className="mt-5 flex justify-between">
              <Button variant="secondary" onClick={() => setRows([])}>
                Trocar arquivo
              </Button>
              <Button
                disabled={!validRows.length}
                onClick={() => {
                  const members = validRows.map<Membership>((row) => ({
                    id: `mem-${crypto.randomUUID()}`,
                    condominiumId: tenantId,
                    name: row.name,
                    email: row.email,
                    phone: row.phone,
                    role: "Morador",
                    block: row.block,
                    unit: row.unit,
                    relation: row.relation as Membership["relation"],
                    active: false,
                    status: generateInvites ? "Convite enviado" : "Aguardando convite",
                    createdAt: new Date().toISOString(),
                  }));
                  onImport(members, generateInvites ? members.map(createResidentInvite) : []);
                }}
              >
                Confirmar importação ({validRows.length})
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function formatDate(value?: string) {
  return value ? new Date(value).toLocaleDateString("pt-BR") : "Data não informada";
}
function AccountBadge({ status }: { status: string }) {
  return (
    <Badge tone={status === "Ativo" ? "green" : status === "Suspenso" ? "red" : "amber"}>
      {status}
    </Badge>
  );
}
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}
function ImportStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "green" | "red" | "blue";
}) {
  const colors = {
    green: "bg-emerald-50 text-emerald-700",
    red: "bg-red-50 text-red-700",
    blue: "bg-blue-50 text-blue-700",
  };
  return (
    <div className={`rounded-xl p-3 ${colors[tone]}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs">{label}</p>
    </div>
  );
}
