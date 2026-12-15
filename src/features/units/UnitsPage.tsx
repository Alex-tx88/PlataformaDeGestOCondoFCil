import { Building2, Home, Plus, Power, Users } from "lucide-react";
import { useState } from "react";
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
import type { Block, Unit } from "../../types";

export default function UnitsPage() {
  const { currentTenant } = useTenant();
  const { blocks, setBlocks, units, setUnits, memberships } = useTenantData();
  const [blockOpen, setBlockOpen] = useState(false);
  const [unitOpen, setUnitOpen] = useState(false);
  const [message, setMessage] = useState("");
  const tenantId = currentTenant?.id || "";
  const tenantBlocks = blocks.filter((item) => item.condominiumId === tenantId);
  const tenantUnits = units.filter((item) => item.condominiumId === tenantId);
  const residents = memberships.filter(
    (item) => item.condominiumId === tenantId && item.role === "Morador",
  );

  const addBlock = (name: string) => {
    if (tenantBlocks.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
      setMessage("Já existe um bloco com essa identificação.");
      return;
    }
    const block: Block = {
      id: `block-${crypto.randomUUID()}`,
      condominiumId: tenantId,
      name,
      active: true,
    };
    setBlocks([...blocks, block]);
    setBlockOpen(false);
    setMessage("Bloco cadastrado.");
  };
  const addUnit = (blockId: string, identifier: string) => {
    if (
      tenantUnits.some(
        (item) =>
          item.blockId === blockId && item.identifier.toLowerCase() === identifier.toLowerCase(),
      )
    ) {
      setMessage("Esta unidade já existe dentro do bloco selecionado.");
      return;
    }
    const unit: Unit = {
      id: `unit-${crypto.randomUUID()}`,
      condominiumId: tenantId,
      blockId,
      identifier,
      active: true,
    };
    setUnits([...units, unit]);
    setUnitOpen(false);
    setMessage("Unidade cadastrada.");
  };

  return (
    <>
      <PageHeader
        title="Blocos e unidades"
        description={`${currentTenant?.name || ""} • estrutura física e moradores vinculados.`}
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setBlockOpen(true)}>
              <Building2 size={16} />
              Novo bloco
            </Button>
            <Button onClick={() => setUnitOpen(true)}>
              <Plus size={16} />
              Nova unidade
            </Button>
          </div>
        }
      />
      {message && (
        <div className="mb-4 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">{message}</div>
      )}
      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {tenantBlocks.map((block) => {
          const blockUnits = tenantUnits.filter((item) => item.blockId === block.id);
          return (
            <Card key={block.id} className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
                    <Building2 size={19} />
                  </span>
                  <div>
                    <h3 className="font-bold">Bloco {block.name}</h3>
                    <p className="text-xs text-slate-400">{blockUnits.length} unidades</p>
                  </div>
                </div>
                <button
                  title={block.active ? "Desativar" : "Ativar"}
                  onClick={() =>
                    setBlocks(
                      blocks.map((item) =>
                        item.id === block.id ? { ...item, active: !item.active } : item,
                      ),
                    )
                  }
                >
                  <Power
                    size={17}
                    className={block.active ? "text-emerald-600" : "text-slate-400"}
                  />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 p-4">
                {blockUnits.map((unit) => {
                  const linked = residents.filter(
                    (item) => item.block === block.name && item.unit === unit.identifier,
                  );
                  return (
                    <div key={unit.id} className="rounded-xl border border-slate-200 p-3">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 font-semibold">
                          <Home size={15} className="text-blue-600" />
                          {unit.identifier}
                        </span>
                        <Badge tone={unit.active ? "green" : "slate"}>
                          {unit.active ? "Ativa" : "Inativa"}
                        </Badge>
                      </div>
                      <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                        <Users size={13} />
                        {linked.length} moradores
                      </p>
                      <button
                        className="mt-2 text-xs font-semibold text-blue-600"
                        onClick={() =>
                          setUnits(
                            units.map((item) =>
                              item.id === unit.id ? { ...item, active: !item.active } : item,
                            ),
                          )
                        }
                      >
                        {unit.active ? "Desativar" : "Reativar"}
                      </button>
                    </div>
                  );
                })}
                {!blockUnits.length && (
                  <p className="col-span-2 py-5 text-center text-sm text-slate-400">
                    Nenhuma unidade cadastrada.
                  </p>
                )}
              </div>
            </Card>
          );
        })}
      </div>
      <Dialog open={blockOpen} onOpenChange={setBlockOpen}>
        <DialogContent
          title="Cadastrar bloco"
          description="A identificação deve ser única neste condomínio."
        >
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              addBlock(String(new FormData(event.currentTarget).get("name")));
            }}
          >
            <Field label="Identificação do bloco">
              <input
                name="name"
                required
                className={inputClass}
                placeholder="Ex.: A, Torre Norte"
              />
            </Field>
            <div className="flex justify-end gap-2">
              <DialogClose asChild>
                <Button variant="secondary">Cancelar</Button>
              </DialogClose>
              <Button type="submit">Cadastrar bloco</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={unitOpen} onOpenChange={setUnitOpen}>
        <DialogContent
          title="Cadastrar unidade"
          description="Não é permitida identificação duplicada no mesmo bloco."
        >
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              addUnit(String(data.get("blockId")), String(data.get("identifier")));
            }}
          >
            <Field label="Bloco">
              <select name="blockId" required className={inputClass}>
                <option value="">Selecione...</option>
                {tenantBlocks
                  .filter((item) => item.active)
                  .map((block) => (
                    <option key={block.id} value={block.id}>
                      {block.name}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label="Identificação da unidade">
              <input name="identifier" required className={inputClass} placeholder="Ex.: 101" />
            </Field>
            <div className="flex justify-end gap-2">
              <DialogClose asChild>
                <Button variant="secondary">Cancelar</Button>
              </DialogClose>
              <Button type="submit">Cadastrar unidade</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
