interface Contato {
  id: number;
  tipoPessoa?: 'F' | 'J' | 'E'; // fisica, juridica, empresa
  numeroDocumento?: string;
}

interface Loja {
  id: number;
}

interface Desconto {
  valor: number; // float
  unidade?: 'REAL' | 'PERCENTUAL';
}

interface Categoria {
  id: number;
}

interface Tributacao {
  totalICMS: number; // float
  totalIPI: number; // float
}

interface Produto {
  id: number;
}

interface Comissao {
  base: number; // float
  aliquota: number; // float
  valor: number; // float
}

interface Item {
  codigo?: string;
  unidade?: string;
  quantidade: number; // float
  desconto?: number; // float
  valor: number; // float valor unitario. ex = 4,9 (valor + 2% de desconto)
  aliquotaIPI?: number; // float
  descricao: string;
  descricaoDetalhada?: string;
  produto?: Produto;
  comissao?: Comissao;
}

interface FormaPagamento {
  id: number;
}

interface Parcela {
  id?: number;
  dataVencimento: string; // "2023-01-12"
  valor: number; // float
  observacoes?: string;
  formaPagamento: FormaPagamento;
}

const enum FretePorConta {
  CIF = 0, // 0 Contratação do Frete por conta do Remetente (CIF)
  FOB = 1, // 1 Contratação do Frete por conta do Destinatário (FOB)
  TERCEIROS = 2, // 2 Contratação do Frete por conta de Terceiros
  PROPRIO_REMETENTE = 3, // 3 Transporte Próprio por conta do Remetente
  PROPRIO_DESTINATARIO = 4, // 4 Transporte Próprio por conta do Destinatário
  SEM_TRANSPORTE = 9, // 9 Sem Ocorrência de Transporte.
}

type FretePorContaType = (typeof FretePorConta)[keyof typeof FretePorConta];

interface Transporte {
  fretePorConta?: FretePorContaType;
  frete?: number; // float
  quantidadeVolumes: number;
  pesoBruto?: number; // float
  prazoEntrega?: number;
  contato?: { id?: number; name: string };
  etiqueta?: {
    nome?: string;
    endereco?: string;
    numero?: string;
    complemento?: string;
    municipio?: string;
    uf?: string;
    cep?: string;
    bairro?: string;
    nomePais?: string;
  };
  volumes?: Array<{
    id: number;
    servico: string;
    codigoRastreamento?: string;
  }>;
}

interface Vendedor {
  id: number;
}

interface Intermediador {
  cnpj?: string;
  nomeUsuario?: string;
}

interface Taxas {
  taxaComissao?: number; // float
  custoFrete?: number; // float
  valorBase?: number; // float
}

interface Pedido {
  numero?: number;
  numeroLoja?: string;
  data: string; // "2023-01-12"
  dataSaida: string; // "2023-01-12"
  dataPrevista: string; // "2023-01-12"
  contato: Contato;
  loja?: Loja;
  numeroPedidoCompra: string;
  outrasDespes?: number; // float
  observacoes?: string;
  observacoesInternas?: string;
  desconto?: Desconto;
  categoria?: Categoria;
  tributacao?: Tributacao;
  itens: Item[];
  parcelas: Parcela[];
  transporte?: Transporte;
  vendedor?: Vendedor;
  intermediador?: Intermediador;
  taxass?: Taxas;
}

export type { Pedido, FretePorConta };
