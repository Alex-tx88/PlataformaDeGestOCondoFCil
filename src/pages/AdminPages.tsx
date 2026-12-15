import { Building2, Plus, Save, Upload } from "lucide-react";
import { Badge, Button, Card, Field, inputClass } from "../components/ui";
import { PageHeader } from "../layouts/AppShell";

const condos = [
  [
    "Residencial Vista Azul",
    "12.345.678/0001-90",
    "São Paulo - SP",
    "120",
    "Profissional",
    "Ativa",
    "12/01/2024",
  ],
  [
    "Edifício Jardins",
    "23.456.789/0001-12",
    "Campinas - SP",
    "84",
    "Essencial",
    "Ativa",
    "04/03/2024",
  ],
  [
    "Condomínio Costa Bela",
    "34.567.890/0001-34",
    "Santos - SP",
    "156",
    "Profissional",
    "Pendente",
    "18/05/2025",
  ],
  [
    "Residencial Aurora",
    "45.678.901/0001-56",
    "Curitiba - PR",
    "64",
    "Essencial",
    "Ativa",
    "20/08/2024",
  ],
];

export function CondosPage() {
  return (
    <>
      <PageHeader
        title="Condomínios"
        description="Gerencie os clientes cadastrados na plataforma."
        action={
          <Button>
            <Plus size={17} />
            Novo condomínio
          </Button>
        }
      />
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
                ].map((h) => (
                  <th key={h} className="px-5 py-4">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {condos.map((row) => (
                <tr key={row[0]} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 place-items-center rounded-lg bg-blue-50 text-blue-600">
                        <Building2 size={17} />
                      </span>
                      <span className="font-semibold text-slate-800">{row[0]}</span>
                    </div>
                  </td>
                  {row.slice(1).map((cell, i) => (
                    <td key={cell} className="px-5 py-4 text-slate-500">
                      {i === 4 ? (
                        <Badge tone={cell === "Ativa" ? "green" : "amber"}>{cell}</Badge>
                      ) : (
                        cell
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

export function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Configurações do condomínio"
        description="Personalize regras, informações e integrações do Vista Azul."
        action={
          <Button>
            <Save size={17} />
            Salvar alterações
          </Button>
        }
      />
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <SettingsSection title="Informações gerais">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Nome do condomínio">
                <input className={inputClass} defaultValue="Condomínio Vista Azul" />
              </Field>
              <Field label="Telefone">
                <input className={inputClass} defaultValue="(11) 3456-7890" />
              </Field>
              <Field label="Endereço">
                <input className={inputClass} defaultValue="Av. das Palmeiras, 1200" />
              </Field>
              <Field label="Quantidade de unidades">
                <input className={inputClass} type="number" defaultValue="120" />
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
