import { demoIdentities } from "../data/tenantMock";
import type { AuthSession } from "../types";
import { storageKeys, storageService } from "./storageService";

const sessionDuration = 8 * 60 * 60 * 1000;

export const authService = {
  startDemoSession(identityId: string): AuthSession {
    const identity = demoIdentities.find((item) => item.id === identityId);
    if (!identity) throw new Error("Identidade demonstrativa inválida.");
    const session: AuthSession = {
      identityId: identity.id,
      email: identity.email,
      mode: "demo",
      globalRole: identity.globalRole,
      membershipId: identity.primaryMembershipId,
      expiresAt: new Date(Date.now() + sessionDuration).toISOString(),
    };
    storageService.set(storageKeys.session, session);
    return session;
  },
  getSession(): AuthSession | null {
    const session = storageService.get<AuthSession | null>(storageKeys.session, null);
    if (!session || session.mode !== "demo" || new Date(session.expiresAt) <= new Date()) {
      storageService.remove(storageKeys.session);
      return null;
    }
    return session;
  },
  refreshSession(session: AuthSession) {
    const refreshed = {
      ...session,
      expiresAt: new Date(Date.now() + sessionDuration).toISOString(),
    };
    storageService.set(storageKeys.session, refreshed);
    return refreshed;
  },
  logout() {
    storageService.remove(storageKeys.session);
    localStorage.removeItem("condofacil-role");
    localStorage.removeItem("condofacil-credential-id");
  },
};
