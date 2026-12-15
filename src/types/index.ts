export type Role = "sindico" | "porteiro" | "morador" | "admin";
export type PackageStatus = "Aguardando retirada" | "Entregue";
export type RequestStatus = "Aberta" | "Em andamento" | "Concluída";

export interface Package {
  id: number;
  resident: string;
  unit: string;
  description: string;
  notes?: string;
  receivedAt: string;
  status: PackageStatus;
}

export interface ServiceRequest {
  id: number;
  title: string;
  description: string;
  category: string;
  openedAt: string;
  owner: string;
  status: RequestStatus;
}

export interface Notice {
  id: number;
  title: string;
  description: string;
  priority: "Alta" | "Média" | "Baixa";
  date: string;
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
  relation?: "Proprietário" | "Inquilino" | "Dependente";
  permissions?: string[];
  active: boolean;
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
  password: string;
  profile: Role;
  membershipId?: string;
  condominiumId?: string;
}
