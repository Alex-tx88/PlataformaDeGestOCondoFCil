import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock, Users } from "lucide-react";
import { useState } from "react";
import amenityImage from "../assets/condo-amenity.png";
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
import { PageHeader } from "../layouts/AppShell";

const spaces = [
  {
    name: "Salão de festas",
    capacity: 80,
    hours: "10h às 23h",
    detail: "Eventos sociais e confraternizações",
    position: "center 52%",
  },
  {
    name: "Churrasqueira",
    capacity: 30,
    hours: "10h às 22h",
    detail: "Churrasqueira, mesas e geladeira",
    position: "left 48%",
  },
  {
    name: "Espaço gourmet",
    capacity: 24,
    hours: "12h às 23h",
    detail: "Cozinha equipada e ambiente climatizado",
    position: "right 58%",
  },
  {
    name: "Quadra esportiva",
    capacity: 20,
    hours: "7h às 22h",
    detail: "Quadra poliesportiva com iluminação",
    position: "center 68%",
  },
];

export default function ReservationsPage() {
  const [selected, setSelected] = useState<(typeof spaces)[0] | null>(null);
  const [step, setStep] = useState(1);
  const [toast, setToast] = useState(false);
  const [month, setMonth] = useState(5);
  const months = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto"];
  const days = Array.from({ length: 35 }, (_, i) => i - 1);
  return (
    <>
      <PageHeader
        title="Reservas de áreas comuns"
        description="Consulte a disponibilidade e reserve seu espaço com poucos cliques."
      />
      {toast && (
        <div className="fixed right-5 top-24 z-50 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xl">
          <Check size={17} />
          Solicitação enviada com sucesso!
        </div>
      )}
      <div className="grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
        <div>
          <h3 className="mb-4 font-bold text-slate-900">Áreas disponíveis</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {spaces.map((space) => (
              <Card key={space.name} className="group overflow-hidden">
                <div className="h-36 overflow-hidden">
                  <img
                    src={amenityImage}
                    alt={space.name}
                    style={{ objectPosition: space.position }}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-slate-900">{space.name}</h4>
                      <p className="mt-1 text-xs text-slate-500">{space.detail}</p>
                    </div>
                    <Badge tone="green">Disponível</Badge>
                  </div>
                  <div className="mt-4 flex gap-4 text-xs font-medium text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <Users size={15} />
                      Até {space.capacity}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock size={15} />
                      {space.hours}
                    </span>
                  </div>
                  <Button
                    className="mt-4 w-full"
                    variant="secondary"
                    onClick={() => {
                      setSelected(space);
                      setStep(1);
                    }}
                  >
                    Reservar espaço
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
        <Card className="h-fit p-5">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setMonth((m) => Math.max(0, m - 1))}
              className="rounded-lg p-2 hover:bg-slate-100"
            >
              <ChevronLeft size={18} />
            </button>
            <h3 className="font-bold">{months[month]} 2025</h3>
            <button
              onClick={() => setMonth((m) => Math.min(months.length - 1, m + 1))}
              className="rounded-lg p-2 hover:bg-slate-100"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="mt-5 grid grid-cols-7 text-center text-xs">
            <>
              {["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => (
                <span key={i} className="pb-3 font-bold text-slate-400">
                  {d}
                </span>
              ))}
            </>
            {days.map((d, i) => (
              <button
                key={i}
                disabled={d < 1}
                className={`aspect-square rounded-lg text-xs ${d === 18 ? "bg-blue-600 font-bold text-white" : d > 0 ? "hover:bg-blue-50" : ""}`}
              >
                {d > 0 && d}
              </button>
            ))}
          </div>
          <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Reservas em 18/06
            </p>
            <div className="rounded-xl bg-blue-50 p-3">
              <p className="text-sm font-semibold text-blue-900">Salão de festas</p>
              <p className="text-xs text-blue-600">18:00 — 22:00 • Confirmada</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3">
              <p className="text-sm font-semibold text-amber-900">Churrasqueira</p>
              <p className="text-xs text-amber-700">12:00 — 16:00 • Pendente</p>
            </div>
          </div>
        </Card>
      </div>
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent
          title={`Reservar ${selected?.name}`}
          description={`Etapa ${step} de 4 • Confirme os detalhes da sua solicitação.`}
        >
          <div className="mb-7 flex gap-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className={`h-1.5 flex-1 rounded-full ${n <= step ? "bg-blue-600" : "bg-slate-100"}`}
              />
            ))}
          </div>
          {step === 1 && (
            <div>
              <p className="font-bold text-slate-800">{selected?.name}</p>
              <p className="mt-2 text-sm text-slate-500">
                Capacidade para {selected?.capacity} pessoas. É obrigatório respeitar as regras de
                silêncio e deixar o espaço limpo após o uso.
              </p>
            </div>
          )}
          {step === 2 && (
            <Field label="Selecione a data">
              <input
                type="date"
                min="2025-06-19"
                defaultValue="2025-06-22"
                className={inputClass}
              />
            </Field>
          )}
          {step === 3 && (
            <div>
              <p className="mb-3 text-sm font-semibold">Selecione o horário</p>
              <div className="grid grid-cols-2 gap-2">
                {["10:00 — 14:00", "14:00 — 18:00", "18:00 — 22:00", "19:00 — 23:00"].map(
                  (time, i) => (
                    <button
                      disabled={i === 1}
                      key={time}
                      className={`rounded-xl border p-3 text-sm font-semibold ${i === 1 ? "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through" : i === 2 ? "border-blue-500 bg-blue-50 text-blue-700" : "border-slate-200 hover:border-blue-300"}`}
                    >
                      {time}
                    </button>
                  ),
                )}
              </div>
              <p className="mt-3 text-xs text-slate-400">Horários riscados já estão reservados.</p>
            </div>
          )}
          {step === 4 && (
            <div className="rounded-xl bg-slate-50 p-5">
              <h4 className="font-bold">Resumo da reserva</h4>
              <dl className="mt-4 grid gap-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Área</dt>
                  <dd className="font-semibold">{selected?.name}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Data</dt>
                  <dd className="font-semibold">22/06/2025</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Horário</dt>
                  <dd className="font-semibold">18:00 — 22:00</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Aprovação</dt>
                  <dd>
                    <Badge tone="amber">Pendente</Badge>
                  </dd>
                </div>
              </dl>
            </div>
          )}
          <div className="mt-7 flex justify-between">
            <Button variant="secondary" disabled={step === 1} onClick={() => setStep((s) => s - 1)}>
              Voltar
            </Button>
            {step < 4 ? (
              <Button onClick={() => setStep((s) => s + 1)}>Continuar</Button>
            ) : (
              <Button
                onClick={() => {
                  setSelected(null);
                  setToast(true);
                  setTimeout(() => setToast(false), 2500);
                }}
              >
                Confirmar solicitação
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
