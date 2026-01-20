# Documentação: Upload de Imagens para Menu

Esta documentação descreve como fazer upload de imagens (logo, small logo, favicon) e associá-las às configurações de menu.

---

## Sumário

1. [Visão Geral](#1-visão-geral)
2. [Fluxo de Upload](#2-fluxo-de-upload)
3. [Endpoints](#3-endpoints)
   - [POST /attachments/:attachmentId](#post-attachmentsattachmentid)
   - [DELETE /attachments/:attachmentId](#delete-attachmentsattachmentid)
   - [POST /menus](#post-menus)
4. [Exemplos de Integração](#4-exemplos-de-integração)
5. [Tratamento de Erros](#5-tratamento-de-erros)

---

## 1. Visão Geral

O sistema de menus suporta três tipos de imagens:

| Campo | Descrição | Uso Recomendado |
|-------|-----------|-----------------|
| `logo_id` | Logo principal | Header do cardápio, tela inicial |
| `small_logo_id` | Logo reduzido | Favicon, ícones, versão mobile |
| `favicon_id` | Favicon | Aba do navegador |

### Arquitetura

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Front-end     │────▶│  Attachments    │────▶│     Menus       │
│                 │     │    API          │     │      API        │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                       │                       │
        │  1. Upload imagem     │                       │
        │─────────────────────▶│                       │
        │                       │                       │
        │  2. Recebe ID + URL   │                       │
        │◀─────────────────────│                       │
        │                       │                       │
        │  3. Envia IDs para menu                       │
        │──────────────────────────────────────────────▶│
        │                       │                       │
        │  4. Menu atualizado                           │
        │◀──────────────────────────────────────────────│
```

---

## 2. Fluxo de Upload

### Passo 1: Gerar UUID para o attachment

Antes de fazer upload, gere um UUID v4 no front-end:

```typescript
const attachmentId = crypto.randomUUID();
// Exemplo: "f47ac10b-58cc-4372-a567-0e02b2c3d479"
```

### Passo 2: Fazer upload da imagem

Envie a imagem para o endpoint de attachments usando o UUID gerado:

```typescript
const formData = new FormData();
formData.append('file', file);

const response = await fetch(`/attachments/${attachmentId}`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
  },
  body: formData,
});

const { attachmentId, url } = await response.json();
```

### Passo 3: Associar ao menu

Use o `attachmentId` retornado para associar a imagem ao menu:

```typescript
await fetch('/menus', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    company_id: 'uuid-da-empresa', // ou null para menu global
    logo_id: attachmentId,
  }),
});
```

---

## 3. Endpoints

### POST /attachments/:attachmentId

Faz upload de uma imagem e a associa ao ID fornecido.

**Autenticação**: Requer token JWT com role `admin`

**URL Parameters**:
| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| `attachmentId` | UUID | Sim | ID único do attachment (gerado pelo cliente) |

**Request Body**: `multipart/form-data`
| Campo | Tipo | Obrigatório | Validação | Descrição |
|-------|------|-------------|-----------|-----------|
| `file` | File | Sim | PNG, JPG, JPEG. Max 2MB | Arquivo de imagem |

**Response (200)**:
```json
{
  "attachmentId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "url": "https://cdn.exemplo.com/uploads/abc123.png"
}
```

**Erros**:
| Código | Descrição |
|--------|-----------|
| 400 | Tipo de arquivo inválido ou tamanho excedido |
| 401 | Não autenticado |
| 403 | Sem permissão (role não é admin) |
| 404 | Attachment não encontrado (quando `createNotExists=false`) |

---

### DELETE /attachments/:attachmentId

Remove um attachment existente.

**Autenticação**: Requer token JWT com role `admin`

**URL Parameters**:
| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| `attachmentId` | UUID | Sim | ID do attachment a ser removido |

**Response (200)**:
```json
{
  "attachmentId": "f47ac10b-58cc-4372-a567-0e02b2c3d479"
}
```

**Erros**:
| Código | Descrição |
|--------|-----------|
| 401 | Não autenticado |
| 403 | Sem permissão |
| 404 | Attachment não encontrado |

---

### POST /menus

Cria ou atualiza configurações de menu, incluindo associação de imagens.

**Autenticação**: Requer token JWT com role `admin`

**Request Body**:
```json
{
  "company_id": "uuid-da-empresa",
  "theme": {
    "name": "Minha Loja",
    "primaryColor": "#FF5722",
    "secondaryColor": "#FFC107"
  },
  "multi_store_enabled": false,
  "logo_id": "uuid-do-logo",
  "small_logo_id": "uuid-do-small-logo",
  "favicon_id": "uuid-do-favicon"
}
```

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `company_id` | UUID \| null | Não | ID da empresa. `null` = menu global |
| `theme` | object | Não | Configurações de tema |
| `multi_store_enabled` | boolean | Não | Habilita modo multi-loja |
| `logo_id` | UUID \| null | Não | ID do attachment do logo |
| `small_logo_id` | UUID \| null | Não | ID do attachment do logo pequeno |
| `favicon_id` | UUID \| null | Não | ID do attachment do favicon |

**Response (200)**:
```json
{
  "id": "uuid-do-menu",
  "slug": "company-uuid-da-empresa",
  "company_id": "uuid-da-empresa",
  "theme": {
    "name": "Minha Loja",
    "primaryColor": "#FF5722",
    "secondaryColor": "#FFC107"
  },
  "multi_store_enabled": false,
  "logo_id": "uuid-do-logo",
  "small_logo_id": "uuid-do-small-logo",
  "favicon_id": "uuid-do-favicon"
}
```

**Erros**:
| Código | Descrição |
|--------|-----------|
| 400 | Dados inválidos |
| 401 | Não autenticado |
| 403 | Sem permissão |
| 404 | Attachment não encontrado (logo_id, small_logo_id ou favicon_id inválido) |

---

## 4. Exemplos de Integração

### React/TypeScript - Upload completo com preview

```typescript
import { useState } from 'react';

interface MenuFormData {
  companyId: string | null;
  theme: {
    name?: string;
    primaryColor?: string;
  };
  logoId: string | null;
  smallLogoId: string | null;
  faviconId: string | null;
}

export function useMenuImageUpload(token: string) {
  const [uploading, setUploading] = useState(false);

  const uploadImage = async (file: File): Promise<{ id: string; url: string }> => {
    const attachmentId = crypto.randomUUID();
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`/api/attachments/${attachmentId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Erro ao fazer upload');
    }

    const data = await response.json();
    return { id: data.attachmentId, url: data.url };
  };

  const saveMenu = async (data: MenuFormData) => {
    const response = await fetch('/api/menus', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        company_id: data.companyId,
        theme: data.theme,
        logo_id: data.logoId,
        small_logo_id: data.smallLogoId,
        favicon_id: data.faviconId,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Erro ao salvar menu');
    }

    return response.json();
  };

  return { uploadImage, saveMenu, uploading };
}
```

### Componente de Upload de Imagem

```tsx
interface ImageUploadProps {
  label: string;
  currentUrl?: string | null;
  onUpload: (id: string, url: string) => void;
  onRemove: () => void;
}

export function ImageUpload({ label, currentUrl, onUpload, onRemove }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(currentUrl ?? null);
  const [loading, setLoading] = useState(false);
  const { uploadImage } = useMenuImageUpload(token);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validação local
    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      alert('Tipo de arquivo inválido. Use PNG ou JPG.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('Arquivo muito grande. Máximo 2MB.');
      return;
    }

    // Preview local
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    // Upload
    setLoading(true);
    try {
      const { id, url } = await uploadImage(file);
      onUpload(id, url);
    } catch (error) {
      alert('Erro ao fazer upload');
      setPreview(currentUrl ?? null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="image-upload">
      <label>{label}</label>
      {preview ? (
        <div className="preview">
          <img src={preview} alt={label} />
          <button onClick={() => { setPreview(null); onRemove(); }}>
            Remover
          </button>
        </div>
      ) : (
        <input
          type="file"
          accept=".png,.jpg,.jpeg"
          onChange={handleFileChange}
          disabled={loading}
        />
      )}
      {loading && <span>Enviando...</span>}
    </div>
  );
}
```

### Formulário Completo de Menu

```tsx
export function MenuSettingsForm({ companyId }: { companyId: string | null }) {
  const [formData, setFormData] = useState<MenuFormData>({
    companyId,
    theme: {},
    logoId: null,
    smallLogoId: null,
    faviconId: null,
  });
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [smallLogoUrl, setSmallLogoUrl] = useState<string | null>(null);
  const [faviconUrl, setFaviconUrl] = useState<string | null>(null);

  const { saveMenu } = useMenuImageUpload(token);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveMenu(formData);
      alert('Menu salvo com sucesso!');
    } catch (error) {
      alert('Erro ao salvar menu');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Configurações do Menu</h2>

      <ImageUpload
        label="Logo Principal"
        currentUrl={logoUrl}
        onUpload={(id, url) => {
          setFormData(prev => ({ ...prev, logoId: id }));
          setLogoUrl(url);
        }}
        onRemove={() => {
          setFormData(prev => ({ ...prev, logoId: null }));
          setLogoUrl(null);
        }}
      />

      <ImageUpload
        label="Logo Pequeno"
        currentUrl={smallLogoUrl}
        onUpload={(id, url) => {
          setFormData(prev => ({ ...prev, smallLogoId: id }));
          setSmallLogoUrl(url);
        }}
        onRemove={() => {
          setFormData(prev => ({ ...prev, smallLogoId: null }));
          setSmallLogoUrl(null);
        }}
      />

      <ImageUpload
        label="Favicon"
        currentUrl={faviconUrl}
        onUpload={(id, url) => {
          setFormData(prev => ({ ...prev, faviconId: id }));
          setFaviconUrl(url);
        }}
        onRemove={() => {
          setFormData(prev => ({ ...prev, faviconId: null }));
          setFaviconUrl(null);
        }}
      />

      <button type="submit">Salvar</button>
    </form>
  );
}
```

---

## 5. Tratamento de Erros

### Validações do Front-end

Antes de enviar o arquivo, valide:

```typescript
function validateImageFile(file: File): string | null {
  const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
  const maxSize = 2 * 1024 * 1024; // 2MB

  if (!validTypes.includes(file.type)) {
    return 'Tipo de arquivo inválido. Use PNG ou JPG.';
  }

  if (file.size > maxSize) {
    return 'Arquivo muito grande. Máximo 2MB.';
  }

  return null;
}
```

### Erros Comuns da API

| Erro | Causa | Solução |
|------|-------|---------|
| `Invalid attachment type` | Tipo de arquivo não suportado | Use apenas PNG, JPG ou JPEG |
| `File too large` | Arquivo > 2MB | Comprima a imagem antes do upload |
| `Attachment not found` | ID do attachment inválido | Verifique se o upload foi concluído com sucesso |
| `Resource not found: Attachment` | Logo/favicon ID não existe | Faça o upload antes de associar ao menu |

### Exemplo de Tratamento de Erro

```typescript
try {
  await saveMenu(formData);
} catch (error) {
  if (error.message.includes('Attachment')) {
    // Attachment não encontrado - provavelmente o upload falhou
    alert('Erro: Uma das imagens não foi encontrada. Faça o upload novamente.');
  } else if (error.message.includes('Invalid')) {
    alert('Dados inválidos. Verifique os campos.');
  } else {
    alert('Erro ao salvar. Tente novamente.');
  }
}
```

---

## Recomendações de UX

1. **Preview local**: Mostre a imagem imediatamente após seleção, antes do upload concluir
2. **Indicador de progresso**: Mostre loading durante o upload
3. **Validação client-side**: Valide tipo e tamanho antes de enviar
4. **Compressão**: Considere comprimir imagens grandes no front-end antes do upload
5. **Retry automático**: Em caso de falha de rede, ofereça opção de tentar novamente
6. **Dimensões recomendadas**:
   - Logo: 400x100px (horizontal) ou 200x200px (quadrado)
   - Small Logo: 64x64px
   - Favicon: 32x32px ou 16x16px
