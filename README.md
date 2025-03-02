# Configuração do Ambiente - Projeto JWT

Este projeto utiliza variáveis de ambiente para configurar as chaves de autenticação JWT. Para garantir o funcionamento correto, siga as instruções abaixo.

---

## 📌 Passo 1: Criar o Arquivo `.env`

Antes de iniciar o projeto, copie o arquivo de exemplo `.env.example` para um novo arquivo chamado `.env`:

```sh
cp .env.example .env
```

Em seguida, abra o arquivo `.env` e preencha as variáveis conforme necessário.

---

## 🔐 Passo 2: Gerar Chaves RSA e Converter para Base64

Este projeto usa chaves **RSA** para assinar e validar tokens JWT. Você precisará gerar e converter essas chaves para **Base64** antes de adicioná-las ao arquivo `.env`.

### 📌 Gerando as Chaves RSA

Execute os seguintes comandos no terminal:

```sh
# Gerar chave privada para o Access Token
openssl genpkey -algorithm RSA -out jwt_access_private.pem

# Gerar chave pública correspondente
openssl rsa -pubout -in jwt_access_private.pem -out jwt_access_public.pem

# Gerar chave privada para o Refresh Token
openssl genpkey -algorithm RSA -out jwt_refresh_private.pem

# Gerar chave pública correspondente
openssl rsa -pubout -in jwt_refresh_private.pem -out jwt_refresh_public.pem
```

### 📌 Convertendo as Chaves para Base64

Após gerar as chaves, converta cada uma para **Base64** para armazená-las corretamente no `.env`:

```sh
# Converter as chaves privadas e públicas para Base64
base64 -w 0 jwt_access_private.pem > jwt_access_private.b64
base64 -w 0 jwt_access_public.pem > jwt_access_public.b64
base64 -w 0 jwt_refresh_private.pem > jwt_refresh_private.b64
base64 -w 0 jwt_refresh_public.pem > jwt_refresh_public.b64
```

> ⚠️ O parâmetro `-w 0` evita quebras de linha na saída Base64.

Agora, abra cada arquivo `.b64` gerado, copie o conteúdo e cole no `.env` da seguinte forma:

```env
# JWT (Base64 Encoded)
JWT_ACCESS_PRIVATE_KEY="BASE64_DA_CHAVE_AQUI"
JWT_ACCESS_PUBLIC_KEY="BASE64_DA_CHAVE_AQUI"
JWT_ACCESS_EXPIRES_IN_HOURS=1

JWT_REFRESH_PRIVATE_KEY="BASE64_DA_CHAVE_AQUI"
JWT_REFRESH_PUBLIC_KEY="BASE64_DA_CHAVE_AQUI"
JWT_REFRESH_EXPIRES_IN_HOURS=78
```

---

## 🚀 Passo 3: Rodar o Projeto

Após configurar as variáveis de ambiente, inicie o projeto normalmente:

```sh
# Exemplo para Node.js
yarn
yarn start:dev
```

---

## 📜 Notas

- **NUNCA** compartilhe suas chaves privadas!
- Se precisar regenerar as chaves, siga os passos acima novamente.
- Caso tenha problemas, verifique se as chaves no `.env` estão corretamente formatadas e decodificadas.

---

Agora você pode rodar o projeto com segurança! 🚀🔥
