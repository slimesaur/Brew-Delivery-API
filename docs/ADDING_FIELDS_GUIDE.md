# Guia para Adição de Novos Campos e Filtros ao Sistema

## Contexto
Esta documentação descreve o processo padrão para adicionar novos campos a qualquer entidade do sistema, incluindo filtros personalizados. Utilizamos como **exemplo prático** a implementação do sistema de nota fiscal para pedidos, mas o processo se aplica a qualquer entidade.

## Exemplo de Implementação: Sistema de Nota Fiscal
- **Campos Adicionados**: `invoice_status`, `invoice_id`, `invoice_issued_at`, `invoice_cancelled_at`
- **Filtros Implementados**: `ALL`, `WITH`, `WITHOUT` + status específicos
- **Entidade**: Order (Pedidos)

## Processo Padrão de Implementação

### 1. Database Schema (Prisma)
**Arquivo**: `prisma/schema.prisma`

```prisma
# Criar enum se necessário (exemplo: status)
enum [EntityName][FieldName]Status {
  VALUE_1       // Descrição do valor
  VALUE_2       // Descrição do valor
  VALUE_3       // Descrição do valor
}

# Adicionar campos ao model da entidade
model [EntityName] {
  # ... campos existentes
  [field_name]_status    [EntityName][FieldName]Status?
  [field_name]_id        String?
  [field_name]_date      DateTime?
  [additional_field]     String?
  # ... resto do model
}
```

**Exemplo Real (Nota Fiscal)**:
```prisma
enum OrderInvoiceStatus {
  PENDING       // Aguardando emissão
  PROCESSING    // Processando emissão
  ISSUED        // Nota fiscal emitida
  CANCELLED     // Nota fiscal cancelada
  ERROR         // Erro na emissão
}

model Order {
  invoice_status       OrderInvoiceStatus?
  invoice_id           String?
  invoice_issued_at    DateTime?
  invoice_cancelled_at DateTime?
}
```

**Comando de Migration**:
```bash
yarn prisma migrate dev --name add_[field_description]_to_[entity_name]
```

### 2. Domain Entity
**Arquivo**: `src/domain/enterprise/entities/[entity-name].ts`

```typescript
// Adicionar type se necessário
export type [EntityName][FieldName]Status =
  | 'VALUE_1'
  | 'VALUE_2' 
  | 'VALUE_3';

// Adicionar campos à interface
export interface [EntityName]Props {
  // ... campos existentes
  [fieldName]Status?: [EntityName][FieldName]Status | null;
  [fieldName]Id?: string | null;
  [fieldName]Date?: Date | null;
  [additionalField]?: string | null;
  // ... resto da interface
}
```

**Exemplo Real (Nota Fiscal)**:
```typescript
export type OrderInvoiceStatus =
  | 'PENDING' | 'PROCESSING' | 'ISSUED' | 'CANCELLED' | 'ERROR';

export interface OrderProps {
  invoiceStatus?: OrderInvoiceStatus | null;
  invoiceId?: string | null;
  invoiceIssuedAt?: Date | null;
  invoiceCancelledAt?: Date | null;
}
```

### 3. Repository Filters
**Arquivo**: `src/domain/application/repositories/[entity-name]-repository.ts`

```typescript
export enum [EntityName]Filters {
  // ... filtros existentes
  [field_name] = '[fieldName]',
  [filter_name] = '[filterName]',
  start_date = 'startDate',
  end_date = 'endDate',
}
```

**Exemplo Real**:
```typescript
export enum OrderFilters {
  invoice = 'invoice',
  status = 'status', 
  start_date = 'startDate',
  end_date = 'endDate',
}
```

### 4. Prisma Repository Implementation
**Arquivo**: `src/infra/database/prisma/repositories/prisma-[entity-name]-repository.ts`

```typescript
// Interface customizada para filtros que não existem no Prisma
interface Custom[EntityName]WhereInput extends Prisma.[EntityName]WhereInput {
  [custom_filter]?: any;
  [another_filter]?: any;
}

// Implementação de filtros personalizados
[filter_name]: async (filterValue) => {
  const filters = Array.isArray(filterValue.filter)
    ? filterValue.filter
    : [filterValue.filter];

  const conditions: Prisma.[EntityName]WhereInput[] = [];

  // Lógica específica do filtro
  if (filters.includes('ALL')) return {};
  
  if (filters.includes('WITH')) {
    conditions.push({ [field_name]: { not: null } });
  }
  
  if (filters.includes('WITHOUT')) {
    conditions.push({ [field_name]: null });
  }
  
  // Status específicos ou outros valores
  const statusFilters = filters.filter((f) =>
    ['VALUE_1', 'VALUE_2', 'VALUE_3'].includes(f)
  );
  if (statusFilters.length > 0) {
    conditions.push({ [field_name]_status: { in: statusFilters } });
  }
  
  return conditions.length > 0 ? { OR: conditions } : {};
}
```

### 5. Prisma Mapper
**Arquivo**: `src/infra/database/prisma/mappers/prisma-[entity-name].mapper.ts`

```typescript
protected fieldMappings: FieldMapping[] = [
  // ... mapeamentos existentes
  { domainKey: '[fieldName]Status', prismaKey: '[field_name]_status' },
  { domainKey: '[fieldName]Id', prismaKey: '[field_name]_id' },
  { domainKey: '[fieldName]Date', prismaKey: '[field_name]_date' },
  { domainKey: '[additionalField]', prismaKey: '[additional_field]' },
  // ... resto dos mapeamentos
];
```

**Exemplo Real**:
```typescript
{ domainKey: 'invoiceStatus', prismaKey: 'invoice_status' },
{ domainKey: 'invoiceId', prismaKey: 'invoice_id' },
{ domainKey: 'invoiceIssuedAt', prismaKey: 'invoice_issued_at' },
{ domainKey: 'invoiceCancelledAt', prismaKey: 'invoice_cancelled_at' },
```

### 6. Presenter
**Arquivo**: `src/domain/application/presenters/[entity-name].presenter.ts`

```typescript
static serialize([entityName]: [EntityName]) {
  return {
    // ... campos existentes
    [field_name]_status: [entityName].get('[fieldName]Status'),
    [field_name]_id: [entityName].get('[fieldName]Id'),
    [field_name]_date: [entityName].get('[fieldName]Date'),
    [additional_field]: [entityName].get('[additionalField]'),
    // ... resto dos campos
  };
}
```

**Exemplo Real**:
```typescript
invoice_status: order.get('invoiceStatus'),
invoice_id: order.get('invoiceId'),
invoice_issued_at: order.get('invoiceIssuedAt'),
invoice_cancelled_at: order.get('invoiceCancelledAt'),
```

## Padrões de Nomenclatura

### Database (snake_case):
- `field_name_status`
- `field_name_id` 
- `field_name_date`

### Domain (camelCase):
- `fieldNameStatus`
- `fieldNameId`
- `fieldNameDate`

### API Response (snake_case):
- `field_name_status`
- `field_name_id`
- `field_name_date`

## Checklist Universal de Implementação

### ✅ Passos Obrigatórios:
1. **Database Schema**: Adicionar enum e campos no `schema.prisma`
2. **Migration**: Executar `yarn prisma migrate dev --name <nome_descritivo>`
3. **Domain Entity**: Atualizar type e interface no arquivo da entidade
4. **Repository Filters**: Adicionar novos filtros ao enum `[Entity]Filters`
5. **Prisma Repository**: Implementar lógica de filtros no repository
6. **Prisma Mapper**: Adicionar mapeamentos campo a campo
7. **Presenter**: Expor novos campos na serialização
8. **Build & Tests**: Verificar se `yarn build` passa sem erros

### 📋 Diretrizes Importantes:
- **Sem @default**: Campos não devem ter valor padrão quando há dados existentes
- **Filtros Múltiplos**: Sistema suporta arrays nos filtros (ex: `status=VALUE1,VALUE2`)
- **Types Customizados**: Usar interface customizada quando Prisma não suporta filtros diretos
- **Mapeamento Consistente**: Seguir padrão snake_case (DB) ↔ camelCase (Domain) ↔ snake_case (API)
- **Nomenclatura**: Usar nomes descritivos e consistentes em todos os layers

## Comandos de Desenvolvimento

```bash
# Gerar migration
yarn prisma migrate dev --name add_[description]_to_[entity]

# Gerar client Prisma (após mudanças no schema)
yarn prisma generate

# Verificar build
yarn build

# Verificar tipos
yarn tsc --noEmit

# Executar testes
yarn test

# Corrigir lint
yarn lint --fix
```

## Exemplos de Uso (API)

```bash
# Filtro simples
GET /[entities]?filter[[field_name]]=VALUE1

# Múltiplos valores
GET /[entities]?filter[[field_name]]=VALUE1,VALUE2

# Combinação de filtros
GET /[entities]?filter[[field_name]]=WITH&filter[status]=ACTIVE&filter[start_date]=2024-01-01

# Exemplo real (Nota Fiscal)
GET /orders?filter[invoice]=ISSUED,WITH&filter[status]=APPROVED
```

Esta documentação serve como **template universal** para adição de novos campos e filtros a qualquer entidade do sistema, garantindo consistência arquitetural e padronização do código.