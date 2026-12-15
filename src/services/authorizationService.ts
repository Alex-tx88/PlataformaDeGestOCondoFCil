import type { Membership, Permission, Role, TenantRole } from "../types";

const legacyPermissionMap: Record<string, Permission[]> = {
  Encomendas: ["packages.view", "packages.create", "packages.update"],
  Portaria: ["residents.view"],
  Solicitações: ["requests.view", "requests.update"],
  Ocorrências: ["requests.view", "requests.update"],
};

export function roleFromMembership(role?: TenantRole): Role | null {
  if (role === "Síndico") return "sindico";
  if (role === "Morador") return "morador";
  if (role === "Porteiro" || role === "Funcionário") return "porteiro";
  return null;
}

export function normalizedPermissions(membership?: Membership | null): Permission[] {
  if (!membership) return [];
  const permissions = new Set<Permission>();
  for (const value of membership.permissions || []) {
    if (value.includes(".")) permissions.add(value as Permission);
    for (const mapped of legacyPermissionMap[value] || []) permissions.add(mapped);
  }
  return [...permissions];
}

export function membershipCan(membership: Membership | null, permission: Permission) {
  if (!membership || !membership.active || membership.status !== "Ativo" || membership.endedAt)
    return false;
  if (membership.role === "Síndico") return true;
  if (membership.role === "Morador") {
    return ["packages.view", "reservations.view", "requests.view", "notices.view"].includes(
      permission,
    );
  }
  return normalizedPermissions(membership).includes(permission);
}
