interface EnderecoDado {
  endereco?: string;
  cep?: string;
  bairro?: string;
  municipio?: string;
  uf?: string;
  numero?: string;
  complemento?: string;
}

interface Enderecos {
  geral?: EnderecoDado;
  cobranca?: EnderecoDado;
}

interface Vendedor {
  id: number;
}

interface DadosAdicionais {
  dataNascimento?: string;
  sexo?: 'M' | 'F';
  naturalidade?: string;
}

interface Financeiro {
  limiteCredito?: number;
  condicaoPagamento?: string;
  categoria?: {
    id: number;
  };
}

interface Pais {
  nome?: string;
}

interface TipoContato {
  id: number;
  descricao?: string;
}

interface PessoaContato {
  id: number;
  descricao?: string;
}

enum IndicadorIe {
  ContriibuinteICMS = 1,
  ContribuinteIsento = 2,
  NaoContribuinte = 9,
}

type IndicadorIeType = (typeof IndicadorIe)[keyof typeof IndicadorIe];

interface Contato {
  nome?: string;
  codigo?: string;
  situacao?: string;
  numeroDocumento?: string;
  telefone?: string;
  celular?: string;
  fantasia?: string;
  tipo?: 'F' | 'J' | 'E'; // fisica, juridica, empresa
  indicadorIe?: IndicadorIeType;
  ie?: string;
  rg?: string;
  inscricaoMunicipal?: string;
  orgaoEmissor?: string;
  email?: string;
  endereco?: Enderecos;
  vendedor?: Vendedor;
  dadosAdicionais?: DadosAdicionais;
  financeiro?: Financeiro;
  pais?: Pais;
  tiposContato?: TipoContato[];
  pessoasContato?: PessoaContato[];
}

export type { Contato, IndicadorIe };
