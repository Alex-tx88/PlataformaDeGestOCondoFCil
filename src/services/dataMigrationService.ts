import { currentCondominiumId, initialMemberships } from "../data/tenantMock";

const migrationKey = "condofacil-data-version";

export function runDataMigrations() {
  if (localStorage.getItem(migrationKey) === "5") return;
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
  migrateArray("condofacil-invites", (item) => ({
    ...item,
    createdAt: normalizeDate(item.createdAt || item.sentAt),
    sentAt: normalizeDate(item.sentAt),
    expiresAt: normalizeDate(item.expiresAt),
    resendHistory: item.resendHistory || [],
  }));
  try {
    const stored = localStorage.getItem("condofacil-memberships");
    const existing = stored ? (JSON.parse(stored) as Record<string, unknown>[]) : [];
    const migrated: Record<string, unknown>[] = existing.map((item) => {
      const permissions = (item.permissions as string[] | undefined) || [];
      const canonical = permissions.flatMap((permission) => {
        if (permission.includes(".")) return [permission];
        if (permission === "Encomendas")
          return ["packages.view", "packages.create", "packages.update"];
        if (permission === "Portaria") return ["residents.view"];
        if (permission === "Solicitações" || permission === "Ocorrências")
          return ["requests.view", "requests.update"];
        return [];
      });
      const isRobertoAtJardins =
        item.email === "roberto@vistaazul.com.br" && item.condominiumId === "cond-jardins";
      return {
        status: item.active ? "Ativo" : "Convite enviado",
        createdAt: new Date().toISOString(),
        history: [],
        ...item,
        ...(isRobertoAtJardins
          ? {
              role: "Morador",
              block: "Torre Única",
              unit: "12",
              relation: "Proprietário",
            }
          : {}),
        permissions: canonical,
      };
    });
    for (const seed of initialMemberships) {
      if (
        !migrated.some(
          (item) => item.email === seed.email && item.condominiumId === seed.condominiumId,
        )
      ) {
        migrated.push(seed as unknown as Record<string, unknown>);
      }
    }
    localStorage.setItem("condofacil-memberships", JSON.stringify(migrated));
  } catch {
    // Mantém os dados existentes caso a migração não consiga interpretá-los.
  }
  localStorage.removeItem("condofacil-credentials");
  localStorage.setItem(migrationKey, "5");
}
