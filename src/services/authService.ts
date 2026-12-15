import { initialCredentials } from "../data/tenantMock";
import type { AuthSession, LoginCredential, Role } from "../types";
import { storageKeys, storageService } from "./storageService";

type LegacyCredential = Omit<LoginCredential, "passwordHash"> & {
  passwordHash?: string;
  password?: string;
};

export async function hashPassword(password: string) {
  const data = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function getSanitizedCredentials() {
  const stored = storageService.get<LegacyCredential[]>(
    storageKeys.credentials,
    initialCredentials,
  );
  const sanitized = await Promise.all(
    stored.map(async ({ password, ...credential }) => ({
      ...credential,
      passwordHash: credential.passwordHash || (password ? await hashPassword(password) : ""),
    })),
  );
  storageService.set(storageKeys.credentials, sanitized);
  return sanitized as LoginCredential[];
}

export const authService = {
  async login(email: string, password: string, profile: Role): Promise<AuthSession> {
    const credentials = await getSanitizedCredentials();
    const passwordHash = await hashPassword(password);
    const credential = credentials.find(
      (item) =>
        item.email.toLowerCase() === email.trim().toLowerCase() &&
        item.passwordHash === passwordHash &&
        item.profile === profile,
    );
    if (!credential) throw new Error("E-mail, senha ou perfil de acesso inválido.");
    const session = {
      credentialId: credential.id,
      email: credential.email,
      profile,
      membershipId: credential.membershipId,
      condominiumId: credential.condominiumId,
    };
    storageService.set(storageKeys.session, session);
    return session;
  },
  logout() {
    storageService.remove(storageKeys.session);
    localStorage.removeItem("condofacil-role");
    localStorage.removeItem("condofacil-credential-id");
  },
  getSession() {
    const session = storageService.get<AuthSession | null>(storageKeys.session, null);
    if (!session || session.membershipId) return session;
    const credentials = storageService.get<LegacyCredential[]>(
      storageKeys.credentials,
      initialCredentials,
    );
    const credential = credentials.find((item) => item.id === session.credentialId);
    return credential
      ? {
          ...session,
          membershipId: credential.membershipId,
          condominiumId: credential.condominiumId,
        }
      : session;
  },
  async setPassword(input: Omit<LoginCredential, "passwordHash">, password: string) {
    const credentials = await getSanitizedCredentials();
    const next = [
      ...credentials.filter((item) => item.membershipId !== input.membershipId),
      { ...input, passwordHash: await hashPassword(password) },
    ];
    storageService.set(storageKeys.credentials, next);
  },
  migrateLegacyCredentials: getSanitizedCredentials,
};
