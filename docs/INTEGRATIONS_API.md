# API de Integrações

Documentação das rotas de integração com sistemas externos (Bling, iFood, etc).

## Visão Geral

O sistema de integrações permite conectar a plataforma com provedores externos para:
- **Bling**: ERP para gestão de pedidos, estoque e notas fiscais
- **iFood**: Marketplace de delivery (food e grocery)

### Autenticação

Todas as rotas requerem:
- Token JWT válido no header `Authorization: Bearer <token>`
- Usuário com role `admin`

### Estados de Integração

| Status | Descrição |
|--------|-----------|
| `ACTIVE` | Integração ativa e operacional |
| `INACTIVE` | Integração desativada manualmente |
| `EXPIRED` | Credenciais/tokens expiraram |
| `ERROR` | Erro na integração |

---

## Tipos TypeScript

```typescript
// Status possíveis de uma integração
type IntegrationStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'ERROR';

// Resposta padrão de integração
interface Integration {
  id: string;
  name: string;
  provider: string;
  status: IntegrationStatus;
  external_id: string | null;
  credentials: Record<string, unknown>; // Valores sensíveis são mascarados
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

// Credenciais específicas do Bling
interface BlingCredentials {
  clientId: string;
  clientSecret: string;
  modules: ('orders' | 'inventory' | 'invoice')[];
  sellerId?: number;      // ID do vendedor (obtido via list-sellers)
  paymentId?: number;     // ID forma de pagamento (obtido via list-payments)
  depositId?: number;     // ID do depósito/estoque (obtido via list-deposits)
}

// Credenciais específicas do iFood
interface IFoodCredentials {
  ifoodId: string;                    // Merchant ID do iFood
  storeType: 'food' | 'grocery';      // Tipo de loja
  useIfoodDelivery?: boolean;         // Usar entrega do iFood
}

// Resposta de autenticação
interface AuthResponse {
  success: boolean;
  metadata?: Record<string, unknown>;
}

// Resposta de status do provider
interface ProviderStatus {
  provider: string;
  is_connected: boolean;
  connection_status?: string;
  configuration: Record<string, unknown>;
}

// Resposta de operação
interface IntegrationRequestResponse {
  success: boolean;
  data?: unknown;
  error?: string;
}
```

---

## Endpoints CRUD

### Criar Integração

```http
POST /companies/:companyId/integrations
```

**Request Body:**
```json
{
  "name": "Integração Bling Principal",
  "provider": "bling",
  "credentials": {
    "clientId": "abc123",
    "clientSecret": "secret456",
    "modules": ["orders", "inventory"]
  },
  "external_id": "bling-store-001"  // opcional
}
```

**Response (201):**
```json
{
  "id": "uuid-da-integracao",
  "name": "Integração Bling Principal",
  "provider": "bling",
  "status": "INACTIVE",
  "external_id": "bling-store-001",
  "is_active": false,
  "created_at": "2024-01-15T10:30:00.000Z"
}
```

**Erros:**
- `400`: `external_id` já existe para este provider
- `404`: Company não encontrada

---

### Listar Integrações

```http
GET /companies/:companyId/integrations
GET /companies/:companyId/integrations?provider=bling
```

**Query Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `provider` | string | Filtrar por provider (opcional) |

**Response (200):**
```json
{
  "integrations": [
    {
      "id": "uuid-1",
      "name": "Bling Principal",
      "provider": "bling",
      "status": "ACTIVE",
      "external_id": null,
      "credentials": {
        "clientId": "abc1****6789",
        "clientSecret": "****",
        "modules": ["orders", "inventory"]
      },
      "is_active": true,
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T12:00:00.000Z"
    }
  ]
}
```

> **Nota:** Credenciais sensíveis são mascaradas na resposta.

---

### Obter Integração

```http
GET /companies/:companyId/integrations/:integrationId
```

**Response (200):**
```json
{
  "id": "uuid-da-integracao",
  "name": "Bling Principal",
  "provider": "bling",
  "status": "ACTIVE",
  "external_id": null,
  "credentials": {
    "clientId": "abc1****6789",
    "clientSecret": "****",
    "modules": ["orders", "inventory"]
  },
  "is_active": true,
  "expires_at": "2024-02-15T10:30:00.000Z",
  "created_at": "2024-01-15T10:30:00.000Z",
  "updated_at": "2024-01-15T12:00:00.000Z"
}
```

**Erros:**
- `404`: Integração não encontrada ou não pertence à company

---

### Atualizar Integração

```http
PUT /companies/:companyId/integrations/:integrationId
```

**Request Body (todos os campos são opcionais):**
```json
{
  "name": "Novo Nome",
  "credentials": {
    "modules": ["orders", "inventory", "invoice"],
    "sellerId": 12345
  },
  "external_id": "novo-external-id",
  "status": "ACTIVE"
}
```

> **Nota:** O campo `credentials` faz merge com as credenciais existentes.

**Response (200):**
```json
{
  "id": "uuid-da-integracao",
  "name": "Novo Nome",
  "provider": "bling",
  "status": "ACTIVE",
  "external_id": "novo-external-id",
  "is_active": true,
  "updated_at": "2024-01-15T14:00:00.000Z"
}
```

**Erros:**
- `400`: `external_id` já em uso por outra integração
- `404`: Integração não encontrada

---

### Deletar Integração

```http
DELETE /companies/:companyId/integrations/:integrationId
```

**Response (204):** Sem conteúdo

> **Nota:** Implementa soft delete (marca como deletado, não remove do banco).

---

## Endpoints de Autenticação OAuth

### Gerar URL de Autorização

Gera a URL para iniciar o fluxo OAuth com o provider (usado principalmente com Bling).

```http
GET /companies/:companyId/integrations/:integrationId/auth-url
```

**Response (200):**
```json
{
  "oauth_url": "https://www.bling.com.br/Api/v3/oauth/authorize?response_type=code&client_id=xxx&state=integration-id"
}
```

**Uso no Frontend:**
```typescript
// Redirecionar usuário para autorização OAuth
const { oauth_url } = await api.get(`/companies/${companyId}/integrations/${integrationId}/auth-url`);
window.location.href = oauth_url;

// O Bling redirecionará de volta para sua callback URL após autorização
```

**Erros:**
- `400`: Provider não suporta OAuth ou credenciais inválidas
- `404`: Integração não encontrada

---

### Autenticar Integração

Executa a autenticação com o provider (troca código OAuth por token, etc).

```http
POST /companies/:companyId/integrations/:integrationId/authenticate
```

**Request Body:** Nenhum

**Response (200):**
```json
{
  "success": true,
  "metadata": {
    "expires_in": 3600,
    "scope": "read write"
  }
}
```

**Erros:**
- `404`: Integração não encontrada
- Retorna `success: false` se autenticação falhar

---

### Verificar Status da Integração

```http
GET /companies/:companyId/integrations/:integrationId/status
```

**Response (200):**
```json
{
  "provider": "bling",
  "is_connected": true,
  "connection_status": "authenticated",
  "configuration": {
    "modules_enabled": ["orders", "inventory"],
    "seller_configured": true,
    "payment_configured": false
  }
}
```

---

## Endpoint de Operações

### Executar Ação no Provider

Executa operações específicas do provider (listar vendedores, produtos, etc).

```http
POST /companies/:companyId/integrations/:integrationId/request
```

**Request Body:**
```json
{
  "action": "list-sellers",
  "params": {
    "page": 1,
    "limit": 50
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "sellers": [
      { "id": 123, "name": "Vendedor 1" },
      { "id": 456, "name": "Vendedor 2" }
    ]
  }
}
```

### Ações Disponíveis - Bling

| Action | Descrição | Params |
|--------|-----------|--------|
| `list-sellers` | Lista vendedores | - |
| `list-payments` | Lista formas de pagamento | - |
| `list-deposits` | Lista depósitos/estoques | - |
| `list-products` | Lista produtos | `{ sku?: string }` |

**Exemplo - Listar Depósitos:**
```typescript
const response = await api.post(
  `/companies/${companyId}/integrations/${integrationId}/request`,
  { action: 'list-deposits' }
);

if (response.success) {
  const deposits = response.data.deposits;
  // [{ id: 1, name: 'Depósito Principal' }, ...]
}
```

---

## Fluxos de Implementação

### Fluxo Completo - Integração Bling

```typescript
// 1. Criar a integração com credenciais do app Bling
const integration = await api.post(`/companies/${companyId}/integrations`, {
  name: 'Minha Integração Bling',
  provider: 'bling',
  credentials: {
    clientId: 'CLIENT_ID_DO_BLING',
    clientSecret: 'CLIENT_SECRET_DO_BLING',
    modules: ['orders', 'inventory']
  }
});

// 2. Obter URL de autorização OAuth
const { oauth_url } = await api.get(
  `/companies/${companyId}/integrations/${integration.id}/auth-url`
);

// 3. Redirecionar usuário para autorizar
window.location.href = oauth_url;

// --- Após callback do OAuth ---

// 4. Autenticar (trocar código por token)
const authResult = await api.post(
  `/companies/${companyId}/integrations/${integration.id}/authenticate`
);

if (authResult.success) {
  // 5. Verificar status
  const status = await api.get(
    `/companies/${companyId}/integrations/${integration.id}/status`
  );

  // 6. Configurar vendedor e pagamento
  const sellers = await api.post(
    `/companies/${companyId}/integrations/${integration.id}/request`,
    { action: 'list-sellers' }
  );

  const payments = await api.post(
    `/companies/${companyId}/integrations/${integration.id}/request`,
    { action: 'list-payments' }
  );

  // 7. Atualizar com configurações selecionadas
  await api.put(`/companies/${companyId}/integrations/${integration.id}`, {
    credentials: {
      sellerId: sellers.data[0].id,
      paymentId: payments.data[0].id
    },
    status: 'ACTIVE'
  });
}
```

### Fluxo Completo - Integração iFood

```typescript
// 1. Criar integração com Merchant ID do iFood
const integration = await api.post(`/companies/${companyId}/integrations`, {
  name: 'Loja iFood',
  provider: 'ifood',
  credentials: {
    ifoodId: 'MERCHANT_ID_DO_IFOOD',
    storeType: 'food',        // ou 'grocery'
    useIfoodDelivery: true
  },
  external_id: 'MERCHANT_ID_DO_IFOOD'
});

// 2. Verificar status de conexão
const status = await api.get(
  `/companies/${companyId}/integrations/${integration.id}/status`
);

// 3. Se conectado, ativar
if (status.is_connected) {
  await api.put(`/companies/${companyId}/integrations/${integration.id}`, {
    status: 'ACTIVE'
  });
}

// iFood usa webhooks - pedidos chegam automaticamente após ativação
```

---

## Tratamento de Erros

### Códigos HTTP

| Código | Significado |
|--------|-------------|
| `200` | Sucesso |
| `201` | Criado com sucesso |
| `204` | Deletado com sucesso |
| `400` | Requisição inválida |
| `401` | Não autenticado |
| `403` | Não autorizado (sem permissão) |
| `404` | Recurso não encontrado |
| `500` | Erro interno do servidor |

### Estrutura de Erro

```json
{
  "statusCode": 400,
  "message": "External ID already exists for this provider",
  "error": "Bad Request"
}
```

### Erros Comuns

| Erro | Causa | Solução |
|------|-------|---------|
| `External ID already exists` | Já existe integração com mesmo external_id para o provider | Usar outro external_id ou atualizar a existente |
| `Integration not found` | ID inválido ou integração deletada | Verificar ID correto |
| `Invalid provider` | Provider não suportado | Usar `bling` ou `ifood` |
| `Company not found` | Company ID inválido | Verificar ID da company |

---

## Exemplos de Código Frontend

### Hook React para Gerenciar Integrações

```typescript
import { useState, useCallback } from 'react';
import { api } from '@/lib/api';

interface Integration {
  id: string;
  name: string;
  provider: string;
  status: 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'ERROR';
  is_active: boolean;
  credentials: Record<string, unknown>;
}

export function useIntegrations(companyId: string) {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchIntegrations = useCallback(async (provider?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = provider ? `?provider=${provider}` : '';
      const response = await api.get(`/companies/${companyId}/integrations${params}`);
      setIntegrations(response.data.integrations);
    } catch (err) {
      setError('Erro ao carregar integrações');
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  const createIntegration = useCallback(async (data: {
    name: string;
    provider: string;
    credentials: Record<string, unknown>;
    external_id?: string;
  }) => {
    setLoading(true);
    try {
      const response = await api.post(`/companies/${companyId}/integrations`, data);
      await fetchIntegrations();
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar integração');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [companyId, fetchIntegrations]);

  const updateIntegration = useCallback(async (
    integrationId: string,
    data: Partial<{
      name: string;
      credentials: Record<string, unknown>;
      external_id: string | null;
      status: string;
    }>
  ) => {
    setLoading(true);
    try {
      const response = await api.put(
        `/companies/${companyId}/integrations/${integrationId}`,
        data
      );
      await fetchIntegrations();
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao atualizar integração');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [companyId, fetchIntegrations]);

  const deleteIntegration = useCallback(async (integrationId: string) => {
    setLoading(true);
    try {
      await api.delete(`/companies/${companyId}/integrations/${integrationId}`);
      await fetchIntegrations();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao deletar integração');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [companyId, fetchIntegrations]);

  const getAuthUrl = useCallback(async (integrationId: string) => {
    const response = await api.get(
      `/companies/${companyId}/integrations/${integrationId}/auth-url`
    );
    return response.data.oauth_url;
  }, [companyId]);

  const authenticate = useCallback(async (integrationId: string) => {
    const response = await api.post(
      `/companies/${companyId}/integrations/${integrationId}/authenticate`
    );
    return response.data;
  }, [companyId]);

  const getStatus = useCallback(async (integrationId: string) => {
    const response = await api.get(
      `/companies/${companyId}/integrations/${integrationId}/status`
    );
    return response.data;
  }, [companyId]);

  const executeRequest = useCallback(async (
    integrationId: string,
    action: string,
    params?: Record<string, unknown>
  ) => {
    const response = await api.post(
      `/companies/${companyId}/integrations/${integrationId}/request`,
      { action, params }
    );
    return response.data;
  }, [companyId]);

  return {
    integrations,
    loading,
    error,
    fetchIntegrations,
    createIntegration,
    updateIntegration,
    deleteIntegration,
    getAuthUrl,
    authenticate,
    getStatus,
    executeRequest,
  };
}
```

### Componente de Configuração Bling

```tsx
import { useState } from 'react';
import { useIntegrations } from '@/hooks/useIntegrations';

interface BlingConfigProps {
  companyId: string;
  integrationId?: string;
}

export function BlingConfig({ companyId, integrationId }: BlingConfigProps) {
  const {
    createIntegration,
    updateIntegration,
    getAuthUrl,
    authenticate,
    executeRequest
  } = useIntegrations(companyId);

  const [step, setStep] = useState(1);
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [modules, setModules] = useState<string[]>(['orders']);
  const [sellers, setSellers] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [selectedSeller, setSelectedSeller] = useState<number | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<number | null>(null);
  const [currentIntegrationId, setCurrentIntegrationId] = useState(integrationId);

  // Step 1: Criar integração com credenciais
  async function handleCreateIntegration() {
    const integration = await createIntegration({
      name: 'Integração Bling',
      provider: 'bling',
      credentials: {
        clientId,
        clientSecret,
        modules,
      },
    });
    setCurrentIntegrationId(integration.id);
    setStep(2);
  }

  // Step 2: Iniciar OAuth
  async function handleStartOAuth() {
    if (!currentIntegrationId) return;
    const url = await getAuthUrl(currentIntegrationId);
    // Salvar estado para retomar após callback
    localStorage.setItem('bling_oauth_integration', currentIntegrationId);
    window.location.href = url;
  }

  // Step 3: Após callback, autenticar
  async function handleAuthenticate() {
    if (!currentIntegrationId) return;
    const result = await authenticate(currentIntegrationId);
    if (result.success) {
      setStep(4);
      await loadConfiguration();
    }
  }

  // Step 4: Carregar configurações disponíveis
  async function loadConfiguration() {
    if (!currentIntegrationId) return;

    const [sellersResult, paymentsResult] = await Promise.all([
      executeRequest(currentIntegrationId, 'list-sellers'),
      executeRequest(currentIntegrationId, 'list-payments'),
    ]);

    if (sellersResult.success) setSellers(sellersResult.data);
    if (paymentsResult.success) setPayments(paymentsResult.data);
  }

  // Step 5: Salvar configuração final
  async function handleSaveConfiguration() {
    if (!currentIntegrationId) return;

    await updateIntegration(currentIntegrationId, {
      credentials: {
        sellerId: selectedSeller,
        paymentId: selectedPayment,
      },
      status: 'ACTIVE',
    });

    setStep(6); // Concluído
  }

  return (
    <div>
      {step === 1 && (
        <div>
          <h2>Configurar Bling - Credenciais</h2>
          <input
            placeholder="Client ID"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
          />
          <input
            type="password"
            placeholder="Client Secret"
            value={clientSecret}
            onChange={(e) => setClientSecret(e.target.value)}
          />
          <div>
            <label>
              <input
                type="checkbox"
                checked={modules.includes('orders')}
                onChange={(e) => {
                  if (e.target.checked) setModules([...modules, 'orders']);
                  else setModules(modules.filter(m => m !== 'orders'));
                }}
              />
              Pedidos
            </label>
            <label>
              <input
                type="checkbox"
                checked={modules.includes('inventory')}
                onChange={(e) => {
                  if (e.target.checked) setModules([...modules, 'inventory']);
                  else setModules(modules.filter(m => m !== 'inventory'));
                }}
              />
              Estoque
            </label>
            <label>
              <input
                type="checkbox"
                checked={modules.includes('invoice')}
                onChange={(e) => {
                  if (e.target.checked) setModules([...modules, 'invoice']);
                  else setModules(modules.filter(m => m !== 'invoice'));
                }}
              />
              Notas Fiscais
            </label>
          </div>
          <button onClick={handleCreateIntegration}>Continuar</button>
        </div>
      )}

      {step === 2 && (
        <div>
          <h2>Autorizar no Bling</h2>
          <p>Clique para autorizar o acesso ao Bling:</p>
          <button onClick={handleStartOAuth}>Autorizar</button>
        </div>
      )}

      {step === 3 && (
        <div>
          <h2>Concluir Autenticação</h2>
          <button onClick={handleAuthenticate}>Autenticar</button>
        </div>
      )}

      {step === 4 && (
        <div>
          <h2>Configurar Integração</h2>
          <div>
            <label>Vendedor:</label>
            <select
              value={selectedSeller || ''}
              onChange={(e) => setSelectedSeller(Number(e.target.value))}
            >
              <option value="">Selecione...</option>
              {sellers.map((s: any) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Forma de Pagamento:</label>
            <select
              value={selectedPayment || ''}
              onChange={(e) => setSelectedPayment(Number(e.target.value))}
            >
              <option value="">Selecione...</option>
              {payments.map((p: any) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <button onClick={handleSaveConfiguration}>Ativar Integração</button>
        </div>
      )}

      {step === 6 && (
        <div>
          <h2>Integração Ativa!</h2>
          <p>Sua integração com o Bling está configurada e ativa.</p>
        </div>
      )}
    </div>
  );
}
```

---

## Resumo das Rotas

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/companies/:id/integrations` | Criar integração |
| `GET` | `/companies/:id/integrations` | Listar integrações |
| `GET` | `/companies/:id/integrations/:integrationId` | Obter integração |
| `PUT` | `/companies/:id/integrations/:integrationId` | Atualizar integração |
| `DELETE` | `/companies/:id/integrations/:integrationId` | Deletar integração |
| `GET` | `/companies/:id/integrations/:integrationId/auth-url` | Gerar URL OAuth |
| `POST` | `/companies/:id/integrations/:integrationId/authenticate` | Autenticar |
| `GET` | `/companies/:id/integrations/:integrationId/status` | Status da conexão |
| `POST` | `/companies/:id/integrations/:integrationId/request` | Executar ação |
