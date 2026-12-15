import { Building2, ChevronRight, Plus, Save, ShieldCheck, Upload } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { useState } from "react";
import { Badge, Button, Card, Dialog, DialogContent, Field, inputClass } from "../components/ui";
import useTenantData from "../hooks/useTenantData";
import { PageHeader } from "../layouts/AppShell";
import { useTenant } from "../contexts/TenantContext";
import useLocalStorage from "../hooks/useLocalStorage";

export function CondosPage() {
  const { condominiums, setCondominiums, memberships } = useTenantData();
  const [params] = useSearchParams();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = condominiums.find((item) => item.id === selectedId);
  return (
    <>
      <PageHeader
        title="Condomínios"
        description="Gerencie os clientes cadastrados na plataforma."
        action={
          <Button asChild>
            <Link to="novo">
              <Plus size={17} />
              Novo condomínio
            </Link>
          </Button>
        }
      />
      {params.get("criado") === "1" && (
        <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold">
              Condomínio criado e convite do primeiro síndico enviado.
            </p>
            <p className="mt-1 text-xs">
              Na demonstração, abra o convite para confirmar os dados e definir a senha.
            </p>
          </div>
          {params.get("convite") && (
            <Button asChild size="sm">
              <Link to={`/ativar-convite/${params.get("convite")}`}>Abrir convite de ativação</Link>
            </Button>
          )}
        </div>
      )}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400">
              <tr>
                {[
                  "Condomínio",
                  "CNPJ",
                  "Endereço",
                  "Unidades",
                  "Plano",
                  "Assinatura",
                  "Cadastro",
                  "Ações",
                ].map((h) => (
                  <th key={h} className="px-5 py-4">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {condominiums.map((condo) => (
                <tr key={condo.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 place-items-center rounded-lg bg-blue-50 text-blue-600">
                        <Building2 size={17} />
                      </span>
                      <span className="font-semibold text-slate-800">{condo.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-500">{condo.cnpj}</td>
                  <td className="px-5 py-4 text-slate-500">{condo.address}</td>
                  <td className="px-5 py-4 text-slate-500">{condo.units}</td>
                  <td className="px-5 py-4 text-slate-500">{condo.plan}</td>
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
                  <td className="px-5 py-4 text-slate-500">{condo.createdAt}</td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setSelectedId(condo.id)}>
                        Detalhes
                      </Button>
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
                        {condo.status === "Suspenso" ? "Ativar" : "Suspender"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Dialog open={!!selected} onOpenChange={(value) => !value && setSelectedId(null)}>
        <DialogContent
          title={selected?.name || "Condomínio"}
          description="Dados, plano e responsáveis vinculados."
        >
          {selected && (
            <div className="grid gap-3 text-sm">
              <p>
                <strong>CNPJ:</strong> {selected.cnpj}
              </p>
              <p>
                <strong>Endereço:</strong> {selected.address}
              </p>
              <p>
                <strong>Telefone:</strong> {selected.phone}
              </p>
              <p>
                <strong>Plano:</strong> {selected.plan}
              </p>
              <p>
                <strong>Responsáveis:</strong>{" "}
                {memberships
                  .filter((item) => item.condominiumId === selected.id && item.role === "Síndico")
                  .map((item) => item.name)
                  .join(", ") || "Aguardando vínculo"}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function SettingsPage() {
  const { currentTenant } = useTenant();
  const { condominiums, setCondominiums } = useTenantData();
  const [saved, setSaved] = useState(false);
  return (
    <>
      <PageHeader
        title="Configurações do condomínio"
        description={`Personalize regras e informações de ${currentTenant?.name || "seu condomínio"}.`}
        action={
          <Button type="submit" form="condo-settings">
            <Save size={17} />
            Salvar alterações
          </Button>
        }
      />
      {saved && (
        <div className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
          Configurações salvas neste condomínio.
        </div>
      )}
      <form
        id="condo-settings"
        onSubmit={(event) => {
          event.preventDefault();
          if (!currentTenant) return;
          const data = new FormData(event.currentTarget);
          setCondominiums(
            condominiums.map((item) =>
              item.id === currentTenant.id
                ? {
                    ...item,
                    name: String(data.get("name")),
                    phone: String(data.get("phone")),
                    address: String(data.get("address")),
                    units: Number(data.get("units")),
                  }
                : item,
            ),
          );
          setSaved(true);
        }}
      >
        <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <SettingsSection title="Informações gerais">
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Nome do condomínio">
                  <input name="name" className={inputClass} defaultValue={currentTenant?.name} />
                </Field>
                <Field label="Telefone">
                  <input name="phone" className={inputClass} defaultValue={currentTenant?.phone} />
                </Field>
                <Field label="Endereço">
                  <input
                    name="address"
                    className={inputClass}
                    defaultValue={currentTenant?.address}
                  />
                </Field>
                <Field label="Quantidade de unidades">
                  <input
                    name="units"
                    className={inputClass}
                    type="number"
                    defaultValue={currentTenant?.units}
                  />
                </Field>
              </div>
            </SettingsSection>
            <SettingsSection title="Regras de reservas">
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Horário inicial">
                  <input className={inputClass} type="time" defaultValue="08:00" />
                </Field>
                <Field label="Horário limite">
                  <input className={inputClass} type="time" defaultValue="23:00" />
                </Field>
                <Field label="Cancelamento mínimo">
                  <select className={inputClass}>
                    <option>24 horas antes</option>
                    <option>48 horas antes</option>
                  </select>
                </Field>
                <Field label="Tipo de aprovação">
                  <select className={inputClass}>
                    <option>Aprovação manual</option>
                    <option>Aprovação automática</option>
                  </select>
                </Field>
              </div>
            </SettingsSection>
            <SettingsSection title="Notificações e integrações">
              <Toggle label="Notificações de novas encomendas" checked />
              <Toggle label="Lembretes de reservas" checked />
              <Toggle label="Integração com WhatsApp" />
              <Toggle label="Resumo semanal por e-mail" checked />
            </SettingsSection>
            <Card className="p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
                    <ShieldCheck size={19} />
                  </span>
                  <div>
                    <h3 className="font-bold">Responsáveis pela administração</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Consulte o síndico atual ou transfira a responsabilidade.
                    </p>
                  </div>
                </div>
                <Button asChild variant="secondary">
                  <Link to="responsaveis">
                    Gerenciar <ChevronRight size={16} />
                  </Link>
                </Button>
              </div>
            </Card>
          </div>
          <Card className="h-fit p-5">
            <h3 className="font-bold">Logotipo</h3>
            <div className="mt-4 grid aspect-square place-items-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50">
              <div className="text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-blue-600 text-white">
                  <Building2 />
                </span>
                <p className="mt-3 text-sm font-semibold">Logo atual</p>
              </div>
            </div>
            <Button variant="secondary" className="mt-4 w-full">
              <Upload size={16} />
              Alterar logotipo
            </Button>
          </Card>
        </div>
      </form>
    </>
  );
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="p-6">
      <h3 className="mb-5 font-bold">{title}</h3>
      {children}
    </Card>
  );
}
function Toggle({ label, checked }: { label: string; checked?: boolean }) {
  return (
    <label className="flex items-center justify-between border-b border-slate-100 py-3 last:border-0">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input type="checkbox" defaultChecked={checked} className="size-4 accent-blue-600" />
    </label>
  );
}

export function GenericPage({ title = "Em construção" }: { title?: string }) {
  return (
    <>
      <PageHeader
        title={title}
        description="Gerencie informações e acompanhe os dados do condomínio."
      />
      <Card className="grid min-h-80 place-items-center p-8 text-center">
        <div>
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
            <Building2 />
          </span>
          <h3 className="mt-4 font-bold">Tudo organizado em um só lugar</h3>
          <p className="mt-2 max-w-sm text-sm text-slate-500">
            Esta área já faz parte da navegação do protótipo e está preparada para integração futura
            com a API.
          </p>
        </div>
      </Card>
    </>
  );
}

export function PlatformSettingsPage() {
  const [settings, setSettings] = useLocalStorage("condofacil-platform-settings", {
    platformName: "CondoFácil",
    supportEmail: "suporte@condofacil.com.br",
    trialDays: 14,
    maintenance: false,
    inviteDays: 7,
  });
  const [saved, setSaved] = useState(false);
  return (
    <>
      <PageHeader
        title="Configurações da plataforma"
        description="Parâmetros demonstrativos globais, separados das configurações de cada condomínio."
      />
      {saved && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
          Configurações salvas localmente.
        </div>
      )}
      <form
        className="grid gap-5 xl:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setSettings({
            platformName: String(data.get("platformName")),
            supportEmail: String(data.get("supportEmail")),
            trialDays: Number(data.get("trialDays")),
            inviteDays: Number(data.get("inviteDays")),
            maintenance: data.get("maintenance") === "on",
          });
          setSaved(true);
        }}
      >
        <SettingsSection title="Identidade e atendimento">
          <div className="grid gap-4">
            <Field label="Nome da plataforma">
              <input
                name="platformName"
                required
                defaultValue={settings.platformName}
                className={inputClass}
              />
            </Field>
            <Field label="E-mail de suporte">
              <input
                name="supportEmail"
                type="email"
                required
                defaultValue={settings.supportEmail}
                className={inputClass}
              />
            </Field>
          </div>
        </SettingsSection>
        <SettingsSection title="Regras globais">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Período de teste (dias)">
              <input
                name="trialDays"
                type="number"
                min="1"
                defaultValue={settings.trialDays}
                className={inputClass}
              />
            </Field>
            <Field label="Validade padrão do convite">
              <input
                name="inviteDays"
                type="number"
                min="1"
                defaultValue={settings.inviteDays}
                className={inputClass}
              />
            </Field>
          </div>
          <label className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 p-4">
            <span>
              <span className="block text-sm font-semibold">Modo de manutenção</span>
              <span className="text-xs text-slate-500">Apenas indicador visual no protótipo.</span>
            </span>
            <input
              name="maintenance"
              type="checkbox"
              defaultChecked={settings.maintenance}
              className="size-4 accent-blue-600"
            />
          </label>
        </SettingsSection>
        <div className="xl:col-span-2 flex justify-end">
          <Button type="submit">
            <Save size={16} />
            Salvar configurações
          </Button>
        </div>
      </form>
    </>
  );
}
