# 🏥 ClinicaApp — Sistema de Agendamento Inteligente para Clínicas Médicas

Sistema fullstack para gerenciamento de consultas médicas com autenticação JWT, integração com ViaCEP e Open-Meteo, painel administrativo e interface moderna em Vue 3.

---

## 📋 Sumário

- [Sobre o Projeto](#sobre-o-projeto)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Como Rodar o Projeto](#como-rodar-o-projeto)
- [Exemplos de Requisições](#exemplos-de-requisições)
- [Sugestão de Deploy](#sugestão-de-deploy)
- [Melhorias Futuras](#melhorias-futuras)

---

## Sobre o Projeto

O **ClinicaApp** é um sistema completo de agendamento médico desenvolvido como projeto acadêmico de graduação, simulando um produto real com:

- **Autenticação segura** com JWT e bcrypt
- **Gestão de consultas** com validação de conflito de horário
- **Preenchimento automático** de endereço via ViaCEP
- **Alerta climático** usando Open-Meteo — avisa se haverá chuva na data da consulta
- **Painel administrativo** para secretários com filtros e ações de gestão

---

## Tecnologias Utilizadas

### Backend
| Tecnologia | Versão | Uso |
|---|---|---|
| Node.js | 18+ | Ambiente de execução |
| Express | 4.x | Framework web da API REST |
| MongoDB | 7+ | Banco de dados NoSQL |
| Mongoose | 8.x | ODM para MongoDB |
| JSON Web Token | 9.x | Autenticação stateless |
| bcryptjs | 2.x | Hash seguro de senhas |
| express-validator | 7.x | Validação de inputs da API |
| Axios | 1.x | Chamadas às APIs externas |
| dotenv | 16.x | Gestão de variáveis de ambiente |

### Frontend
| Tecnologia | Versão | Uso |
|---|---|---|
| Vue.js | 3.4 | Framework reativo |
| Vue Router | 4.x | Roteamento SPA |
| Vite | 5.x | Bundler / Dev server |
| Axios | 1.x | Consumo da API |

### APIs Externas
| API | Uso |
|---|---|
| [ViaCEP](https://viacep.com.br) | Busca de endereço por CEP (gratuita) |
| [Open-Meteo](https://open-meteo.com) | Previsão do tempo (100% gratuita, sem API key) |

---

## Funcionalidades

### 👤 Autenticação
- Cadastro de usuários com perfis: **Paciente** e **Secretário(a)**
- Login com geração de JWT (validade configurável, padrão 7 dias)
- Senhas criptografadas com bcrypt (salt rounds: 12)
- Middleware de autenticação em todas as rotas privadas
- Autorização baseada em roles (paciente vê apenas seus agendamentos)

### 📅 Agendamentos
- Criação de consulta com: paciente, médico, especialidade, data, horário, endereço e observações
- **Validação de conflito de horário** — impede dois agendamentos no mesmo slot
- Listagem paginada com filtros por data e usuário
- Cancelamento (soft delete — preserva histórico)
- Edição de agendamentos existentes

### 📍 Integração ViaCEP
- Busca de endereço ao informar o CEP no formulário de agendamento
- Preenchimento automático de logradouro, bairro, cidade e estado

### 🌤️ Integração Open-Meteo
- Verificação automática da previsão do tempo para a cidade e data da consulta
- Exibição de alerta visual se houver previsão de chuva ou trovoada

### 🖥️ Painel Administrativo (Secretários)
- Visualização de todos os agendamentos do sistema
- Filtros por data e status
- Marcação de consultas como concluídas
- Cancelamento de consultas
- Contadores de status no topo

---

## Arquitetura

```
AgendamentoClinica/
├── backend/
│   ├── server.js                    # Entry point
│   ├── .env.example
│   └── src/
│       ├── config/db.js             # Conexão MongoDB
│       ├── models/
│       │   ├── User.js              # Schema usuário (bcrypt hook)
│       │   └── Appointment.js       # Schema consulta (indexes)
│       ├── middlewares/
│       │   ├── auth.js              # JWT + autorização por role
│       │   └── errorHandler.js      # Tratamento centralizado de erros
│       ├── controllers/
│       │   ├── AuthController.js
│       │   ├── AppointmentController.js
│       │   ├── AddressController.js
│       │   └── WeatherController.js
│       ├── routes/
│       │   ├── auth.js
│       │   ├── appointments.js
│       │   ├── address.js
│       │   └── weather.js
│       └── services/
│           ├── viaCepService.js     # Integração ViaCEP
│           └── weatherService.js   # Integração Open-Meteo
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── .env.example
    └── src/
        ├── main.js
        ├── App.vue
        ├── api/
        │   ├── http.js              # Axios instance + interceptors
        │   └── index.js             # Funções de API por domínio
        ├── composables/
        │   ├── useAuth.js           # Estado global de autenticação
        │   ├── useAppointments.js   # CRUD de consultas
        │   ├── useAddress.js        # Busca por CEP
        │   └── useWeather.js        # Previsão do tempo
        ├── router/
        │   └── index.js             # Rotas + navigation guards
        ├── components/
        │   └── AppNavbar.vue
        ├── views/
        │   ├── LoginView.vue
        │   ├── RegisterView.vue
        │   ├── DashboardView.vue
        │   ├── NewAppointmentView.vue
        │   └── AdminView.vue
        └── assets/
            └── main.css             # Design system completo
```

---

## Como Rodar o Projeto

### Pré-requisitos
- Node.js 18+
- MongoDB rodando localmente (`mongod` na porta 27017) ou uma connection string do MongoDB Atlas

### 1. Clonar e configurar o Backend

```bash
cd backend

# Copiar e editar o arquivo de variáveis de ambiente
copy .env.example .env
```

Edite o arquivo `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/agendamento_clinica
JWT_SECRET=troque_por_uma_chave_muito_forte_aqui_123!
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

```bash
# Instalar dependências e rodar
npm install
npm run dev
```

A API estará disponível em: `http://localhost:5000`

### 2. Configurar e rodar o Frontend

```bash
cd frontend

# Copiar e editar variáveis
copy .env.example .env
```

Edite `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm install
npm run dev
```

O frontend estará disponível em: `http://localhost:5173`

---

## Exemplos de Requisições

### Cadastro de usuário
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Ana Silva",
  "email": "ana@exemplo.com",
  "password": "senha123",
  "role": "patient"
}
```

**Resposta (201):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "65f1a2b3c4d5e6f7a8b9c0d1",
    "name": "Ana Silva",
    "email": "ana@exemplo.com",
    "role": "patient"
  }
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "ana@exemplo.com",
  "password": "senha123"
}
```

### Criar agendamento (requer Bearer token)
```http
POST /api/appointments
Authorization: Bearer <token>
Content-Type: application/json

{
  "patientName": "Ana Silva",
  "doctor": "Dr. Carlos Mendes",
  "specialty": "Cardiologia",
  "date": "2026-04-15",
  "time": "10:00",
  "address": {
    "cep": "01310-100",
    "logradouro": "Av. Paulista",
    "numero": "1000",
    "bairro": "Bela Vista",
    "cidade": "São Paulo",
    "uf": "SP"
  },
  "notes": "Primeira consulta, trazer exames anteriores"
}
```

### Buscar endereço por CEP
```http
GET /api/address/01310100
Authorization: Bearer <token>
```

**Resposta:**
```json
{
  "address": {
    "cep": "01310-100",
    "logradouro": "Avenida Paulista",
    "bairro": "Bela Vista",
    "cidade": "São Paulo",
    "uf": "SP"
  }
}
```

### Previsão do tempo
```http
GET /api/weather?city=São Paulo&date=2026-04-15
Authorization: Bearer <token>
```

**Resposta:**
```json
{
  "forecast": {
    "city": "São Paulo",
    "date": "2026-04-15",
    "willRain": true,
    "description": "chuva leve",
    "precipitationMm": 5.2,
    "precipitationProbability": 80,
    "temperature": {
      "max": 25,
      "min": 18,
      "avg": 22
    },
    "weatherCode": 61,
    "source": "Open-Meteo (gratuito)"
  }
}
```

---

## Sugestão de Deploy

### Backend — [Render](https://render.com)
1. Crie um novo **Web Service** no Render
2. Conecte ao repositório GitHub
3. Configure: `Build Command: npm install`, `Start Command: npm start`
4. Adicione as variáveis de ambiente no painel do Render
5. Use MongoDB Atlas como banco de dados em nuvem (tier gratuito)

### Frontend — [Vercel](https://vercel.com)
1. Importe o repositório no Vercel
2. Configure: `Root Directory: frontend`, `Framework: Vite`
3. Adicione a variável `VITE_API_URL` apontando para a URL do Render

### Alternativa all-in-one — [Railway](https://railway.app)
- Railway suporta MongoDB, Node.js e frontends estáticos no mesmo projeto
- Ideal para dev e demos rápidas

---

## Melhorias Futuras

| Melhoria | Justificativa |
|---|---|
| **Refresh Token** | Permite renovar sessões sem pedir login novamente |
| **Cache de CEP** | Evita chamadas repetidas à ViaCEP para o mesmo CEP (Redis ou Map local) |
| **Cache de previsão do tempo** | Mesma cidade/data pode ser consultada várias vezes — 1 req/hora é suficiente |
| **Envio de e-mail de confirmação** | Usar Nodemailer + confirmação por link |
| **Notificações push** | Lembrete 1h antes da consulta via Web Push API |
| **Testes automatizados** | Jest para backend, Vitest + Vue Test Utils para frontend |
| **Rate limiting** | `express-rate-limit` nas rotas de autenticação para prevenir brute force |
| **Upload de documentos** | Paciente anexa exames ao agendamento (Cloudinary ou S3) |

---

## Licença

Este projeto foi desenvolvido para fins acadêmicos. Sinta-se livre para utilizá-lo como base de estudos.
