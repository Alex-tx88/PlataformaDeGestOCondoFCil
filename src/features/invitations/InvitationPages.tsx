import { Ban, Check, Copy, KeyRound, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Badge, Button, Card, Field, inputClass } from "../../components/ui";
import { useTenant } from "../../contexts/TenantContext";
import useTenantData from "../../hooks/useTenantData";
import { PageHeader } from "../../layouts/AppShell";
import {
  cancelInvitation,
  getInvitationStatus,
  resendInvitation,
} from "../../services/invitationService";
import type { Invite } from "../../types";

export function InvitationsPage() {
  const { currentTenant } = useTenant();
  const { invites, setInvites } = useTenantData();
  const [message, setMessage] = useState("");
  const tenantInvites = invites.filter((item) => item.condominiumId === currentTenant?.id);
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
        description={`${currentTenant?.name || ""} • validade, reenvios e situação.`}
      />
      {message && (
        <div className="mb-4 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">{message}</div>
      )}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400">
              <tr>
                {["Convidado", "Papel", "Enviado", "Validade", "Status", "Tentativas", "Ações"].map(
                  (title) => (
                    <th className="px-5 py-4" key={title}>
                      {title}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tenantInvites.map((invite) => {
                const status = getInvitationStatus(invite);
                return (
                  <tr key={invite.id}>
                    <td className="px-5 py-4">
                      <p className="font-semibold">{invite.recipientName}</p>
                      <p className="text-xs text-slate-400">{invite.email}</p>
                    </td>
                    <td className="px-5 py-4">{invite.role}</td>
                    <td className="px-5 py-4">{formatDate(invite.sentAt)}</td>
                    <td className="px-5 py-4">{formatDate(invite.expiresAt)}</td>
                    <td className="px-5 py-4">
                      <Badge tone={tone(status)}>{status}</Badge>
                    </td>
                    <td className="px-5 py-4">{(invite.resendHistory?.length || 0) + 1}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          title="Copiar link"
                          onClick={() => {
                            navigator.clipboard.writeText(
                              `${location.origin}/ativar-convite/${invite.token}`,
                            );
                            setMessage("Link copiado.");
                          }}
                        >
                          <Copy size={15} />
                        </Button>
                        {status !== "Aceito" && status !== "Cancelado" && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              title="Reenviar"
                              onClick={() => {
                                setInvites(
                                  invites.map((item) =>
                                    item.id === invite.id ? resendInvitation(item) : item,
                                  ),
                                );
                                setMessage(
                                  "Novo prazo gerado. Envio externo não realizado no protótipo.",
                                );
                              }}
                            >
                              <RefreshCw size={15} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              title="Cancelar"
                              onClick={() =>
                                window.confirm("Cancelar este convite?") &&
                                setInvites(
                                  invites.map((item) =>
                                    item.id === invite.id ? cancelInvitation(item) : item,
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
                );
              })}
            </tbody>
          </table>
          {!tenantInvites.length && (
            <div className="p-10 text-center text-sm text-slate-500">
              Nenhum convite neste condomínio.
            </div>
          )}
        </div>
      </Card>
    </>
  );
}

export function ActivationPage() {
  const { token = "" } = useParams();
  const navigate = useNavigate();
  const { condominiums, invites, setInvites, memberships, setMemberships } = useTenantData();
  const invite = invites.find((item) => item.token === token);
  const condominium = condominiums.find((item) => item.id === invite?.condominiumId);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  if (!invite)
    return (
      <ActivationFrame
        title="Convite não encontrado"
        description="Verifique o link ou solicite um novo convite ao responsável."
      />
    );
  const status = getInvitationStatus(invite);
  if (status === "Cancelado")
    return (
      <ActivationFrame
        title="Convite cancelado"
        description="Este convite foi cancelado pelo administrador e não pode ser utilizado."
      />
    );
  if (status === "Expirado")
    return (
      <ActivationFrame
        title="Convite expirado"
        description="O prazo de ativação terminou. Solicite o reenvio para receber um novo link."
      />
    );
  if (status === "Aceito" && !done)
    return (
      <ActivationFrame
        title="Convite já utilizado"
        description="Esta conta já foi ativada. O mesmo convite não pode ser reutilizado."
      />
    );
  if (done)
    return (
      <ActivationFrame
        title="Conta ativada"
        description={`Seu vínculo como ${invite.role.toLowerCase()} em ${condominium?.name || "condomínio"} foi ativado.`}
      >
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-700">
          <Check />
        </span>
        <Button className="mt-6 w-full" onClick={() => navigate("/")}>
          Ir para o acesso demonstrativo
        </Button>
      </ActivationFrame>
    );

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-4 dark:bg-slate-950">
      <Card className="w-full max-w-md p-8">
        <span className="grid size-12 place-items-center rounded-xl bg-blue-600 text-white">
          <KeyRound />
        </span>
        <h1 className="mt-5 text-2xl font-bold">Ative seu vínculo</h1>
        <p className="mt-2 text-sm text-slate-500">
          Convite para <strong>{invite.role}</strong> em{" "}
          <strong>{condominium?.name || "condomínio não encontrado"}</strong>.
        </p>
        <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm">
          <p>
            <strong>Validade:</strong> {formatDate(invite.expiresAt)}
          </p>
          <p className="mt-1">
            <strong>E-mail:</strong> {invite.email}
          </p>
        </div>
        <form
          className="mt-5 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const password = String(data.get("password"));
            if (password !== data.get("confirm")) {
              setError("As senhas não coincidem.");
              return;
            }
            setInvites(
              invites.map((item) => (item.id === invite.id ? { ...item, status: "Aceito" } : item)),
            );
            setMemberships(
              memberships.map((member) =>
                member.id === invite.membershipId
                  ? {
                      ...member,
                      active: true,
                      status: "Ativo",
                      history: [
                        ...(member.history || []),
                        {
                          id: crypto.randomUUID(),
                          type: "Convite aceito",
                          description: `Convite aceito em ${condominium?.name || "condomínio"}.`,
                          createdAt: new Date().toISOString(),
                        },
                      ],
                    }
                  : member,
              ),
            );
            setDone(true);
          }}
        >
          <Field label="Nome">
            <input value={invite.recipientName} readOnly className={inputClass} />
          </Field>
          <Field label="Crie uma senha">
            <input name="password" type="password" minLength={8} required className={inputClass} />
          </Field>
          <Field label="Confirme a senha">
            <input name="confirm" type="password" minLength={8} required className={inputClass} />
          </Field>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <p className="text-xs text-slate-400">
            A senha é validada apenas durante esta demonstração e não é persistida. O armazenamento
            seguro será responsabilidade da API.
          </p>
          <Button type="submit">Confirmar ativação</Button>
        </form>
      </Card>
    </main>
  );
}

function ActivationFrame({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-4 dark:bg-slate-950">
      <Card className="w-full max-w-md p-8 text-center">
        {children}
        <h1 className="mt-4 text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
        <Button asChild variant="secondary" className="mt-6">
          <Link to="/">Voltar ao início</Link>
        </Button>
      </Card>
    </main>
  );
}
function formatDate(value: string) {
  return new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}
