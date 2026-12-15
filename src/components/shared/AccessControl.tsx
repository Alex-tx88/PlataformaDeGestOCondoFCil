import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { Card } from "../ui";
import { useAuth } from "../../contexts/AuthContext";
import { useTenant } from "../../contexts/TenantContext";
import type { Permission, Role } from "../../types";

export function RequireAccess({
  roles,
  permission,
  children,
}: {
  roles?: Role[];
  permission?: Permission;
  children: ReactNode;
}) {
  const { session, loading } = useAuth();
  const { activeRole, currentMembership, hasPermission } = useTenant();
  if (loading) return <div className="p-8 text-sm text-slate-500">Validando acesso...</div>;
  if (!session) return <Navigate to="/" replace />;
  if (session.globalRole !== "admin" && !currentMembership) return <Navigate to="/" replace />;
  if (roles && (!activeRole || !roles.includes(activeRole))) return <AccessDenied />;
  if (permission && !hasPermission(permission)) return <AccessDenied />;
  return children;
}

export function PermissionGate({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { hasPermission } = useTenant();
  return hasPermission(permission) ? children : fallback;
}

export function AccessDenied() {
  return (
    <Card className="p-8 text-center">
      <h2 className="text-xl font-bold">Acesso não autorizado</h2>
      <p className="mt-2 text-sm text-slate-500">
        O vínculo ativo não possui papel ou permissão para esta funcionalidade.
      </p>
    </Card>
  );
}
