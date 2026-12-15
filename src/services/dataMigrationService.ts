import { currentCondominiumId } from "../data/tenantMock";

const migrationKey = "condofacil-data-version";

export function runDataMigrations() {
  if (localStorage.getItem(migrationKey) === "3") return;
  const normalizeDate = (value: unknown) => {
    if (typeof value !== "string") return new Date().toISOString();
    const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})(.*)$/);
    if (!match) return value;
    return new Date(`${match[3]}-${match[2]}-${match[1]}T12:00:00`).toISOString();
  };
  const migrateArray = (
    key: string,
    map: (item: Record<string, unknown>) => Record<string, unknown>,
  ) => {
    try {
      const stored = localStorage.getItem(key);
      if (!stored) return;
      const items = JSON.parse(stored) as Record<string, unknown>[];
      localStorage.setItem(key, JSON.stringify(items.map(map)));
    } catch {
      // Dados inválidos permanecem isolados; cada módulo utiliza seu conjunto inicial como fallback.
    }
  };
  migrateArray("condofacil-notices", (item) => ({
    ...item,
    condominiumId: item.condominiumId || currentCondominiumId,
    category: item.category || "Geral",
    audience: item.audience || "Todos",
    status: item.status || "Publicado",
    readBy: item.readBy || [],
    date: normalizeDate(item.date),
  }));
  migrateArray("condofacil-requests", (item) => ({
    ...item,
    condominiumId: item.condominiumId || currentCondominiumId,
    comments: item.comments || [],
    openedAt: normalizeDate(item.openedAt),
  }));
  migrateArray("condofacil-memberships", (item) => ({
    status: item.active ? "Ativo" : "Convite enviado",
    createdAt: new Date().toISOString(),
    ...item,
  }));
  localStorage.setItem(migrationKey, "3");
}
