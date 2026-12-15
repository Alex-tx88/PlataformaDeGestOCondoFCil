import type { Notice, Package, ServiceRequest } from "../types";

export const initialPackages: Package[] = [
  {
    id: 1048,
    resident: "Mariana Costa",
    unit: "804 - B",
    description: "Caixa média • Mercado Livre",
    receivedAt: "18/06/2025 14:32",
    status: "Aguardando retirada",
  },
  {
    id: 1047,
    resident: "Rafael Lima",
    unit: "302 - A",
    description: "Envelope • Correios",
    receivedAt: "18/06/2025 11:05",
    status: "Aguardando retirada",
  },
  {
    id: 1046,
    resident: "Beatriz Alves",
    unit: "1102 - C",
    description: "Caixa pequena • Amazon",
    receivedAt: "18/06/2025 09:18",
    status: "Entregue",
  },
  {
    id: 1045,
    resident: "Carlos Nunes",
    unit: "506 - B",
    description: "Pacote • Shopee",
    receivedAt: "17/06/2025 17:42",
    status: "Aguardando retirada",
  },
  {
    id: 1044,
    resident: "Ana Martins",
    unit: "201 - A",
    description: "Caixa grande • Tok&Stok",
    receivedAt: "17/06/2025 15:10",
    status: "Entregue",
  },
];

export const initialRequests: ServiceRequest[] = [
  {
    id: 221,
    title: "Lâmpada queimada no corredor",
    description: "Iluminação do 8º andar precisa de troca.",
    category: "Manutenção",
    openedAt: "17/06/2025",
    owner: "Equipe de manutenção",
    status: "Em andamento",
  },
  {
    id: 220,
    title: "Vazamento na garagem",
    description: "Pequeno vazamento próximo à vaga 42.",
    category: "Problemas estruturais",
    openedAt: "16/06/2025",
    owner: "Roberto Almeida",
    status: "Aberta",
  },
  {
    id: 218,
    title: "Limpeza do salão",
    description: "Solicitação após evento do fim de semana.",
    category: "Limpeza",
    openedAt: "14/06/2025",
    owner: "Equipe de limpeza",
    status: "Concluída",
  },
];

export const initialNotices: Notice[] = [
  {
    id: 1,
    title: "Manutenção preventiva dos elevadores",
    description:
      "Na quinta-feira, das 9h às 12h, os elevadores sociais passarão por manutenção preventiva.",
    priority: "Alta",
    date: "18/06/2025",
  },
  {
    id: 2,
    title: "Assembleia geral ordinária",
    description:
      "Convidamos todos os moradores para a assembleia no salão de festas, dia 25/06 às 19h.",
    priority: "Média",
    date: "16/06/2025",
  },
  {
    id: 3,
    title: "Novo horário da academia",
    description: "A academia passa a funcionar diariamente das 5h às 23h.",
    priority: "Baixa",
    date: "12/06/2025",
  },
];

export const roleLabels = {
  sindico: "Síndico",
  porteiro: "Porteiro",
  morador: "Morador",
  admin: "Administrador da plataforma",
};
