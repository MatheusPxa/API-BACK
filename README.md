# API de Agendamento de Consultas

API REST para gerenciamento de agendamento de consultas entre profissionais da saude e pacientes.

## Tecnologias

- AdonisJS 6
- PostgreSQL
- Lucid ORM
- JWT (Access Tokens)

## Instalacao

```bash
# Clonar repositorio
git clone <url-do-repositorio>
cd agendamento-consultas

# Instalar dependencias
npm install

# Configurar variaveis de ambiente
cp .env.example .env
```

Edite o arquivo `.env` com as configuracoes do seu banco de dados:

```
DB_HOST=127.0.0.1
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=sua_senha
DB_DATABASE=agendamento_consultas
```

## Executando

```bash
# Criar banco de dados (PostgreSQL)
psql -U postgres -c "CREATE DATABASE agendamento_consultas;"

# Rodar migrations
node ace migration:run

# Iniciar servidor de desenvolvimento
npm run dev
```

A API estara disponivel em `http://localhost:3333`

## Rotas da API

### Autenticacao

| Metodo | Rota | Descricao | Autenticacao |
|--------|------|-----------|--------------|
| POST | /auth/register | Cadastro de usuario | Nao |
| POST | /auth/login | Login do usuario | Nao |

### Profissionais

| Metodo | Rota | Descricao | Autenticacao |
|--------|------|-----------|--------------|
| POST | /profissionais | Cadastrar profissional | Nao |
| GET | /profissionais | Listar profissionais | Sim |
| GET | /profissionais/:id | Visualizar profissional | Sim |

### Disponibilidades

| Metodo | Rota | Descricao | Autenticacao |
|--------|------|-----------|--------------|
| POST | /disponibilidades | Cadastrar disponibilidade | Sim (Profissional) |
| GET | /disponibilidades/:profissional_id | Listar disponibilidades | Sim |

### Consultas

| Metodo | Rota | Descricao | Autenticacao |
|--------|------|-----------|--------------|
| POST | /consultas | Agendar consulta | Sim (Paciente) |
| GET | /consultas | Listar consultas do paciente | Sim (Paciente) |
| PUT | /consultas/:id | Atualizar consulta | Sim (Paciente) |
| DELETE | /consultas/:id | Cancelar consulta | Sim (Paciente) |

## Exemplos de Requisicoes

### POST /auth/register

Cadastro de paciente:
```json
{
  "nome": "Maria Santos",
  "email": "maria@email.com",
  "password": "123456",
  "tipo": "paciente"
}
```

Cadastro de profissional:
```json
{
  "nome": "Dr. Carlos Silva",
  "email": "carlos@clinica.com",
  "password": "123456",
  "tipo": "profissional",
  "especialidade": "Cardiologia"
}
```

Resposta:
```json
{
  "user": {
    "id": 1,
    "nome": "Maria Santos",
    "email": "maria@email.com",
    "tipo": "paciente"
  },
  "token": "oat_xxx..."
}
```

### POST /auth/login

```json
{
  "email": "maria@email.com",
  "password": "123456"
}
```

Resposta:
```json
{
  "user": {
    "id": 1,
    "nome": "Maria Santos",
    "email": "maria@email.com",
    "tipo": "paciente"
  },
  "token": "oat_xxx..."
}
```

### POST /profissionais

```json
{
  "nome": "Dra. Ana Costa",
  "email": "ana@clinica.com",
  "password": "123456",
  "especialidade": "Dermatologia"
}
```

Resposta:
```json
{
  "id": 1,
  "especialidade": "Dermatologia",
  "usuario": {
    "id": 1,
    "nome": "Dra. Ana Costa",
    "email": "ana@clinica.com"
  }
}
```

### GET /profissionais

Header: `Authorization: Bearer <token>`

Resposta:
```json
[
  {
    "id": 1,
    "especialidade": "Cardiologia",
    "usuario": {
      "id": 1,
      "nome": "Dr. Carlos Silva",
      "email": "carlos@clinica.com"
    }
  }
]
```

### POST /disponibilidades

Header: `Authorization: Bearer <token>` (token do profissional)

```json
{
  "dia_da_semana": 1,
  "hora_inicio": "08:00",
  "hora_fim": "12:00"
}
```

Dias da semana: 0 = Domingo, 1 = Segunda, ..., 6 = Sabado

Resposta:
```json
{
  "id": 1,
  "profissionalId": 1,
  "diaDaSemana": 1,
  "horaInicio": "08:00",
  "horaFim": "12:00",
  "createdAt": "2026-01-11T00:00:00.000Z",
  "updatedAt": "2026-01-11T00:00:00.000Z"
}
```

### GET /disponibilidades/:profissional_id

Header: `Authorization: Bearer <token>`

Resposta:
```json
[
  {
    "id": 1,
    "profissionalId": 1,
    "diaDaSemana": 1,
    "horaInicio": "08:00:00",
    "horaFim": "12:00:00",
    "createdAt": "2026-01-11T00:00:00.000Z",
    "updatedAt": "2026-01-11T00:00:00.000Z"
  }
]
```

### POST /consultas

Header: `Authorization: Bearer <token>` (token do paciente)

```json
{
  "profissional_id": 1,
  "data": "2026-01-13",
  "hora": "09:00"
}
```

Resposta:
```json
{
  "id": 1,
  "pacienteId": 1,
  "profissionalId": 1,
  "data": "2026-01-13",
  "hora": "09:00",
  "status": "agendada",
  "createdAt": "2026-01-11T00:00:00.000Z",
  "updatedAt": "2026-01-11T00:00:00.000Z"
}
```

### GET /consultas

Header: `Authorization: Bearer <token>` (token do paciente)

Resposta:
```json
[
  {
    "id": 1,
    "data": "2026-01-13T00:00:00.000Z",
    "hora": "09:00:00",
    "status": "agendada",
    "profissional": {
      "id": 1,
      "especialidade": "Cardiologia",
      "nome": "Dr. Carlos Silva"
    }
  }
]
```

### PUT /consultas/:id

Header: `Authorization: Bearer <token>` (token do paciente)

```json
{
  "data": "2026-01-14",
  "hora": "10:00",
  "status": "concluída"
}
```

Todos os campos sao opcionais.

Resposta:
```json
{
  "id": 1,
  "pacienteId": 1,
  "profissionalId": 1,
  "data": "2026-01-14T00:00:00.000Z",
  "hora": "10:00",
  "status": "concluída",
  "createdAt": "2026-01-11T00:00:00.000Z",
  "updatedAt": "2026-01-11T00:00:00.000Z"
}
```

### DELETE /consultas/:id

Header: `Authorization: Bearer <token>` (token do paciente)

Resposta:
```json
{
  "message": "Consulta cancelada com sucesso"
}
```

## Regras de Negocio

- Nao e permitido agendar consulta fora dos horarios de disponibilidade do profissional
- Nao e permitido mais de uma consulta no mesmo horario para o mesmo profissional
- Apenas o paciente autenticado pode cancelar suas proprias consultas
- Consultas canceladas nao podem ser atualizadas

## Estrutura do Projeto

```
agendamento-consultas/
├── app/
│   ├── controllers/
│   │   ├── auth_controller.ts
│   │   ├── consultas_controller.ts
│   │   ├── disponibilidades_controller.ts
│   │   └── profissionais_controller.ts
│   ├── models/
│   │   ├── user.ts
│   │   ├── profissional.ts
│   │   ├── paciente.ts
│   │   ├── disponibilidade.ts
│   │   └── consulta.ts
│   └── validators/
│       ├── auth.ts
│       ├── consulta.ts
│       ├── disponibilidade.ts
│       └── profissional.ts
├── database/
│   └── migrations/
├── config/
├── start/
│   ├── routes.ts
│   └── kernel.ts
└── package.json
```
