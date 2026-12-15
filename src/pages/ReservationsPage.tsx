import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { useOutletContext } from "react-router";
import amenityImage from "../assets/condo-amenity.png";
import { Badge, Button, Card, Dialog, DialogContent, Field, inputClass } from "../components/ui";
import { useTenant } from "../contexts/TenantContext";
import { initialCommonAreas, initialNotifications, initialReservations } from "../data/mock";
import useLocalStorage from "../hooks/useLocalStorage";
import { PageHeader } from "../layouts/AppShell";
import type { AppNotification, CommonArea, Reservation, Role } from "../types";

export default function ReservationsPage() {
  const { role } = useOutletContext<{ role: Role }>();
  const { currentTenant, currentMembership, hasPermission } = useTenant();
  const [reservations, setReservations] = useLocalStorage<Reservation[]>(
    "condofacil-reservations",
    initialReservations,
  );
  const [allAreas] = useLocalStorage<CommonArea[]>("condofacil-common-areas", initialCommonAreas);
  const [notifications, setNotifications] = useLocalStorage<AppNotification[]>(
    "condofacil-notifications",
    initialNotifications,
  );
  const spaces = allAreas.filter((item) => item.condominiumId === currentTenant?.id && item.active);
  const [selectedArea, setSelectedArea] = useState<CommonArea | null>(null);
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [view, setView] = useState<"Mês" | "Semana">("Mês");
  const [message, setMessage] = useState("");
  const tenantReservations = reservations.filter(
    (item) =>
      item.condominiumId === currentTenant?.id &&
      (role !== "morador" || item.residentId === currentMembership?.id),
  );
  const days = useMemo(() => {
    const start = new Date(month.getFullYear(), month.getMonth(), 1);
    const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [
      ...Array(start.getDay()).fill(null),
      ...Array.from({ length: total }, (_, index) => index + 1),
    ];
  }, [month]);
  const updateStatus = (id: string, status: Reservation["status"]) =>
    setReservations(reservations.map((item) => (item.id === id ? { ...item, status } : item)));

  const saveReservation = (data: FormData) => {
    if (!selectedArea || !currentTenant) return;
    const date = String(data.get("date"));
    const [startTime, endTime] = String(data.get("time")).split("|");
    const conflict = reservations.some(
      (item) =>
        item.condominiumId === currentTenant.id &&
        item.areaId === selectedArea.id &&
        item.date === date &&
        item.status !== "Cancelada" &&
        startTime < item.endTime &&
        endTime > item.startTime,
    );
    if (conflict) {
      setMessage("Este horário já está ocupado. Selecione outro período.");
      return;
    }
    const unitReservations = reservations.filter(
      (item) =>
        item.condominiumId === currentTenant.id &&
        item.unit === `${currentMembership?.unit} - ${currentMembership?.block}` &&
        item.date === date &&
        item.status !== "Cancelada",
    );
    if (unitReservations.length >= selectedArea.maxReservationsPerUnit) {
      setMessage("A unidade atingiu o limite demonstrativo de reservas para esta data.");
      return;
    }
    const reservation: Reservation = {
      id: `res-${crypto.randomUUID()}`,
      condominiumId: currentTenant.id,
      residentId: currentMembership?.id || "admin",
      residentName: currentMembership?.name || "Administração",
      unit: currentMembership?.unit
        ? `${currentMembership.unit} - ${currentMembership.block}`
        : "Administração",
      areaId: selectedArea.id,
      areaName: selectedArea.name,
      date,
      startTime,
      endTime,
      status: selectedArea.requiresApproval ? "Pendente" : "Aprovada",
      requestedAt: new Date().toISOString(),
    };
    setReservations([...reservations, reservation]);
    setNotifications([
      {
        id: crypto.randomUUID(),
        condominiumId: currentTenant.id,
        type: "reserva",
        title: "Nova solicitação de reserva",
        message: `${reservation.residentName} solicitou ${reservation.areaName}.`,
        route: "reservas",
        createdAt: new Date().toISOString(),
        read: false,
      },
      ...notifications,
    ]);
    setSelectedArea(null);
    setMessage(
      selectedArea.requiresApproval ? "Reserva enviada para aprovação." : "Reserva confirmada.",
    );
  };

  return (
    <>
      <PageHeader
        title="Reservas de áreas comuns"
        description={`${currentTenant?.name || ""} • disponibilidade e regras atualizadas.`}
      />
      {message && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
          <Check size={17} />
          {message}
        </div>
      )}
      <div className="grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
        <div>
          <h3 className="mb-4 font-bold">Áreas disponíveis</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {spaces.map((space, index) => (
              <Card key={space.id} className="overflow-hidden">
                <img
                  src={amenityImage}
                  alt={space.name}
                  className="h-36 w-full object-cover"
                  style={{ objectPosition: `${25 + index * 20}% center` }}
                />
                <div className="p-5">
                  <div className="flex justify-between gap-2">
                    <div>
                      <h4 className="font-bold">{space.name}</h4>
                      <p className="mt-1 text-xs text-slate-500">{space.description}</p>
                    </div>
                    <Badge tone="green">Ativa</Badge>
                  </div>
                  <div className="mt-4 flex gap-4 text-xs text-slate-500">
                    <span className="flex gap-1">
                      <Users size={14} />
                      Até {space.capacity}
                    </span>
                    <span className="flex gap-1">
                      <Clock size={14} />
                      {space.openingTime} às {space.closingTime}
                    </span>
                  </div>
                  <p className="mt-3 text-xs text-slate-400">{space.rules}</p>
                  <Button
                    className="mt-4 w-full"
                    variant="secondary"
                    onClick={() => {
                      setSelectedArea(space);
                      setMessage("");
                    }}
                  >
                    Reservar
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
        <Card className="h-fit p-5">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
            >
              <ChevronLeft />
            </button>
            <h3 className="font-bold capitalize">
              {month.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
            </h3>
            <button
              onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
            >
              <ChevronRight />
            </button>
          </div>
          <div className="mt-4 flex rounded-lg bg-slate-100 p-1">
            {(["Mês", "Semana"] as const).map((item) => (
              <button
                key={item}
                onClick={() => setView(item)}
                className={`flex-1 rounded-md py-1.5 text-xs font-semibold ${view === item ? "bg-white shadow-sm" : ""}`}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-7 text-center text-xs">
            {["D", "S", "T", "Q", "Q", "S", "S"].map((day, index) => (
              <span className="pb-2 font-bold text-slate-400" key={`${day}-${index}`}>
                {day}
              </span>
            ))}
            {days.slice(0, view === "Semana" ? 7 : days.length).map((day, index) =>
              day ? (
                <div
                  key={day}
                  className={`relative grid aspect-square place-items-center rounded-lg ${tenantReservations.some((item) => new Date(`${item.date}T12:00`).getMonth() === month.getMonth() && new Date(`${item.date}T12:00`).getDate() === day) ? "bg-blue-50 font-bold text-blue-700" : ""}`}
                >
                  {day}
                  {tenantReservations.some(
                    (item) =>
                      new Date(`${item.date}T12:00`).getMonth() === month.getMonth() &&
                      new Date(`${item.date}T12:00`).getDate() === day,
                  ) && <span className="absolute bottom-1 size-1 rounded-full bg-blue-600" />}
                </div>
              ) : (
                <span key={`empty-${index}`} />
              ),
            )}
          </div>
        </Card>
      </div>
      <Card className="mt-6 overflow-hidden">
        <div className="border-b border-slate-100 p-5">
          <h3 className="font-bold">
            {role === "morador" ? "Minhas reservas" : "Reservas do condomínio"}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400">
              <tr>
                {["Morador", "Área", "Data", "Horário", "Situação", "Ações"].map((title) => (
                  <th className="px-5 py-4" key={title}>
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tenantReservations.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold">{item.residentName}</p>
                    <p className="text-xs text-slate-400">{item.unit}</p>
                  </td>
                  <td className="px-5 py-4">{item.areaName}</td>
                  <td className="px-5 py-4">
                    {new Date(`${item.date}T12:00`).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="px-5 py-4">
                    {item.startTime} — {item.endTime}
                  </td>
                  <td className="px-5 py-4">
                    <Badge
                      tone={
                        item.status === "Aprovada"
                          ? "green"
                          : item.status === "Pendente"
                            ? "amber"
                            : "red"
                      }
                    >
                      {item.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    {hasPermission("reservations.manage") && item.status === "Pendente" ? (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => updateStatus(item.id, "Aprovada")}>
                          Aprovar
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => updateStatus(item.id, "Rejeitada")}
                        >
                          Rejeitar
                        </Button>
                      </div>
                    ) : (
                      item.status !== "Cancelada" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => updateStatus(item.id, "Cancelada")}
                        >
                          Cancelar
                        </Button>
                      )
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Dialog open={!!selectedArea} onOpenChange={(value) => !value && setSelectedArea(null)}>
        <DialogContent
          title={`Reservar ${selectedArea?.name || ""}`}
          description={
            selectedArea?.requiresApproval
              ? "Esta área exige aprovação do síndico."
              : "A reserva será confirmada se não houver conflito."
          }
        >
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              saveReservation(new FormData(event.currentTarget));
            }}
          >
            <Field label="Data">
              <input
                name="date"
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                required
                className={inputClass}
              />
            </Field>
            <Field label="Horário">
              <select name="time" className={inputClass}>
                <option value="10:00|14:00">10:00 — 14:00</option>
                <option value="14:00|18:00">14:00 — 18:00</option>
                <option value="18:00|22:00">18:00 — 22:00</option>
              </select>
            </Field>
            <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              {selectedArea?.rules}
            </div>
            <Button type="submit">
              <CalendarDays size={16} />
              Solicitar reserva
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
