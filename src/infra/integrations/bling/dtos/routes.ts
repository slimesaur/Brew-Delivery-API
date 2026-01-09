export const Routes = {
  AUTH_AUTHORIZE:
    '/Api/v3/oauth/authorize?response_type=code&client_id=$clientId&state=$metaId',
  AUTH_TOKEN: '/Api/v3/oauth/token',
  VENDORS: '/Api/v3/vendedores',
  PAYMENT_FORMS: '/Api/v3/formas-pagamentos',
  DEPOSITS: '/Api/v3/depositos',
  PRODUCTS: '/Api/v3/produtos',
  STOCK_BALANCE: '/Api/v3/estoques/saldos',
  STOCK_BALANCE_BY_PRODUCT: '/Api/v3/estoques/saldos/$productId',
  STOCK_BALANCE_BY_PRODUCT_AND_DEPOSIT:
    '/Api/v3/estoques/saldos/$productId/$depositId',
  STOCK_MOVEMENT: '/Api/v3/estoque',
  ORDERS: '/Api/v3/pedidos/vendas',
  GET_ORDER: '/Api/v3/pedidos/vendas/$idPedidoVenda',
  LAUNCH_ACCOUNTS: '/Api/v3/pedidos/vendas/$idPedidoVenda/lancar-contas',
  LAUNCH_INVOICE: '/Api/v3/pedidos/vendas/$idPedidoVenda/gerar-nfce',
  LAUNCH_STOCK: '/Api/v3/pedidos/vendas/$idPedidoVenda/lancar-estoque',
  GET_NFCE: '/Api/v3/nfce/$nfceId',
  SEND_NFCE: '/Api/v3/nfce/$nfceId/enviar',
  CONTACTS: '/Api/v3/contatos',
};

export type RouteKeys = keyof typeof Routes;

export interface RouteValues extends Record<RouteKeys, any> {
  AUTH_AUTHORIZE: { clientId: string; metaId: string };
  AUTH_TOKEN: {};
  VENDORS: {};
  PAYMENT_FORMS: {};
  DEPOSITS: {};
  PRODUCTS: {};
  STOCK_BALANCE: {};
  STOCK_BALANCE_BY_PRODUCT: { productId: string | number };
  STOCK_BALANCE_BY_PRODUCT_AND_DEPOSIT: {
    productId: string | number;
    depositId: string | number;
  };
  STOCK_MOVEMENT: {};
  ORDERS: {};
  GET_ORDER: { idPedidoVenda: string | number };
  LAUNCH_ACCOUNTS: { idPedidoVenda: string | number };
  LAUNCH_INVOICE: { idPedidoVenda: string | number };
  LAUNCH_STOCK: { idPedidoVenda: string | number };
  GET_NFCE: { nfceId: string | number };
  SEND_NFCE: { nfceId: string | number };
  CONTACTS: {};
}
