interface EstoqueOperacao {
  operacao: 'S' | 'E'; // S = Saída, E = Entrada
  quantidade: number;
  preco?: number;
  observacoes?: string;
  deposito: { id: number };
  produto: { id: number; codigo?: string };
}

interface ProdutoEstoque {
  id?: number;
  codigo?: string;
  nome?: string;
}

interface DepositoEstoque {
  id: number;
  nome?: string;
}

export interface LancamentoEstoque {
  produto: ProdutoEstoque;
  deposito: DepositoEstoque;
  operacao: EstoqueOperacao;
  numeroDocumento?: string;
  dataMovimentacao?: string; // "2023-01-12"
}

export interface BlingEstoqueRequest {
  lancamentos: LancamentoEstoque[];
}

export interface BlingEstoqueResponse {
  id: number;
  status: 'success' | 'error';
  message?: string;
}

export type { EstoqueOperacao, ProdutoEstoque, DepositoEstoque };
