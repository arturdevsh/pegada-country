# Pegada Country — E-commerce

Loja virtual de moda country adulto e infantil. Corinto, MG.

## Stack

- **Frontend**: React 18 + Vite + TailwindCSS + React Router v6
- **Backend**: Node.js + Express + TypeScript
- **Banco de dados**: PostgreSQL 16 + Prisma ORM
- **Auth**: JWT (access 15min + refresh 7d via HttpOnly cookie)
- **Pagamento**: Mercado Pago Checkout Transparente (PIX + Cartão)
- **Imagens**: Cloudinary
- **Deploy**: Docker Compose

---

## Pré-requisitos

- [Docker](https://www.docker.com/) e Docker Compose v2
- Node.js 20+ (para desenvolvimento local)

---

## Setup rápido (Docker)

```bash
# 1. Clone o repositório
git clone <repo-url>
cd pegada-country

# 2. Copie e configure as variáveis de ambiente
cp .env.example .env
# Edite .env com suas credenciais reais

# 3. Suba todos os serviços
docker compose up --build

# Acesse:
# Frontend: http://localhost
# Backend API: http://localhost:3001/api
```

---

## Desenvolvimento local

### Backend

```bash
cd backend
cp ../.env.example .env
# Ajuste DATABASE_URL para apontar para localhost:5432

npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# Acesse http://localhost:5173
```

---

## Variáveis de ambiente

Todas as variáveis estão documentadas em `.env.example`. As obrigatórias para produção:

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | String de conexão PostgreSQL |
| `JWT_ACCESS_SECRET` | Secret do access token (min 32 chars) |
| `JWT_REFRESH_SECRET` | Secret do refresh token (min 32 chars) |
| `CLOUDINARY_*` | Credenciais do Cloudinary |
| `MP_ACCESS_TOKEN` | Token de acesso do Mercado Pago |
| `MP_WEBHOOK_SECRET` | Secret para validar webhooks do MP |
| `MP_NOTIFICATION_URL` | URL pública para receber notificações do MP |
| `CSRF_SECRET` | Secret para proteção CSRF (min 32 chars) |

---

## Comandos úteis

```bash
# Ver logs de um serviço
docker compose logs -f backend

# Rodar migrations em produção
docker compose exec backend npx prisma migrate deploy

# Abrir Prisma Studio
cd backend && npx prisma studio

# Rebuild de um serviço específico
docker compose up --build backend
```

---

## Estrutura de pastas

```
pegada-country/
├── frontend/          # React + Vite
├── backend/           # Node + Express + TypeScript
│   └── prisma/        # Schema e migrations
├── docker-compose.yml
└── .env.example
```

---

## Primeiro acesso admin

Após rodar o seed (`npx prisma db seed`), um usuário admin é criado:

- **Email**: `admin@pegadacountry.com.br`
- **Senha**: `Admin@123456`

**Troque a senha imediatamente em produção.**
