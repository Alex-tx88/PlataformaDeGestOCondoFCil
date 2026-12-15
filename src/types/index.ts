export type Role = "sindico" | "porteiro" | "morador" | "admin";
export type PackageStatus = "Aguardando retirada" | "Notificado" | "Retirada" | "Cancelada";
export type RequestStatus =
  | "Aberta"
  | "Em análise"
  | "Em andamento"
  | "Aguardando morador"
  | "Concluída"
  | "Cancelada";

export interface Package {
  id: number;
  condominiumId: string;
  residentId?: string;
  resident: string;
  block: string;
  unit: string;
  carrier: string;
  trackingCode?: string;
  description: string;
  notes?: string;
  receivedAt: string;
  receivedBy: string;
  pickedUpAt?: string;
  pickedUpBy?: string;
  status: PackageStatus;
}

export interface ServiceRequest {
  id: number;
  condominiumId: string;
  residentId?: string;
  title: string;
  description: string;
  category: string;
  openedAt: string;
  owner: string;
  status: RequestStatus;
  comments?: { id: string; author: string; text: string; date: string }[];
}

export interface Notice {
  id: number;
  condominiumId: string;
  title: string;
  description: string;
  category: "Geral" | "Manutenção" | "Segurança" | "Eventos" | "Financeiro" | "Outros";
  priority: "Alta" | "Média" | "Baixa";
  date: string;
  expiresAt?: string;
  audience: string;
  status: "Publicado" | "Agendado" | "Arquivado";
  readBy?: string[];
}

export type CondominiumStatus = "Ativo" | "Pendente" | "Suspenso";
export type InviteStatus = "Pendente" | "Aceito" | "Expirado" | "Cancelado";
export type TenantRole = "Síndico" | "Porteiro" | "Funcionário" | "Morador";

export interface Condominium {
  id: string;
  name: string;
  cnpj: string;
  address: string;
  phone: string;
  units: number;
  plan: "Essencial" | "Profissional" | "Enterprise";
  status: CondominiumStatus;
  createdAt: string;
}

export interface Membership {
  id: string;
  condominiumId: string;
  name: string;
  email: string;
  phone: string;
  role: TenantRole;
  jobTitle?: string;
  block?: string;
  unit?: string;
  relation?: "Proprietário" | "Cônjuge" | "Inquilino" | "Dependente" | "Outro";
  permissions?: string[];
  active: boolean;
  status?: "Aguardando convite" | "Convite enviado" | "Ativo" | "Suspenso" | "Inativo";
  createdAt?: string;
  endedAt?: string;
}

export interface Invite {
  id: string;
  condominiumId: string;
  membershipId: string;
  recipientName: string;
  email: string;
  role: TenantRole;
  status: InviteStatus;
  sentAt: string;
  expiresAt: string;
  token: string;
}

export interface LoginCredential {
  id: string;
  email: string;
  passwordHash: string;
  profile: Role;
  membershipId?: string;
  condominiumId?: string;
}

export interface Block {
  id: string;
  condominiumId: string;
  name: string;
  active: boolean;
}

export interface Unit {
  id: string;
  condominiumId: string;
  blockId: string;
  identifier: string;
  active: boolean;
}

export interface Reservation {
  id: string;
  condominiumId: string;
  residentId: string;
  residentName: string;
  unit: string;
  areaId: string;
  areaName: string;
  date: string;
  startTime: string;
  endTime: string;
  status: "Pendente" | "Aprovada" | "Rejeitada" | "Cancelada";
  requestedAt: string;
}

export interface CommonArea {
  id: string;
  condominiumId: string;
  name: string;
  description: string;
  capacity: number;
  rules: string;
  openingTime: string;
  closingTime: string;
  active: boolean;
  requiresApproval: boolean;
  maxReservationsPerUnit: number;
}

export interface AppNotification {
  id: string;
  condominiumId: string;
  membershipId?: string;
  type: "encomenda" | "reserva" | "comunicado" | "solicitacao" | "convite";
  title: string;
  message: string;
  route: string;
  createdAt: string;
  read: boolean;
}

export interface AuthSession {
  credentialId: string;
  email: string;
  profile: Role;
  membershipId?: string;
  condominiumId?: string;
}
