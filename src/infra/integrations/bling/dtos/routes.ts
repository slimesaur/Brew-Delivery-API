export const Routes = {
  AUTH_AUTHORIZE:
    '`/Api/v3/oauth/authorize?response_type=code&client_id=$clientId]&state=$metaId',
  AUTH_TOKEN: '`/Api/v3/oauth/token',
};

export type RouteKeys = keyof typeof Routes;

export interface RouteValues extends Record<RouteKeys, any> {
  AUTH_AUTHORIZE: { clientId: string; metaId: string };
  AUTH_TOKEN: {};
}
