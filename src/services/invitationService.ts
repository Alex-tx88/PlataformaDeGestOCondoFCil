import type { Invite, InviteStatus, Membership } from "../types";

const invitationDuration = 7 * 24 * 60 * 60 * 1000;

export function getInvitationStatus(invite: Invite): InviteStatus {
  if (invite.status === "Aceito" || invite.status === "Cancelado") return invite.status;
  return new Date(invite.expiresAt) <= new Date() ? "Expirado" : "Pendente";
}

export function createInvitation(member: Membership): Invite {
  const createdAt = new Date().toISOString();
  return {
    id: `inv-${crypto.randomUUID()}`,
    condominiumId: member.condominiumId,
    membershipId: member.id,
    recipientName: member.name,
    email: member.email,
    role: member.role,
    initialPermissions: member.permissions || [],
    status: "Pendente",
    createdAt,
    sentAt: createdAt,
    expiresAt: new Date(Date.now() + invitationDuration).toISOString(),
    token: crypto.randomUUID(),
    resendHistory: [],
  };
}

export function resendInvitation(invite: Invite): Invite {
  const now = new Date().toISOString();
  return {
    ...invite,
    status: "Pendente",
    sentAt: now,
    expiresAt: new Date(Date.now() + invitationDuration).toISOString(),
    token: crypto.randomUUID(),
    resendHistory: [...(invite.resendHistory || []), now],
  };
}

export function cancelInvitation(invite: Invite): Invite {
  return { ...invite, status: "Cancelado" };
}
