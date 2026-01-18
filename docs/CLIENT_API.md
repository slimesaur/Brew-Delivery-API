# API do Cliente (User)

Documentação de todas as rotas disponíveis para o cliente final (user) da aplicação.

## Sumário

- [Autenticação](#autenticação)
- [Gestão de Conta](#gestão-de-conta)
- [Menu](#menu)
  - [Identificar Menu](#identificar-menu)
  - [Buscar Empresas Próximas](#buscar-empresas-próximas)
  - [Listar Produtos](#listar-produtos-de-uma-empresa)
  - [Listar Categorias](#listar-categorias)
  - [Listar Banners](#listar-banners)
- [Pedidos](#pedidos)
- [Códigos de Erro](#códigos-de-erro)
- [Fluxo de Autenticação](#fluxo-de-autenticação-recomendado)
- [Exemplos de Uso](#exemplos-de-uso)

---

## Autenticação

A API utiliza JWT (JSON Web Token) para autenticação. Após o login, você receberá:
- `access_token`: Token de acesso (curta duração)
- `refresh_token`: Token para renovação (longa duração)

### Usando o Token

Inclua o token no header `Authorization` das requisições protegidas:

```http
Authorization: Bearer <access_token>
```

---

## Gestão de Conta

### Criar Conta (Registro)

Cria uma nova conta de usuário.

```http
POST /accounts
```

**Autenticação:** Pública

**Body:**

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `name` | string | Sim | Nome completo |
| `email` | string | Sim | Email válido |
| `password` | string | Sim | Senha |
| `phone` | string | Sim | Telefone |
| `document` | string | Sim | CPF/CNPJ |
| `company_id` | string | Não | ID da empresa (opcional) |

**Exemplo de Request:**

```json
{
  "name": "João Silva",
  "email": "joao@email.com",
  "password": "senha123",
  "phone": "11999999999",
  "document": "12345678900"
}
```

**Exemplo de Response (201):**

```json
{
  "id": "uuid-do-usuario",
  "name": "João Silva",
  "email": "joao@email.com",
  "phone": "11999999999",
  "document": "12345678900"
}
```

---

### Login com Senha

Autentica o usuário com email e senha.

```http
POST /sessions/password
```

**Autenticação:** Pública

**Body:**

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `email` | string | Sim | Email cadastrado |
| `password` | string | Sim | Senha |

**Exemplo de Request:**

```json
{
  "email": "joao@email.com",
  "password": "senha123"
}
```

**Exemplo de Response (200):**

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-do-usuario",
    "name": "João Silva",
    "email": "joao@email.com"
  }
}
```

---

### Solicitar Código de Autenticação

Solicita um código de autenticação via email ou SMS.

```http
POST /sessions/request-code
```

**Autenticação:** Pública

**Body:**

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `email` | string | Sim | Email cadastrado |
| `mode` | string | Sim | Modo de envio: `email` ou `sms` |

**Exemplo de Request:**

```json
{
  "email": "joao@email.com",
  "mode": "email"
}
```

**Response (200):** Sem conteúdo (código enviado com sucesso)

---

### Login com Código

Autentica o usuário com o código recebido.

```http
POST /sessions/code
```

**Autenticação:** Pública

**Body:**

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `email` | string | Sim | Email cadastrado |
| `code` | string | Sim | Código recebido |

**Exemplo de Request:**

```json
{
  "email": "joao@email.com",
  "code": "123456"
}
```

**Exemplo de Response (200):**

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-do-usuario",
    "name": "João Silva",
    "email": "joao@email.com"
  }
}
```

---

### Renovar Token (Refresh)

Renova os tokens de acesso usando o refresh token.

```http
POST /sessions/refresh-token
```

**Autenticação:** Pública

**Body:**

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `access_token` | string | Sim | Token de acesso atual (pode estar expirado) |
| `refresh_token` | string | Sim | Token de renovação válido |

**Exemplo de Request:**

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Exemplo de Response (200):**

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-do-usuario",
    "name": "João Silva",
    "email": "joao@email.com"
  }
}
```

---

### Editar Perfil

Atualiza os dados do próprio perfil.

```http
PATCH /accounts/:id
```

**Autenticação:** JWT (Bearer Token)

**Parâmetros de URL:**

| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `id` | string | ID do usuário (deve ser o próprio usuário) |

**Body (todos os campos são opcionais):**

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `name` | string | Nome completo |
| `email` | string | Email válido |
| `password` | string | Nova senha |
| `phone` | string | Telefone |
| `document` | string | CPF/CNPJ |

**Exemplo de Request:**

```json
{
  "name": "João da Silva",
  "phone": "11988888888"
}
```

**Exemplo de Response (200):**

```json
{
  "id": "uuid-do-usuario",
  "name": "João da Silva",
  "email": "joao@email.com",
  "phone": "11988888888",
  "document": "12345678900"
}
```

---

## Menu

### Formato de Resposta do Menu

O endpoint `/menu/identify` retorna dados em formato **snake_case** padronizado:

```typescript
interface MenuResponse {
  menu_id: string;              // ID único do menu
  domain: string | null;        // Domínio customizado
  slug: string;                 // Slug identificador
  theme: MenuTheme;             // Configurações de tema (camelCase interno)
  multi_store_enabled: boolean; // Modo multi-loja habilitado
  company_id: string | null;    // ID da empresa (null = menu global)
  logo_url: string | null;      // URL do logo principal
  small_logo_url: string | null;// URL do logo reduzido
  favicon_url: string | null;   // URL do favicon
}

interface MenuTheme {
  name?: string;
  primaryColor?: string;
  secondaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  contactPhone?: string;
  contactEmail?: string;
  contactWhatsapp?: string;
  description?: string;
}
```

---

### Identificar Menu

Identifica a configuração do menu baseado no domínio ou slug. Retorna o merge automático entre as configurações da empresa e as configurações globais.

```http
GET /menu/identify
```

**Autenticação:** Pública

**Query Parameters:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| `slug` | string | Não* | Slug do menu |
| `domain` | string | Não* | Domínio customizado |
| `company_id` | string | Não* | ID da empresa |

*Pelo menos um dos parâmetros deve ser fornecido, ou o header `Origin` será usado.

**Prioridade de busca:** `company_id` > `slug` > `domain` > `Origin` header

**Headers (opcional):**

| Header | Descrição |
|--------|-----------|
| `Origin` | URL de origem (usado como fallback para identificação) |

**Exemplos de Request:**

```http
GET /menu/identify?slug=minha-loja
```

```http
GET /menu/identify?company_id=uuid-da-empresa
```

**Exemplo de Response (200):**

```json
{
  "menu_id": "uuid-do-menu",
  "domain": "minhaloja.com.br",
  "slug": "minha-loja",
  "theme": {
    "name": "Minha Loja",
    "primaryColor": "#FF5722",
    "secondaryColor": "#FFC107",
    "backgroundColor": "#FFFFFF",
    "textColor": "#212121",
    "contactPhone": "11999999999",
    "contactEmail": "contato@minhaloja.com.br",
    "contactWhatsapp": "5511999999999",
    "description": "A melhor loja da região"
  },
  "multi_store_enabled": true,
  "company_id": "uuid-da-empresa",
  "logo_url": "https://cdn.example.com/logo.png",
  "small_logo_url": "https://cdn.example.com/logo-small.png",
  "favicon_url": "https://cdn.example.com/favicon.ico"
}
```

> **Nota:** Este endpoint faz merge automático das configurações da empresa com as configurações globais. Valores da empresa têm prioridade e sobrescrevem os valores globais (theme, logo, favicon, etc).

---

### Buscar Empresas Próximas

Busca empresas (restaurantes/lojas) próximas à localização informada.

```http
GET /menu/companies
```

**Autenticação:** Pública

**Query Parameters:**

| Parâmetro | Tipo | Obrigatório | Default | Descrição |
|-----------|------|-------------|---------|-----------|
| `latitude` | number | Sim | - | Latitude da localização |
| `longitude` | number | Sim | - | Longitude da localização |
| `radius` | number | Não | 10 | Raio de busca em km |
| `filter_open_now` | boolean | Não | false | Filtrar apenas empresas abertas |
| `timezone` | string | Não | America/Sao_Paulo | Timezone para verificar horário |

**Exemplo de Request:**

```http
GET /menu/companies?latitude=-23.5505&longitude=-46.6333&radius=5&filter_open_now=true
```

**Exemplo de Response (200):**

```json
[
  {
    "id": "uuid-da-empresa",
    "name": "Restaurante Exemplo",
    "shortName": "Exemplo",
    "address": "Rua das Flores",
    "addressNumber": "123",
    "neighborhood": "Centro",
    "city": "São Paulo",
    "state": "SP",
    "postalCode": "01234-567",
    "latitude": -23.5505,
    "longitude": -46.6333,
    "isOpen": true,
    "isCurrentlyOpen": true,
    "operatingHours": {
      "monday": { "open": "08:00", "close": "22:00" },
      "tuesday": { "open": "08:00", "close": "22:00" },
      "wednesday": { "open": "08:00", "close": "22:00" },
      "thursday": { "open": "08:00", "close": "22:00" },
      "friday": { "open": "08:00", "close": "23:00" },
      "saturday": { "open": "10:00", "close": "23:00" },
      "sunday": { "open": "10:00", "close": "20:00" }
    },
    "paymentSettings": {
      "acceptsCash": true,
      "acceptsCard": true,
      "acceptsPix": true,
      "minimumOrderValue": 20.00
    }
  }
]
```

---

### Listar Produtos de uma Empresa

Retorna os produtos disponíveis de uma empresa específica.

```http
GET /menu/:companyId/products
```

**Autenticação:** Pública

**Parâmetros de URL:**

| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `companyId` | string | ID da empresa |

**Query Parameters:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| `categoryId` | string | Não | Filtrar por categoria |

**Exemplo de Request:**

```http
GET /menu/uuid-da-empresa/products?categoryId=uuid-da-categoria
```

**Exemplo de Response (200):**

```json
[
  {
    "id": "uuid-do-produto",
    "name": "Pizza Margherita",
    "description": "Molho de tomate, mozzarella e manjericão fresco",
    "sku": "PIZ001",
    "price": 45.90,
    "standardPrice": 49.90,
    "sequence": 1,
    "categoryId": "uuid-da-categoria",
    "imageUrl": "https://cdn.example.com/produtos/pizza-margherita.jpg"
  },
  {
    "id": "uuid-do-produto-2",
    "name": "Pizza Calabresa",
    "description": "Molho de tomate, mozzarella e calabresa fatiada",
    "sku": "PIZ002",
    "price": 42.90,
    "standardPrice": 42.90,
    "sequence": 2,
    "categoryId": "uuid-da-categoria",
    "imageUrl": "https://cdn.example.com/produtos/pizza-calabresa.jpg"
  }
]
```

---

### Listar Categorias

Retorna todas as categorias disponíveis no menu.

```http
GET /menu/categories
```

**Autenticação:** Pública

**Exemplo de Response (200):**

```json
[
  {
    "id": "uuid-da-categoria",
    "name": "Pizzas",
    "description": "Nossas deliciosas pizzas artesanais",
    "sequence": 1,
    "parentId": null,
    "imageUrl": "https://cdn.example.com/categorias/pizzas.jpg",
    "selectedImageUrl": "https://cdn.example.com/categorias/pizzas-selected.jpg"
  },
  {
    "id": "uuid-da-categoria-2",
    "name": "Bebidas",
    "description": "Refrigerantes, sucos e cervejas",
    "sequence": 2,
    "parentId": null,
    "imageUrl": "https://cdn.example.com/categorias/bebidas.jpg",
    "selectedImageUrl": "https://cdn.example.com/categorias/bebidas-selected.jpg"
  },
  {
    "id": "uuid-da-subcategoria",
    "name": "Refrigerantes",
    "description": "Coca-Cola, Guaraná, Fanta e mais",
    "sequence": 1,
    "parentId": "uuid-da-categoria-2",
    "imageUrl": null,
    "selectedImageUrl": null
  }
]
```

---

### Listar Banners

Retorna os banners promocionais ativos.

```http
GET /menu/banners
```

**Autenticação:** Pública

**Exemplo de Response (200):**

```json
[
  {
    "id": "uuid-do-banner",
    "name": "Promoção de Verão",
    "sequence": 1,
    "categoryId": "uuid-da-categoria",
    "subCategoryId": null,
    "attachmentId": "uuid-do-attachment"
  },
  {
    "id": "uuid-do-banner-2",
    "name": "Frete Grátis",
    "sequence": 2,
    "categoryId": null,
    "subCategoryId": null,
    "attachmentId": "uuid-do-attachment-2"
  }
]
```

---

## Pedidos

### Cotar Pedido

Simula um pedido e calcula valores (subtotal, descontos, frete, total).

```http
POST /orders-quote
```

**Autenticação:** Pública (pode incluir token para associar ao cliente)

**Body:**

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `company_id` | string | Não | ID da empresa |
| `client_id` | string | Não | ID do cliente |
| `latitude` | number | Não | Latitude de entrega |
| `longitude` | number | Não | Longitude de entrega |
| `delivery_address` | string | Não | Endereço de entrega |
| `delivery_number` | string | Não | Número |
| `delivery_neighborhood` | string | Não | Bairro |
| `delivery_city` | string | Não | Cidade |
| `delivery_state` | string | Não | Estado |
| `delivery_country` | string | Não | País |
| `delivery_postal_code` | string | Não | CEP |
| `delivery_fee` | number | Não | Taxa de entrega manual |
| `delivery_type` | string | Não | Tipo: `DELIVERY`, `TAKEOUT`, `DINE_IN`, `INDOOR` |
| `use_custom_delivery_fee` | boolean | Não | Usar taxa de entrega manual |
| `lines` | array | Sim | Itens do pedido (mínimo 1) |
| `coupons` | array | Não | Cupons aplicados |

**Estrutura de `lines`:**

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `product_id` | string | Sim | ID do produto |
| `quantity` | number | Sim | Quantidade (mínimo 1) |
| `unit_price` | number | Sim | Preço unitário |
| `coupon_id` | string | Não | Cupom específico do item |
| `sku` | string | Não | SKU do produto |
| `name` | string | Não | Nome do produto |
| `subtotal` | number | Não | Subtotal do item |
| `fixed_discount` | number | Não | Desconto fixo |
| `percentage_discount` | number | Não | Desconto percentual |
| `discount` | number | Não | Valor do desconto |
| `total` | number | Não | Total do item |

**Estrutura de `coupons`:**

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `coupon_id` | string | Sim | ID do cupom |
| `type` | string | Sim | Tipo do cupom |
| `total` | number | Não | Valor do desconto |

**Tipos de cupom disponíveis:**
- `FREE_SHIPPING`: Frete grátis
- `PERCENTAGE`: Desconto percentual
- `FIXED_AMOUNT`: Desconto fixo
- `PERCENT_SHIPPING`: Percentual de desconto no frete
- `FIXED_SHIPPING`: Valor fixo de desconto no frete

**Exemplo de Request:**

```json
{
  "company_id": "uuid-da-empresa",
  "latitude": -23.5505,
  "longitude": -46.6333,
  "delivery_address": "Rua das Flores",
  "delivery_number": "100",
  "delivery_neighborhood": "Centro",
  "delivery_city": "São Paulo",
  "delivery_state": "SP",
  "delivery_postal_code": "01234-567",
  "delivery_type": "DELIVERY",
  "lines": [
    {
      "product_id": "uuid-do-produto",
      "quantity": 2,
      "unit_price": 45.90
    },
    {
      "product_id": "uuid-do-produto-2",
      "quantity": 1,
      "unit_price": 8.00
    }
  ],
  "coupons": [
    {
      "coupon_id": "uuid-do-cupom",
      "type": "PERCENTAGE"
    }
  ]
}
```

**Exemplo de Response (200):**

```json
{
  "subtotal": 99.80,
  "discount": 9.98,
  "deliveryFee": 5.00,
  "total": 94.82,
  "lines": [
    {
      "productId": "uuid-do-produto",
      "quantity": 2,
      "unitPrice": 45.90,
      "subtotal": 91.80,
      "discount": 9.18,
      "total": 82.62
    },
    {
      "productId": "uuid-do-produto-2",
      "quantity": 1,
      "unitPrice": 8.00,
      "subtotal": 8.00,
      "discount": 0.80,
      "total": 7.20
    }
  ]
}
```

---

### Listar Pedidos do Cliente

Retorna o histórico de pedidos do usuário autenticado.

```http
GET /client/orders
```

**Autenticação:** JWT (Bearer Token) - Role: `user`

**Query Parameters:**

| Parâmetro | Tipo | Obrigatório | Default | Descrição |
|-----------|------|-------------|---------|-----------|
| `company_id` | string | Não | - | Filtrar por empresa |
| `page` | number | Não | 1 | Página atual |
| `limit` | number | Não | 10 | Itens por página |
| `filter[status]` | string | Não | - | Filtrar por status |
| `filter[displayId]` | string | Não | - | Filtrar por número do pedido |
| `filter[startDate]` | string | Não | - | Data inicial (ISO 8601) |
| `filter[endDate]` | string | Não | - | Data final (ISO 8601) |
| `sort` | string | Não | - | Ordenação (ex: `createdAt:desc`) |

**Exemplo de Request:**

```http
GET /client/orders?page=1&limit=10&filter[status]=DELIVERED&sort=createdAt:desc
```

**Exemplo de Response (200):**

```json
{
  "data": [
    {
      "id": "uuid-do-pedido",
      "displayId": "1234",
      "status": "DELIVERED",
      "subtotal": 99.80,
      "discount": 9.98,
      "deliveryFee": 5.00,
      "total": 94.82,
      "deliveryType": "DELIVERY",
      "deliveryAddress": "Rua das Flores, 100",
      "deliveryNeighborhood": "Centro",
      "deliveryCity": "São Paulo",
      "deliveryState": "SP",
      "createdAt": "2024-06-15T14:30:00Z",
      "updatedAt": "2024-06-15T15:45:00Z",
      "company": {
        "id": "uuid-da-empresa",
        "name": "Restaurante Exemplo"
      },
      "lines": [
        {
          "id": "uuid-da-linha",
          "productId": "uuid-do-produto",
          "name": "Pizza Margherita",
          "quantity": 2,
          "unitPrice": 45.90,
          "total": 82.62
        }
      ]
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

---

## Códigos de Erro

| Código | Descrição |
|--------|-----------|
| 400 | Bad Request - Dados inválidos |
| 401 | Unauthorized - Token inválido ou ausente |
| 403 | Forbidden - Sem permissão para a ação |
| 404 | Not Found - Recurso não encontrado |
| 409 | Conflict - Conflito (ex: email já cadastrado) |
| 422 | Unprocessable Entity - Validação falhou |
| 500 | Internal Server Error - Erro interno |

**Exemplo de Erro:**

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

---

## Fluxo de Autenticação Recomendado

```
┌─────────────────────────────────────────────────────────────┐
│                    FLUXO DE AUTENTICAÇÃO                   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. Login com Senha              2. Login com Código        │
│  ┌──────────────────┐            ┌──────────────────┐       │
│  │ POST /sessions/  │            │ POST /sessions/  │       │
│  │    password      │            │   request-code   │       │
│  └────────┬─────────┘            └────────┬─────────┘       │
│           │                               │                 │
│           ▼                               ▼                 │
│  ┌──────────────────┐            ┌──────────────────┐       │
│  │ Recebe tokens    │            │ Usuário recebe   │       │
│  │ access + refresh │            │ código por email │       │
│  └────────┬─────────┘            │ ou SMS           │       │
│           │                      └────────┬─────────┘       │
│           │                               │                 │
│           │                               ▼                 │
│           │                      ┌──────────────────┐       │
│           │                      │ POST /sessions/  │       │
│           │                      │      code        │       │
│           │                      └────────┬─────────┘       │
│           │                               │                 │
│           │                               ▼                 │
│           │                      ┌──────────────────┐       │
│           │                      │ Recebe tokens    │       │
│           │                      │ access + refresh │       │
│           │                      └────────┬─────────┘       │
│           │                               │                 │
│           └───────────┬───────────────────┘                 │
│                       │                                     │
│                       ▼                                     │
│              ┌──────────────────┐                           │
│              │ Usar access_token│                           │
│              │ nas requisições  │                           │
│              └────────┬─────────┘                           │
│                       │                                     │
│                       ▼                                     │
│              ┌──────────────────┐                           │
│              │ Token expirou?   │                           │
│              └────────┬─────────┘                           │
│                       │                                     │
│            ┌──────────┴──────────┐                          │
│            │ Sim                 │ Não                      │
│            ▼                     ▼                          │
│   ┌──────────────────┐  ┌──────────────────┐                │
│   │ POST /sessions/  │  │ Continuar usando │                │
│   │  refresh-token   │  │ access_token     │                │
│   └──────────────────┘  └──────────────────┘                │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Exemplos de Uso

### Fluxo Completo: Do Registro ao Pedido

```bash
# 1. Criar conta
curl -X POST http://api.example.com/accounts \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva",
    "email": "joao@email.com",
    "password": "senha123",
    "phone": "11999999999",
    "document": "12345678900"
  }'

# 2. Fazer login
curl -X POST http://api.example.com/sessions/password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@email.com",
    "password": "senha123"
  }'
# Guardar o access_token retornado

# 3. Identificar o menu
curl http://api.example.com/menu/identify?slug=minha-loja

# 4. Buscar empresas próximas
curl "http://api.example.com/menu/companies?latitude=-23.5505&longitude=-46.6333&radius=5"

# 5. Listar categorias
curl http://api.example.com/menu/categories

# 6. Listar produtos de uma empresa
curl http://api.example.com/menu/uuid-da-empresa/products

# 7. Cotar pedido
curl -X POST http://api.example.com/orders-quote \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <access_token>" \
  -d '{
    "company_id": "uuid-da-empresa",
    "latitude": -23.5505,
    "longitude": -46.6333,
    "delivery_address": "Rua das Flores",
    "delivery_number": "100",
    "delivery_type": "DELIVERY",
    "lines": [
      {
        "product_id": "uuid-do-produto",
        "quantity": 2,
        "unit_price": 45.90
      }
    ]
  }'

# 8. Ver histórico de pedidos
curl http://api.example.com/client/orders \
  -H "Authorization: Bearer <access_token>"
```
