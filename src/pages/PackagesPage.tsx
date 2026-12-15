import { Check, Eye, Filter, PackagePlus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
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
import { initialPackages } from "../data/mock";
import useLocalStorage from "../hooks/useLocalStorage";
import { PageHeader } from "../layouts/AppShell";
import type { Package } from "../types";

export default function PackagesPage() {
  const [packages, setPackages] = useLocalStorage<Package[]>(
    "condofacil-packages",
    initialPackages,
  );
  const [params] = useSearchParams();
  const [open, setOpen] = useState(params.get("nova") === "1");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(params.get("status") === "entregue" ? "Entregue" : "Todos");
  const [selected, setSelected] = useState<Package | null>(null);
  const [toast, setToast] = useState("");
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 2500);
      return () => clearTimeout(t);
    }
  }, [toast]);
  const filtered = useMemo(
    () =>
      packages.filter(
        (p) =>
          (status === "Todos" || p.status === status) &&
          `${p.resident} ${p.unit} ${p.description}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [packages, query, status],
  );
  const pickup = (id: number) => {
    setPackages(packages.map((p) => (p.id === id ? { ...p, status: "Entregue" } : p)));
    setToast("Retirada registrada com sucesso.");
  };

  return (
    <>
      <PageHeader
        title="Encomendas"
        description="Registre, acompanhe e gerencie as entregas do condomínio."
        action={
          <Button onClick={() => setOpen(true)}>
            <PackagePlus size={17} />
            Registrar encomenda
          </Button>
        }
      />
      {toast && (
        <div className="fixed right-5 top-24 z-50 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xl">
          <Check size={17} />
          {toast}
        </div>
      )}
      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 text-slate-400" size={18} />
            <input
              className={`${inputClass} pl-10`}
              placeholder="Buscar por morador, unidade ou descrição..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className={`${inputClass} lg:w-52`}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option>Todos</option>
            <option>Aguardando retirada</option>
            <option>Entregue</option>
          </select>
          <select className={`${inputClass} lg:w-40`}>
            <option>Todas unidades</option>
            <option>Bloco A</option>
            <option>Bloco B</option>
            <option>Bloco C</option>
          </select>
          <Button variant="secondary">
            <Filter size={16} />
            Período
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400">
                {["Morador", "Unidade", "Descrição", "Recebimento", "Status", "Ações"].map((h) => (
                  <th key={h} className="px-5 py-3.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="text-sm hover:bg-slate-50/60">
                  <td className="px-5 py-4 font-semibold text-slate-800">{item.resident}</td>
                  <td className="px-5 py-4 text-slate-600">{item.unit}</td>
                  <td className="px-5 py-4 text-slate-600">{item.description}</td>
                  <td className="px-5 py-4 text-slate-500">{item.receivedAt}</td>
                  <td className="px-5 py-4">
                    <Badge tone={item.status === "Entregue" ? "green" : "amber"}>
                      {item.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setSelected(item)}>
                        <Eye size={16} />
                      </Button>
                      {item.status !== "Entregue" && (
                        <Button variant="secondary" size="sm" onClick={() => pickup(item.id)}>
                          Registrar retirada
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 p-4 text-sm text-slate-500">
          <span>
            Mostrando {filtered.length} de {packages.length} encomendas
          </span>
          <div className="flex gap-1">
            <Button variant="secondary" size="sm">
              Anterior
            </Button>
            <Button size="sm">1</Button>
            <Button variant="secondary" size="sm">
              2
            </Button>
          </div>
        </div>
      </Card>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title="Registrar encomenda"
          description="Preencha os dados da entrega recebida na portaria."
        >
          <PackageForm
            onSave={(item) => {
              setPackages([item, ...packages]);
              setOpen(false);
              setToast("Encomenda registrada com sucesso.");
            }}
          />
        </DialogContent>
      </Dialog>
      <Dialog open={!!selected} onOpenChange={(value) => !value && setSelected(null)}>
        <DialogContent
          title={`Encomenda #${selected?.id}`}
          description="Detalhes e histórico de movimentações."
        >
          {selected && (
            <div className="grid gap-5">
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-sm">
                <Info label="Morador" value={selected.resident} />
                <Info label="Unidade" value={selected.unit} />
                <Info label="Descrição" value={selected.description} />
                <Info label="Status" value={selected.status} />
              </div>
              <div>
                <h4 className="font-bold">Histórico</h4>
                <div className="mt-4 border-l-2 border-blue-100 pl-5">
                  <p className="text-sm font-semibold">Recebida na portaria</p>
                  <p className="text-xs text-slate-400">{selected.receivedAt} • Paulo Mendes</p>
                  {selected.status === "Entregue" && (
                    <div className="mt-5">
                      <p className="text-sm font-semibold">Entregue ao morador</p>
                      <p className="text-xs text-slate-400">18/06/2025 16:40</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 font-semibold text-slate-700">{value}</p>
    </div>
  );
}

function PackageForm({ onSave }: { onSave: (item: Package) => void }) {
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const now = new Date();
        onSave({
          id: Date.now(),
          resident: String(data.get("resident")),
          unit: String(data.get("unit")),
          description: String(data.get("description")),
          notes: String(data.get("notes")),
          receivedAt: now.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }),
          status: "Aguardando retirada",
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome do morador">
          <input name="resident" required className={inputClass} placeholder="Ex.: Mariana Costa" />
        </Field>
        <Field label="Unidade">
          <input name="unit" required className={inputClass} placeholder="Ex.: 804 - B" />
        </Field>
      </div>
      <Field label="Descrição da encomenda">
        <input
          name="description"
          required
          className={inputClass}
          placeholder="Tipo, remetente ou transportadora"
        />
      </Field>
      <Field label="Observações">
        <textarea
          name="notes"
          className={`${inputClass} h-24 py-3`}
          placeholder="Informações adicionais..."
        />
      </Field>
      <Field label="Data e horário">
        <input type="datetime-local" className={inputClass} defaultValue="2025-06-18T15:30" />
      </Field>
      <div className="mt-2 flex justify-end gap-2">
        <DialogClose asChild>
          <Button type="button" variant="secondary">
            Cancelar
          </Button>
        </DialogClose>
        <Button type="submit">Salvar encomenda</Button>
      </div>
    </form>
  );
}
