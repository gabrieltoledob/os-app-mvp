export type OsStatus = 'pendente' | 'em_atendimento' | 'finalizada';

export type OsPhoto = {
  id: string;
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
};

export type OsProduto = {
  id: string;
  nome: string;
  marca: string;
  peso: string;
  barcode: string;
  fotos: OsPhoto[];
};

export type OrdemServico = {
  id: string;
  numero: string;
  titulo: string;
  descricao: string;
  produtos: OsProduto[];
  status: OsStatus;
  createdAt: string;
  updatedAt: string;
  pendingSync: boolean;
};

export type Product = {
  id: string;
  barcode: string;       // chave principal de busca
  nome: string;
  produtoNome: string;
  marca?: string;
  peso?: string;
  categoria?: string;
  fonte?: 'local' | 'backend' | 'open_food_facts' | 'gs1';
  confianca?: number;
  createdAt: string;
  updatedAt: string;
};