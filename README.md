# CRM Elcio

CRM para um estúdio de uma pessoa só que vende landing pages e pacotes de artes para social media.
Acompanha cada cliente do primeiro contato ao negócio fechado.

**Fase 1 (esta versão):** login, clientes e contatos com histórico, catálogo de serviços, pipeline de vendas em kanban e painel inicial.

Feito com Next.js 16 (TypeScript), Tailwind CSS 4, componentes próprios no estilo shadcn/ui (Radix + Tailwind) e Supabase (Postgres + Auth). Publicação na Vercel.

---

## Colocar no ar (passo a passo, uma vez só)

### 1. Criar o projeto no Supabase

1. Entre em [supabase.com](https://supabase.com), clique em **New project**, dê um nome (ex.: `crm-elcio`), escolha a região **South America (São Paulo)** e uma senha forte para o banco. Guarde essa senha.
2. Quando o projeto terminar de criar, abra **SQL Editor > New query**.
3. Copie todo o conteúdo de [`supabase/migrations/20261211000000_fase_1.sql`](supabase/migrations/20261211000000_fase_1.sql), cole e clique em **Run**. Isso cria as tabelas, as regras de segurança e o catálogo inicial.

### 2. Criar o seu login

1. Em **Authentication > Users**, clique em **Add user > Create new user**.
2. Informe o seu e-mail e uma senha, e marque **Auto Confirm User**.
3. Ao criar o usuário, o catálogo já recebe os dois serviços: Landing page (a partir de R$ 1.000) e Pacote de artes para social media (a partir de R$ 500 por mês).
4. Em **Authentication > Sign In / Providers**, desligue **Allow new users to sign up**. Assim ninguém mais consegue criar conta no seu CRM.

### 3. Pegar as chaves

Em **Project Settings > API Keys** (ou no botão **Connect** no topo):

- **Project URL** → vai em `NEXT_PUBLIC_SUPABASE_URL`
- **Publishable key** (`sb_publishable_...`) → vai em `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  (Projetos antigos mostram a **anon key**; ela também funciona nesse lugar.)

Essas duas são públicas por natureza: os dados ficam protegidos pelas regras de segurança do banco, que só deixam o seu usuário ver as suas linhas. **Nunca** coloque a `service_role` / `secret key` no app nem no repositório.

### 4. Publicar na Vercel

1. Em [vercel.com](https://vercel.com), **Add New > Project** e importe este repositório do GitHub.
2. Em **Environment Variables**, cadastre as duas variáveis do passo 3.
3. Clique em **Deploy**. A cada mudança no branch principal, a Vercel publica sozinha.
4. Opcional: em **Supabase > Authentication > URL Configuration**, coloque o endereço da Vercel em **Site URL**.

---

## Rodar no computador

```bash
cp .env.example .env.local   # preencha com as chaves do passo 3
npm install
npm run dev                  # abre em http://localhost:3000
```

### Supabase local (opcional, precisa do Docker)

```bash
npx supabase start           # sobe banco e login locais e aplica as migrations
```

O comando mostra a URL e a publishable key locais para colocar no `.env.local`. Crie um usuário de teste pelo Studio local ou pela API admin.

---

## Estrutura

```
src/
  app/
    login/              tela de entrada e ações de login/logout
    (app)/              telas internas (exigem login)
      page.tsx          painel
      pipeline/         kanban de negócios
      clientes/         lista, cadastro e ficha do cliente
      servicos/         catálogo de serviços
  components/           interface (pranchetas, formulários, kanban)
  lib/
    actions/            Server Actions (gravam no Supabase)
    data.ts             consultas
    stages.ts           etapas do funil e suas cores
  proxy.ts              renova a sessão e protege as rotas
supabase/
  migrations/           SQL do banco (tabelas, RLS, catálogo inicial)
```

## Visual

A interface trata cada tela como uma prancheta branca sobre a área de trabalho cinza, com o nome do quadro acima, como num arquivo de layout. As seis etapas do funil têm uma cor cada e formam a paleta que vira a marca do app, a barra do painel e o topo das colunas do kanban. O cartão arrastado no pipeline ganha as alças de seleção de um editor de design.

- Fonte: Schibsted Grotesk
- Cores base: área de trabalho `#E4E6EA`, prancheta `#FFFFFF`, tinta `#18202E`, grafite `#5E6675`, magenta de destaque `#C8125F`

## Próximas fases

2. Propostas com link e PDF, contratos, projetos com etapas e tarefas, atendimento básico
3. Financeiro: parcelas, contas a receber, Pix e boleto
4. Briefing por link, aprovação de layouts, portal do cliente, assinatura eletrônica, WhatsApp
