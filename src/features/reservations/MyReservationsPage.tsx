import { CalendarDays, Clock, MapPin } from "lucide-react";
import { Link } from "react-router";
import { Badge, Button, Card } from "../../components/ui";
import { useTenant } from "../../contexts/TenantContext";
import { initialReservations } from "../../data/mock";
import useLocalStorage from "../../hooks/useLocalStorage";
import { PageHeader } from "../../layouts/AppShell";
import type { Reservation } from "../../types";

export default function MyReservationsPage() {
  const { currentTenant, currentMembership } = useTenant();
  const [reservations, setReservations] = useLocalStorage<Reservation[]>(
    "condofacil-reservations",
    initialReservations,
  );
  const mine = reservations
    .filter(
      (item) =>
        item.condominiumId === currentTenant?.id && item.residentId === currentMembership?.id,
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = mine.filter(
    (item) =>
      new Date(`${item.date}T${item.startTime}`) >= new Date() && item.status !== "Cancelada",
  );
  const previous = mine.filter(
    (item) =>
      new Date(`${item.date}T${item.startTime}`) < new Date() || item.status === "Cancelada",
  );
  const cancel = (reservation: Reservation) => {
    const startsAt = new Date(`${reservation.date}T${reservation.startTime}`);
    if (startsAt.getTime() - Date.now() < 24 * 60 * 60 * 1000) {
      window.alert("O prazo demonstrativo de cancelamento é de 24 horas.");
      return;
    }
    if (!window.confirm("Cancelar esta reserva?")) return;
    setReservations(
      reservations.map((item) =>
        item.id === reservation.id ? { ...item, status: "Cancelada" } : item,
      ),
    );
  };
  return (
    <>
      <PageHeader
        title="Minhas reservas"
        description={`${currentTenant?.name || ""} • próximas reservas e histórico.`}
        action={
          <Button asChild>
            <Link to="../reservas">
              <CalendarDays size={16} />
              Solicitar nova reserva
            </Link>
          </Button>
        }
      />
      <Section title="Próximas reservas" items={upcoming} onCancel={cancel} />
      <div className="mt-6">
        <Section title="Reservas anteriores" items={previous} />
      </div>
    </>
  );
}

function Section({
  title,
  items,
  onCancel,
}: {
  title: string;
  items: Reservation[];
  onCancel?: (reservation: Reservation) => void;
}) {
  return (
    <div>
      <h3 className="mb-3 font-bold">{title}</h3>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <Card className="p-5" key={item.id}>
            <div className="flex justify-between gap-3">
              <h4 className="font-bold">{item.areaName}</h4>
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
            </div>
            <div className="mt-4 space-y-2 text-sm text-slate-500">
              <p className="flex gap-2">
                <CalendarDays size={16} />
                {new Date(`${item.date}T12:00`).toLocaleDateString("pt-BR")}
              </p>
              <p className="flex gap-2">
                <Clock size={16} />
                {item.startTime} — {item.endTime}
              </p>
              <p className="flex gap-2">
                <MapPin size={16} />
                Unidade {item.unit}
              </p>
            </div>
            {onCancel && item.status !== "Cancelada" && (
              <Button className="mt-4 w-full" variant="secondary" onClick={() => onCancel(item)}>
                Cancelar reserva
              </Button>
            )}
          </Card>
        ))}
        {!items.length && (
          <Card className="col-span-full p-8 text-center text-sm text-slate-500">
            Nenhuma reserva nesta seção.
          </Card>
        )}
      </div>
    </div>
  );
}
