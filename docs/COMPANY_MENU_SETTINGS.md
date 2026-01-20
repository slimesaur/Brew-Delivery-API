# Documentação: Configurações de Company e Menu

Esta documentação descreve os novos campos de configuração adicionados às entidades `Company` e `Menu`, incluindo estruturas de dados, validações e endpoints da API para uso na geração de formulários no front-end.

---

## Sumário

1. [Company - Horário de Funcionamento](#1-company---horário-de-funcionamento-operatinghours)
2. [Company - Configurações de Pagamento](#2-company---configurações-de-pagamento-paymentsettings)
3. [Company - Status da Loja](#3-company---status-da-loja-isopen)
4. [Menu - Multi-Loja](#4-menu---multi-loja-multistoreenabled)
5. [Menu - Tema e Personalização](#5-menu---tema-e-personalização-theme)
6. [Endpoints da API](#6-endpoints-da-api)
   - [GET /companies/:id/settings](#get-companiesidsettings)
   - [PUT /companies/:id/operating-hours](#put-companiesidoperating-hours)
   - [PUT /companies/:id/payment-settings](#put-companiesidpayment-settings)
   - [GET /menu/identify](#get-menuidentify)
   - [GET /menus/default](#get-menusdefault)
   - [PUT /menus](#put-menus)
7. [Exemplos de Payloads](#7-exemplos-de-payloads)

---

## 1. Company - Horário de Funcionamento (`operatingHours`)

### Descrição
Define os horários de funcionamento da empresa para cada dia da semana, com suporte a datas customizadas (feriados, eventos especiais).

### Estrutura de Dados

```typescript
interface TimeSlot {
  startHour: number;  // 0-23 (hora de abertura)
  startMin: number;   // 0-59 (minuto de abertura)
  endHour: number;    // 0-23 (hora de fechamento)
  endMin: number;     // 0-59 (minuto de fechamento)
}

type DayOfWeek = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

interface DaysOfWeek {
  sun?: TimeSlot | null;  // Domingo
  mon?: TimeSlot | null;  // Segunda-feira
  tue?: TimeSlot | null;  // Terça-feira
  wed?: TimeSlot | null;  // Quarta-feira
  thu?: TimeSlot | null;  // Quinta-feira
  fri?: TimeSlot | null;  // Sexta-feira
  sat?: TimeSlot | null;  // Sábado
}

interface OperatingHours {
  daysOfWeek: DaysOfWeek;
  custom?: Record<string, TimeSlot | null>;  // Datas específicas no formato "YYYY-MM-DD"
}
```

### Campos do Formulário

| Campo | Tipo | Obrigatório | Validação | Descrição |
|-------|------|-------------|-----------|-----------|
| `daysOfWeek.sun` | TimeSlot \| null | Não | - | Horário de domingo (`null` = fechado) |
| `daysOfWeek.mon` | TimeSlot \| null | Não | - | Horário de segunda-feira |
| `daysOfWeek.tue` | TimeSlot \| null | Não | - | Horário de terça-feira |
| `daysOfWeek.wed` | TimeSlot \| null | Não | - | Horário de quarta-feira |
| `daysOfWeek.thu` | TimeSlot \| null | Não | - | Horário de quinta-feira |
| `daysOfWeek.fri` | TimeSlot \| null | Não | - | Horário de sexta-feira |
| `daysOfWeek.sat` | TimeSlot \| null | Não | - | Horário de sábado |
| `custom` | Record<string, TimeSlot \| null> | Não | Chave: `YYYY-MM-DD` | Datas especiais/feriados |

### Validação do TimeSlot

| Campo | Tipo | Min | Max | Descrição |
|-------|------|-----|-----|-----------|
| `startHour` | number | 0 | 23 | Hora de abertura |
| `startMin` | number | 0 | 59 | Minuto de abertura |
| `endHour` | number | 0 | 23 | Hora de fechamento |
| `endMin` | number | 0 | 59 | Minuto de fechamento |

### Comportamento
- **`null` em um dia**: A loja está fechada nesse dia
- **`undefined` ou ausente**: Herda comportamento padrão (aberta o dia todo ou fechada)
- **`custom`**: Sobrescreve o horário do dia da semana para a data específica

### Sugestão de UI

```
┌─────────────────────────────────────────────────────────────┐
│ Horário de Funcionamento                                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ☑ Segunda-feira    [08:00] às [22:00]                      │
│  ☑ Terça-feira      [08:00] às [22:00]                      │
│  ☑ Quarta-feira     [08:00] às [22:00]                      │
│  ☑ Quinta-feira     [08:00] às [22:00]                      │
│  ☑ Sexta-feira      [08:00] às [23:00]                      │
│  ☑ Sábado           [10:00] às [23:00]                      │
│  ☐ Domingo          Fechado                                  │
│                                                              │
│  ─────────────────────────────────────────────────────────  │
│  Datas Especiais                              [+ Adicionar]  │
│  ├─ 2026-12-25 (Natal)        Fechado            [Remover]  │
│  └─ 2026-12-31 (Ano Novo)     [10:00] às [16:00] [Remover]  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Company - Configurações de Pagamento (`paymentSettings`)

### Descrição
Define os métodos de pagamento aceitos pela empresa, com configurações individuais para cada método.

### Estrutura de Dados

```typescript
type CompanyPaymentMethod =
  | 'PIX'
  | 'CREDIT_CARD'
  | 'DEBIT_CARD'
  | 'CASH'
  | 'MEAL_VOUCHER'
  | 'FOOD_VOUCHER';

interface PaymentMethodConfig {
  enabled: boolean;      // Se o método está habilitado
  minValue?: number;     // Valor mínimo em centavos (opcional)
  maxValue?: number;     // Valor máximo em centavos (opcional)
}

interface PaymentSettings {
  methods: Partial<Record<CompanyPaymentMethod, PaymentMethodConfig>>;
  defaultMethod?: CompanyPaymentMethod;  // Método padrão selecionado
}
```

### Métodos de Pagamento Disponíveis

| Valor | Label para UI | Descrição |
|-------|---------------|-----------|
| `PIX` | PIX | Pagamento instantâneo via PIX |
| `CREDIT_CARD` | Cartão de Crédito | Pagamento com cartão de crédito |
| `DEBIT_CARD` | Cartão de Débito | Pagamento com cartão de débito |
| `CASH` | Dinheiro | Pagamento em espécie |
| `MEAL_VOUCHER` | Vale Refeição | Pagamento com vale refeição |
| `FOOD_VOUCHER` | Vale Alimentação | Pagamento com vale alimentação |

### Campos do Formulário

| Campo | Tipo | Obrigatório | Validação | Descrição |
|-------|------|-------------|-----------|-----------|
| `methods[METHOD].enabled` | boolean | Sim | - | Habilita/desabilita o método |
| `methods[METHOD].minValue` | number | Não | >= 0 | Valor mínimo em centavos |
| `methods[METHOD].maxValue` | number | Não | >= 0 | Valor máximo em centavos |
| `defaultMethod` | CompanyPaymentMethod | Não | Deve ser um método habilitado | Método padrão |

### Sugestão de UI

```
┌─────────────────────────────────────────────────────────────┐
│ Métodos de Pagamento                                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ☑ PIX                                                       │
│    └─ Valor mínimo: R$ [____]  Valor máximo: R$ [____]      │
│                                                              │
│  ☑ Cartão de Crédito                                         │
│    └─ Valor mínimo: R$ [10,00] Valor máximo: R$ [____]      │
│                                                              │
│  ☑ Cartão de Débito                                          │
│    └─ Valor mínimo: R$ [____]  Valor máximo: R$ [____]      │
│                                                              │
│  ☑ Dinheiro                                                  │
│    └─ Valor mínimo: R$ [____]  Valor máximo: R$ [500,00]    │
│                                                              │
│  ☐ Vale Refeição                                             │
│                                                              │
│  ☐ Vale Alimentação                                          │
│                                                              │
│  ─────────────────────────────────────────────────────────  │
│  Método padrão: [PIX ▾]                                      │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Notas de Conversão
- **Centavos para Reais**: Dividir por 100 para exibição (`1000` centavos = `R$ 10,00`)
- **Reais para Centavos**: Multiplicar por 100 antes de enviar (`R$ 10,00` = `1000` centavos)

---

## 3. Company - Status da Loja (`isOpen`)

### Descrição
Indica se a loja está atualmente aberta ou fechada (controle manual).

### Estrutura de Dados

```typescript
interface Company {
  isOpen?: boolean;  // true = aberta, false = fechada, undefined = aberta (padrão)
}
```

### Campo do Formulário

| Campo | Tipo | Padrão | Descrição |
|-------|------|--------|-----------|
| `isOpen` | boolean | `true` | Status manual da loja |

### Sugestão de UI

```
┌─────────────────────────────────────────────────────────────┐
│ Status da Loja                                               │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Loja está:  ○ Aberta  ● Fechada                            │
│                                                              │
│  ⚠️ Este controle sobrescreve o horário de funcionamento    │
│     automático. Use para fechamentos emergenciais.           │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Menu - Multi-Loja (`multiStoreEnabled`)

### Descrição
Habilita o modo multi-loja no cardápio, permitindo que o cliente escolha entre diferentes unidades da empresa.

### Estrutura de Dados

```typescript
interface Menu {
  multiStoreEnabled?: boolean;  // true = habilitado, false = desabilitado
}
```

### Campo do Formulário

| Campo | Tipo | Padrão | Descrição |
|-------|------|--------|-----------|
| `multi_store_enabled` | boolean | `false` | Habilita seleção de múltiplas lojas |

### Sugestão de UI

```
┌─────────────────────────────────────────────────────────────┐
│ Configurações do Cardápio                                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ☑ Habilitar modo multi-loja                                │
│                                                              │
│  ℹ️ Quando habilitado, o cliente pode selecionar entre      │
│     diferentes unidades antes de fazer o pedido.             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. Menu - Tema e Personalização (`theme`)

### Descrição
Configurações visuais e de contato do cardápio digital.

### Estrutura de Dados

```typescript
interface MenuTheme {
  name?: string;              // Nome de exibição
  primaryColor?: string;      // Cor primária (hex)
  secondaryColor?: string;    // Cor secundária (hex)
  backgroundColor?: string;   // Cor de fundo (hex)
  textColor?: string;         // Cor do texto (hex)
  contactPhone?: string;      // Telefone de contato
  contactEmail?: string;      // E-mail de contato
  contactWhatsapp?: string;   // WhatsApp de contato
  description?: string;       // Descrição do cardápio/empresa
}
```

### Campos do Formulário

| Campo | Tipo | Obrigatório | Validação | Descrição |
|-------|------|-------------|-----------|-----------|
| `name` | string | Não | - | Nome de exibição no cardápio |
| `primaryColor` | string | Não | Hex color (#RRGGBB) | Cor primária (botões, links) |
| `secondaryColor` | string | Não | Hex color (#RRGGBB) | Cor secundária (destaques) |
| `backgroundColor` | string | Não | Hex color (#RRGGBB) | Cor de fundo |
| `textColor` | string | Não | Hex color (#RRGGBB) | Cor do texto principal |
| `contactPhone` | string | Não | Formato telefone | Telefone para contato |
| `contactEmail` | string | Não | Formato e-mail válido | E-mail para contato |
| `contactWhatsapp` | string | Não | Número com DDD | WhatsApp para contato |
| `description` | string | Não | - | Descrição/bio da empresa |

### Sugestão de UI

```
┌─────────────────────────────────────────────────────────────┐
│ Personalização do Cardápio                                   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Nome de exibição: [____________________________]            │
│                                                              │
│  Descrição:                                                  │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                                                      │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  ─────────────────────────────────────────────────────────  │
│  Cores                                                       │
│                                                              │
│  Cor primária:     [#FF5722] 🎨                             │
│  Cor secundária:   [#FFC107] 🎨                             │
│  Cor de fundo:     [#FFFFFF] 🎨                             │
│  Cor do texto:     [#212121] 🎨                             │
│                                                              │
│  ─────────────────────────────────────────────────────────  │
│  Contato                                                     │
│                                                              │
│  Telefone:  [(11) 99999-9999]                               │
│  E-mail:    [contato@empresa.com.br]                        │
│  WhatsApp:  [11999999999]                                   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 6. Endpoints da API

### Company Settings

#### GET /companies/:id/settings
Retorna todas as configurações da empresa, incluindo o menu com merge automático (empresa + global).

**Autenticação**: Requer token JWT com role `admin`

**Response (200)**:
```json
{
  "operating_hours": {
    "daysOfWeek": {
      "mon": [{ "startHour": 8, "startMin": 0, "endHour": 22, "endMin": 0 }],
      "tue": [{ "startHour": 8, "startMin": 0, "endHour": 22, "endMin": 0 }],
      "wed": [{ "startHour": 8, "startMin": 0, "endHour": 22, "endMin": 0 }],
      "thu": [{ "startHour": 8, "startMin": 0, "endHour": 22, "endMin": 0 }],
      "fri": [{ "startHour": 8, "startMin": 0, "endHour": 23, "endMin": 0 }],
      "sat": [{ "startHour": 10, "startMin": 0, "endHour": 23, "endMin": 0 }],
      "sun": null
    },
    "custom": {
      "2026-12-25": null
    }
  },
  "payment_settings": {
    "methods": {
      "PIX": { "enabled": true },
      "CREDIT_CARD": { "enabled": true, "minValue": 1000 },
      "CASH": { "enabled": true, "maxValue": 50000 }
    },
    "defaultMethod": "PIX"
  },
  "is_open": true,
  "menu": {
    "menu_id": "uuid-do-menu",
    "domain": "exemplo.com.br",
    "slug": "minha-loja",
    "theme": {
      "name": "Minha Loja",
      "primaryColor": "#FF5722",
      "secondaryColor": "#FFC107"
    },
    "multi_store_enabled": false,
    "company_id": "uuid-da-empresa",
    "logo_url": "https://cdn.exemplo.com/logo.png",
    "small_logo_url": "https://cdn.exemplo.com/logo-small.png",
    "favicon_url": "https://cdn.exemplo.com/favicon.ico"
  }
}
```

> **Nota**: O campo `menu` retorna o resultado do merge entre as configurações da empresa e as configurações globais. Valores da empresa sobrescrevem os valores globais.

---

#### PUT /companies/:id/operating-hours
Atualiza o horário de funcionamento da empresa.

**Autenticação**: Requer token JWT com role `admin`

**Request Body**:
```json
{
  "daysOfWeek": {
    "mon": { "startHour": 8, "startMin": 0, "endHour": 22, "endMin": 0 },
    "tue": { "startHour": 8, "startMin": 0, "endHour": 22, "endMin": 0 },
    "wed": { "startHour": 8, "startMin": 0, "endHour": 22, "endMin": 0 },
    "thu": { "startHour": 8, "startMin": 0, "endHour": 22, "endMin": 0 },
    "fri": { "startHour": 8, "startMin": 0, "endHour": 23, "endMin": 0 },
    "sat": { "startHour": 10, "startMin": 0, "endHour": 23, "endMin": 0 },
    "sun": null
  },
  "custom": {
    "2026-12-25": null,
    "2026-12-31": { "startHour": 10, "startMin": 0, "endHour": 16, "endMin": 0 }
  }
}
```

**Response (200)**:
```json
{
  "operatingHours": {
    "daysOfWeek": { ... },
    "custom": { ... }
  }
}
```

**Para remover horários** (loja sempre aberta):
```json
null
```

---

#### PUT /companies/:id/payment-settings
Atualiza as configurações de pagamento da empresa.

**Autenticação**: Requer token JWT com role `admin`

**Request Body**:
```json
{
  "methods": {
    "PIX": { "enabled": true },
    "CREDIT_CARD": { "enabled": true, "minValue": 1000 },
    "DEBIT_CARD": { "enabled": true },
    "CASH": { "enabled": true, "maxValue": 50000 },
    "MEAL_VOUCHER": { "enabled": false },
    "FOOD_VOUCHER": { "enabled": false }
  },
  "defaultMethod": "PIX"
}
```

**Response (200)**:
```json
{
  "paymentSettings": {
    "methods": { ... },
    "defaultMethod": "PIX"
  }
}
```

**Para remover configurações** (aceitar todos os métodos padrão):
```json
null
```

---

### Menu Settings

#### Formato de Resposta Padronizado

Todos os endpoints que retornam dados de menu usam um formato padronizado em **snake_case**:

```typescript
interface MenuResponse {
  menu_id: string;           // ID único do menu
  domain: string | null;     // Domínio customizado
  slug: string;              // Slug identificador
  theme: MenuTheme;          // Configurações de tema
  multi_store_enabled: boolean;  // Modo multi-loja
  company_id: string | null; // ID da empresa (null = menu global)
  logo_url: string | null;   // URL do logo principal
  small_logo_url: string | null;  // URL do logo reduzido
  favicon_url: string | null;     // URL do favicon
}
```

> **Merge de Configurações**: Endpoints que retornam menu para uma empresa específica (`/menu/identify`, `/companies/:id/settings`) fazem merge automático entre as configurações da empresa e as configurações globais. Valores da empresa têm prioridade e sobrescrevem os valores globais.

---

#### GET /menu/identify
Identifica e retorna as configurações do menu pelo slug, domain ou origin. Retorna o merge automático entre menu da empresa e menu global.

**Autenticação**: Público (não requer autenticação)

**Query Parameters**:
| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| `slug` | string | Não* | Slug do menu |
| `domain` | string | Não* | Domínio customizado |

*Pelo menos um dos parâmetros deve ser fornecido, ou o header `origin` será usado.

**Response (200)**:
```json
{
  "menu_id": "uuid-do-menu",
  "domain": "exemplo.com.br",
  "slug": "minha-loja",
  "theme": {
    "name": "Minha Loja",
    "primaryColor": "#FF5722",
    "secondaryColor": "#FFC107",
    "backgroundColor": "#FAFAFA",
    "textColor": "#212121",
    "contactPhone": "(11) 3456-7890",
    "contactEmail": "contato@exemplo.com.br",
    "contactWhatsapp": "11987654321",
    "description": "Descrição da loja"
  },
  "multi_store_enabled": false,
  "company_id": "uuid-da-empresa",
  "logo_url": "https://cdn.exemplo.com/logo.png",
  "small_logo_url": "https://cdn.exemplo.com/logo-small.png",
  "favicon_url": "https://cdn.exemplo.com/favicon.ico"
}
```

> **Nota**: Este endpoint faz merge automático das configurações da empresa com as configurações globais. Valores da empresa sobrescrevem os valores globais.

---

#### GET /menus/default
Retorna as configurações do menu global (padrão).

**Autenticação**: Requer token JWT com role `admin`

**Response (200)**:
```json
{
  "menu_id": "uuid-do-menu-global",
  "domain": null,
  "slug": "default",
  "theme": {
    "name": "Menu Global",
    "primaryColor": "#1976D2",
    "secondaryColor": "#FFC107"
  },
  "multi_store_enabled": false,
  "company_id": null,
  "logo_url": "https://cdn.exemplo.com/logo-global.png",
  "small_logo_url": null,
  "favicon_url": null
}
```

---

#### PUT /menus
Cria ou atualiza as configurações de um menu (upsert).

**Autenticação**: Requer token JWT com role `admin`

**Request Body**:
```json
{
  "slug": "minha-loja",
  "company_id": "uuid-da-empresa",
  "domain": "exemplo.com.br",
  "multi_store_enabled": true,
  "logo_url": "https://cdn.exemplo.com/logo.png",
  "small_logo_url": "https://cdn.exemplo.com/logo-small.png",
  "favicon_url": "https://cdn.exemplo.com/favicon.ico",
  "theme": {
    "name": "Minha Loja",
    "primaryColor": "#FF5722",
    "secondaryColor": "#FFC107",
    "backgroundColor": "#FAFAFA",
    "textColor": "#212121",
    "contactPhone": "(11) 3456-7890",
    "contactEmail": "contato@exemplo.com.br",
    "contactWhatsapp": "11987654321",
    "description": "Descrição da loja"
  }
}
```

**Response (200/201)**:
```json
{
  "menu_id": "uuid-do-menu",
  "domain": "exemplo.com.br",
  "slug": "minha-loja",
  "theme": { ... },
  "multi_store_enabled": true,
  "company_id": "uuid-da-empresa",
  "logo_url": "https://cdn.exemplo.com/logo.png",
  "small_logo_url": "https://cdn.exemplo.com/logo-small.png",
  "favicon_url": "https://cdn.exemplo.com/favicon.ico"
}
```

> **Nota**: Para criar/atualizar o menu global, omita o campo `company_id`.

---

## 7. Exemplos de Payloads

### Horário de Funcionamento Completo

```json
{
  "daysOfWeek": {
    "sun": null,
    "mon": { "startHour": 8, "startMin": 0, "endHour": 22, "endMin": 0 },
    "tue": { "startHour": 8, "startMin": 0, "endHour": 22, "endMin": 0 },
    "wed": { "startHour": 8, "startMin": 0, "endHour": 22, "endMin": 0 },
    "thu": { "startHour": 8, "startMin": 0, "endHour": 22, "endMin": 0 },
    "fri": { "startHour": 8, "startMin": 0, "endHour": 23, "endMin": 0 },
    "sat": { "startHour": 10, "startMin": 0, "endHour": 23, "endMin": 0 }
  },
  "custom": {
    "2026-12-24": { "startHour": 8, "startMin": 0, "endHour": 18, "endMin": 0 },
    "2026-12-25": null,
    "2026-12-31": { "startHour": 8, "startMin": 0, "endHour": 16, "endMin": 0 },
    "2026-01-01": null
  }
}
```

### Configurações de Pagamento Completas

```json
{
  "methods": {
    "PIX": {
      "enabled": true,
      "minValue": 0,
      "maxValue": null
    },
    "CREDIT_CARD": {
      "enabled": true,
      "minValue": 1000,
      "maxValue": null
    },
    "DEBIT_CARD": {
      "enabled": true,
      "minValue": 500,
      "maxValue": null
    },
    "CASH": {
      "enabled": true,
      "minValue": 0,
      "maxValue": 50000
    },
    "MEAL_VOUCHER": {
      "enabled": true,
      "minValue": 0,
      "maxValue": null
    },
    "FOOD_VOUCHER": {
      "enabled": false
    }
  },
  "defaultMethod": "PIX"
}
```

### Tema do Menu Completo

```json
{
  "name": "Restaurante Sabor & Arte",
  "description": "O melhor da culinária artesanal desde 2010",
  "primaryColor": "#FF5722",
  "secondaryColor": "#FFC107",
  "backgroundColor": "#FAFAFA",
  "textColor": "#212121",
  "contactPhone": "(11) 3456-7890",
  "contactEmail": "contato@saborarte.com.br",
  "contactWhatsapp": "11987654321"
}
```

---

## Schemas de Validação (Zod)

Para facilitar a implementação no front-end, seguem os schemas de validação Zod equivalentes:

### TimeSlot

```typescript
import { z } from 'zod';

const timeSlotSchema = z.object({
  startHour: z.number().min(0).max(23),
  startMin: z.number().min(0).max(59),
  endHour: z.number().min(0).max(23),
  endMin: z.number().min(0).max(59),
});
```

### Operating Hours

```typescript
const operatingHoursSchema = z.object({
  daysOfWeek: z.object({
    sun: timeSlotSchema.nullable().optional(),
    mon: timeSlotSchema.nullable().optional(),
    tue: timeSlotSchema.nullable().optional(),
    wed: timeSlotSchema.nullable().optional(),
    thu: timeSlotSchema.nullable().optional(),
    fri: timeSlotSchema.nullable().optional(),
    sat: timeSlotSchema.nullable().optional(),
  }),
  custom: z.record(
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    timeSlotSchema.nullable()
  ).optional(),
}).nullable();
```

### Payment Settings

```typescript
const companyPaymentMethodEnum = z.enum([
  'PIX',
  'CREDIT_CARD',
  'DEBIT_CARD',
  'CASH',
  'MEAL_VOUCHER',
  'FOOD_VOUCHER',
]);

const paymentMethodConfigSchema = z.object({
  enabled: z.boolean(),
  minValue: z.number().min(0).optional(),
  maxValue: z.number().min(0).optional(),
});

const paymentSettingsSchema = z.object({
  methods: z.record(companyPaymentMethodEnum, paymentMethodConfigSchema),
  defaultMethod: companyPaymentMethodEnum.optional(),
}).nullable();
```

### Menu Settings

```typescript
const menuSettingsSchema = z.object({
  multi_store_enabled: z.boolean().optional(),
});

const menuThemeSchema = z.object({
  name: z.string().optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  backgroundColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  textColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  contactPhone: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactWhatsapp: z.string().optional(),
  description: z.string().optional(),
});
```

---

## Considerações para o Front-end

### Tratamento de Valores Monetários
- Sempre armazene e envie valores em **centavos** (inteiros)
- Converta para reais apenas na exibição: `valor / 100`
- Converta de reais para centavos antes de enviar: `Math.round(valor * 100)`

### Horários
- Use componentes de time picker que retornem horas e minutos separadamente
- Valide que `endHour:endMin` seja maior que `startHour:startMin`
- Considere horários que atravessam a meia-noite (ex: 22:00 - 02:00)

### Datas Customizadas
- Use formato ISO `YYYY-MM-DD` para as chaves
- Permita que o usuário selecione uma data e defina se está fechado ou com horário especial
- Ordene as datas customizadas cronologicamente na exibição

### Estados Nulos
- `null` para `operatingHours`: A loja não tem horário definido (sempre aberta ou controlada manualmente)
- `null` para `paymentSettings`: Aceita todos os métodos de pagamento padrão
- `null` em um dia específico: Fechado nesse dia
