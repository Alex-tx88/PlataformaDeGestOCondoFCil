import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import useTenantData from "../hooks/useTenantData";
import type { Condominium, Membership, Permission, Role } from "../types";
import { useAuth } from "./AuthContext";
import { storageKeys } from "../services/storageService";
import {
  membershipCan,
  normalizedPermissions,
  roleFromMembership,
} from "../services/authorizationService";

interface TenantContextValue {
  currentTenant: Condominium | null;
  availableTenants: Condominium[];
  currentMembership: Membership | null;
  activeRole: Role | null;
  activePermissions: Permission[];
  selectTenant: (tenantId: string) => Role | null;
  getRoleForTenant: (tenantId: string) => Role | null;
  hasPermission: (permission: Permission) => boolean;
  filterByTenant: <T extends { condominiumId: string }>(items: T[]) => T[];
}

const TenantContext = createContext<TenantContextValue | null>(null);

export function TenantProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const { condominiums, memberships } = useTenantData();
  const [selectedTenantId, setSelectedTenantId] = useState(
    () => localStorage.getItem(storageKeys.selectedTenant) || "",
  );
  const previousIdentity = useRef(session?.identityId);

  const primaryMembership = memberships.find((item) => item.id === session?.membershipId);
  const userMemberships = session
    ? memberships.filter((item) => item.email.toLowerCase() === session.email.toLowerCase())
    : [];
  const activeMemberships = userMemberships.filter(
    (item) => item.active && item.status === "Ativo" && !item.endedAt,
  );
  const availableTenants =
    session?.globalRole === "admin"
      ? condominiums
      : condominiums.filter((tenant) =>
          activeMemberships.some((membership) => membership.condominiumId === tenant.id),
        );

  useEffect(() => {
    if (
      session?.identityId &&
      session.identityId !== previousIdentity.current &&
      primaryMembership
    ) {
      setSelectedTenantId(primaryMembership.condominiumId);
      localStorage.setItem(storageKeys.selectedTenant, primaryMembership.condominiumId);
    }
    previousIdentity.current = session?.identityId;
  }, [primaryMembership, session?.identityId]);

  useEffect(() => {
    if (!availableTenants.length) return;
    if (!availableTenants.some((tenant) => tenant.id === selectedTenantId)) {
      setSelectedTenantId(availableTenants[0].id);
      localStorage.setItem(storageKeys.selectedTenant, availableTenants[0].id);
    }
  }, [availableTenants, selectedTenantId]);

  const currentTenant =
    availableTenants.find((tenant) => tenant.id === selectedTenantId) ||
    availableTenants[0] ||
    null;
  const currentMembership =
    activeMemberships.find((item) => item.condominiumId === currentTenant?.id) || null;
  const activeRole =
    session?.globalRole === "admin" ? "admin" : roleFromMembership(currentMembership?.role);
  const getRoleForTenant = (tenantId: string) => {
    if (session?.globalRole === "admin") return "admin" as const;
    return roleFromMembership(
      activeMemberships.find((membership) => membership.condominiumId === tenantId)?.role,
    );
  };

  const value = useMemo<TenantContextValue>(
    () => ({
      currentTenant,
      availableTenants,
      currentMembership,
      activeRole,
      activePermissions: normalizedPermissions(currentMembership),
      selectTenant: (tenantId) => {
        if (!availableTenants.some((tenant) => tenant.id === tenantId)) return null;
        setSelectedTenantId(tenantId);
        localStorage.setItem(storageKeys.selectedTenant, tenantId);
        return getRoleForTenant(tenantId);
      },
      getRoleForTenant,
      hasPermission: (permission) =>
        session?.globalRole === "admin" || membershipCan(currentMembership, permission),
      filterByTenant: (items) =>
        currentTenant ? items.filter((item) => item.condominiumId === currentTenant.id) : [],
    }),
    [availableTenants, currentMembership, currentTenant, activeRole, session?.globalRole],
  );

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

export function useTenant() {
  const context = useContext(TenantContext);
  if (!context) throw new Error("useTenant deve ser usado dentro de TenantProvider.");
  return context;
}
