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
