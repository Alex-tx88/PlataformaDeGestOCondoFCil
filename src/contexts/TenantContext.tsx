import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import useTenantData from "../hooks/useTenantData";
import type { Condominium, Membership } from "../types";
import { useAuth } from "./AuthContext";
import { storageKeys } from "../services/storageService";

interface TenantContextValue {
  currentTenant: Condominium | null;
  availableTenants: Condominium[];
  currentMembership: Membership | null;
  selectTenant: (tenantId: string) => void;
  hasPermission: (permission: string) => boolean;
  filterByTenant: <T extends { condominiumId: string }>(items: T[]) => T[];
}

const TenantContext = createContext<TenantContextValue | null>(null);

export function TenantProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const { condominiums, memberships } = useTenantData();
  const [selectedTenantId, setSelectedTenantId] = useState(
    () => localStorage.getItem(storageKeys.selectedTenant) || "",
  );

  const primaryMembership = memberships.find((item) => item.id === session?.membershipId);
  const userMemberships = session
    ? memberships.filter(
        (item) =>
          item.id === primaryMembership?.id ||
          (!!primaryMembership &&
            item.email.toLowerCase() === primaryMembership.email.toLowerCase()),
      )
    : [];
  const availableTenants =
    session?.profile === "admin"
      ? condominiums
      : condominiums.filter((tenant) =>
          userMemberships.some((membership) => membership.condominiumId === tenant.id),
        );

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
    userMemberships.find((item) => item.condominiumId === currentTenant?.id) || null;

  const value = useMemo<TenantContextValue>(
    () => ({
      currentTenant,
      availableTenants,
      currentMembership,
      selectTenant: (tenantId) => {
        if (!availableTenants.some((tenant) => tenant.id === tenantId)) return;
        setSelectedTenantId(tenantId);
        localStorage.setItem(storageKeys.selectedTenant, tenantId);
      },
      hasPermission: (permission) =>
        session?.profile === "admin" ||
        currentMembership?.role === "Síndico" ||
        !!currentMembership?.permissions?.includes(permission),
      filterByTenant: (items) =>
        currentTenant ? items.filter((item) => item.condominiumId === currentTenant.id) : [],
    }),
    [availableTenants, currentMembership, currentTenant, session?.profile],
  );

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

export function useTenant() {
  const context = useContext(TenantContext);
  if (!context) throw new Error("useTenant deve ser usado dentro de TenantProvider.");
  return context;
}
