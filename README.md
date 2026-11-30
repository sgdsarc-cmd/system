# Sistema de Gestão de Demandas e Processos Institucionais

## Stack Tecnológico

- **Framework:** Next.js 14 (App Router) + TypeScript
- **Estilização:** Tailwind CSS + shadcn/ui
- **Banco de Dados:** PostgreSQL (Neon)
- **ORM:** Prisma
- **Autenticação:** NextAuth.js + Nodemailer (Gmail SMTP)
- **Validação:** Zod + React Hook Form

---

## Pré-requisitos

Antes de começar, instale na sua máquina:

| Ferramenta | Versão mínima | Download |
|---|---|---|
| Node.js | 18.17.0 | https://nodejs.org |
| npm | 9.x | (incluso com Node) |
| Git | qualquer | https://git-scm.com |
| VS Code | qualquer | https://code.visualstudio.com |

---

## Configuração Local (Passo a Passo)

### Passo 1 — Clonar o repositório

Abra o terminal no VS Code (`Ctrl + '`) e execute:

```bash
git clone https://github.com/SEU_USUARIO/gestao-demandas.git
cd gestao-demandas
```

---

### Passo 2 — Instalar as dependências

```bash
npm install
```

> Aguarde o npm baixar todos os pacotes (~2-3 minutos na primeira vez).

---

### Passo 3 — Configurar as variáveis de ambiente

Copie o arquivo de exemplo:

```bash
# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

Abra o arquivo `.env` no VS Code e preencha cada variável:

#### 3.1 — Banco de Dados (Neon)

1. Acesse https://neon.tech e crie uma conta gratuita
2. Crie um novo projeto (ex: `gestao-demandas`)
3. Na aba **Connection Details**, copie a **Connection string**
4. Cole no `.env`:

```env
DATABASE_URL="postgresql://usuario:senha@host/banco?sslmode=require"
```

#### 3.2 — NextAuth Secret

Gere uma chave secreta segura. No terminal do VS Code:

```bash
# Se tiver OpenSSL instalado:
openssl rand -base64 32

# Alternativa via Node.js:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Cole o resultado no `.env`:

```env
NEXTAUTH_SECRET="resultado_do_comando_acima"
NEXTAUTH_URL="http://localhost:3000"
```

#### 3.3 — Gmail SMTP (Nodemailer)

1. Acesse sua conta Google → **Conta Google → Segurança**
2. Ative a **Verificação em duas etapas** (obrigatório)
3. Acesse **Senhas de app** → Selecione "Outro (nome personalizado)"
4. Digite `SGD` e clique em **Gerar**
5. Copie a senha gerada (formato: `xxxx xxxx xxxx xxxx`)

```env
GMAIL_USER="seuemail@gmail.com"
GMAIL_APP_PASSWORD="xxxx xxxx xxxx xxxx"
EMAIL_FROM="SGD <seuemail@gmail.com>"

ACESSO A CONTA GOOGLE
CONTA = sgdsarc@gmail.com
PALAVRA CHAVE = xsoi lclf cfxt najt

```

---

### Passo 4 — Configurar o banco de dados

#### 4.1 — Gerar o cliente Prisma

```bash
npm run db:generate
```

#### 4.2 — Criar as tabelas no Neon

```bash
npm run db:push
```

> Este comando lê o `prisma/schema.prisma` e cria todas as tabelas no banco.

#### 4.3 — Popular o banco com dados iniciais

```bash
npm run db:seed
```

Após o seed, você verá:

```
✅ Status criados
✅ Áreas criadas
✅ Níveis criados
✅ DREs criadas
✅ Municípios criados
✅ Políticas criadas
✅ Programas criados
✅ Usuário admin criado  →  email: admin@seduc.mt.gov.br | senha: Admin@123
🎉 Seed concluído com sucesso!
```

---

### Passo 5 — Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

Acesse: **http://localhost:3000**

**Credenciais do admin:**
- E-mail: `admin@seduc.mt.gov.br`
- Senha: `Admin@123`

> Troque a senha do admin após o primeiro login!

---

## Scripts Disponíveis

```bash
npm run dev          # Servidor de desenvolvimento (http://localhost:3000)
npm run build        # Build de produção
npm run start        # Servidor de produção (rodar após build)
npm run lint         # Verificar erros de lint

npm run db:generate  # Gerar/atualizar o Prisma Client
npm run db:push      # Sincronizar schema com o banco (dev)
npm run db:migrate   # Criar migration (produção)
npm run db:studio    # Abrir Prisma Studio (visualizador do banco)
npm run db:seed      # Popular banco com dados iniciais
```

---

## Extensões Recomendadas para VS Code

Instale pelo menu **Extensions** (`Ctrl+Shift+X`):

| Extensão | ID |
|---|---|
| Prisma | `Prisma.prisma` |
| Tailwind CSS IntelliSense | `bradlc.vscode-tailwindcss` |
| ES7+ React Snippets | `dsznajder.es7-react-js-snippets` |
| Auto Rename Tag | `formulahendry.auto-rename-tag` |
| GitLens | `eamodio.gitlens` |
| Error Lens | `usernamehw.errorlens` |
| Pretty TypeScript Errors | `yoavbls.pretty-ts-errors` |

---

## Estrutura de Pastas

```
gestao-demandas/
├── app/
│   ├── (auth)/              # Rotas públicas de autenticação
│   │   ├── login/
│   │   ├── register/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   ├── (dashboard)/         # Rotas protegidas
│   │   ├── dashboard/
│   │   ├── demandas/
│   │   ├── processos/
│   │   ├── relatorios/
│   │   └── admin/
│   ├── api/                 # Route Handlers (backend)
│   │   ├── auth/[...nextauth]/
│   │   ├── demands/
│   │   ├── users/
│   │   └── processes/
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── forms/               # Formulários
│   ├── layout/              # Sidebar, Header
│   ├── shared/              # Providers, utilitários
│   └── ui/                  # shadcn/ui components
├── lib/
│   ├── auth/                # NextAuth config + helpers RBAC
│   ├── db/                  # Prisma singleton
│   ├── email/               # Nodemailer + templates
│   ├── validations/         # Schemas Zod
│   └── utils/               # Funções auxiliares
├── prisma/
│   ├── schema.prisma        # Modelagem de dados
│   └── seed.ts              # Dados iniciais
├── types/                   # Types TypeScript globais
├── middleware.ts             # Proteção de rotas
├── .env.example             # Variáveis (NÃO commitar o .env)
└── .gitignore
```

---

## Perfis de Acesso (RBAC)

| Perfil | Acesso |
|---|---|
| **ADMIN** | Acesso total — usuários, configurações, todos os módulos |
| **GESTOR** | Dashboard, demandas, processos, relatórios |
| **ANALISTA** | Dashboard, demandas, processos |
| **USUARIO** | Dashboard, apenas suas próprias demandas |

---

## Solução de Problemas

**Erro: `Environment variable not found: DATABASE_URL`**
→ Verifique se o arquivo `.env` existe e está preenchido corretamente.

**Erro: `P1001: Can't reach database server`**
→ Verifique a string de conexão do Neon. Certifique-se de incluir `?sslmode=require`.

**Erro: `Module not found`**
→ Execute `npm install` novamente.

**Seed falha com erro de constraint**
→ Execute `npm run db:push` antes do seed para garantir que as tabelas existam.

**E-mails não estão sendo enviados**
→ Confirme que a **Senha de App** do Gmail foi gerada corretamente (não é a senha normal da conta).

**OBEJTIVOS DA PLATAFORMA**
→ Sistema de Gestão de Demandas e Processos do Regime de Colaboração: É uma solução tecnológica estruturante concebida para modernizar a governança e o fluxo operacional entre o Estado e os 142 municípios mato-grossenses.
A plataforma permitirá o monitoramento em tempo real de projetos, convênios e parcerias municipalistas, elevando a capacidade de execução das políticas educacionais e otimizando a aplicação dos recursos públicos em todo o Estado de Mato Grosso.
