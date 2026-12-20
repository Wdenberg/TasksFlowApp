TaskFlow

<p align="center">
  <img src="./assets/icon.png" alt="TaskFlow" width="120" />
</p>

<h3 align="center">Modern task management for focused productivity.</h3>

<p align="center">
  React Native + Expo + TypeScript + Expo Router + Zustand + Axios
</p>

✨ Sobre o projeto

TaskFlow é um aplicativo mobile de gerenciamento de tarefas focado em produtividade, organização e execução rápida.

O projeto foi desenvolvido com arquitetura modular, tipagem forte, integração com API REST real, armazenamento seguro de autenticação e componentes reutilizáveis para iOS e Android.

Principais objetivos

- Criar e organizar tarefas rapidamente
- Acompanhar progresso e prioridades
- Trabalhar com subtarefas
- Manter uma experiência visual premium
- Separar UI, estado e comunicação com a API
- Facilitar manutenção e evolução do produto

🚀 Funcionalidades

Autenticação

- Cadastro de usuário
- Login
- Persistência de sessão
- Token armazenado com expo-secure-store
- Rotas protegidas
- Tratamento automático de sessão expirada
- Logout com limpeza do estado global

Tarefas

- Criar tarefa
- Listar tarefas
- Visualizar detalhes
- Editar tarefa
- Excluir tarefa
- Concluir tarefa
- Alterar status
- Alterar prioridade
- Definir data de vencimento
- Pull-to-refresh
- Loading, empty e error states

Subtarefas

- Criar subtarefa
- Marcar/desmarcar subtarefa
- Excluir subtarefa
- Progresso calculado a partir das subtarefas

Dashboard

- Saudação personalizada
- Data atual
- Avatar
- Estatísticas reais
- Indicador de produtividade
- Filtros temporais
- Acesso rápido à criação de tarefa

Filtros

Filtros suportados diretamente pela API:

- Status
- Prioridade

Filtros temporais derivados localmente:

- Recently
- Today
- Upcoming
- Later

Perfil

- Visualizar perfil
- Editar nome
- Editar e-mail
- Atualizar senha
- Logout seguro

🎨 Identidade visual

O TaskFlow segue uma direção Premium Productivity / Modern Task Manager:

- Fundo neutro claro
- Cards brancos
- Azul como cor primária
- Amarelo/laranja como destaque
- Tipografia escura
- Bordas arredondadas
- Sombras suaves
- Componentes touch-friendly
- Hierarquia visual clara
- Animações discretas

O Design System está centralizado em:

src/constants/
├── colors.ts
├── spacing.ts
├── typography.ts
├── radius.ts
└── theme.ts

🧱 Stack

| Tecnologia | Uso |
| --- | --- |
| React Native | Interface mobile |
| Expo | Plataforma de desenvolvimento |
| TypeScript | Tipagem estática |
| Expo Router | Navegação e rotas protegidas |
| Zustand | Estado global |
| Axios | Cliente HTTP |
| Expo SecureStore | Persistência segura do token |
| React Hooks | Estado e ciclo de vida |
| StyleSheet | Estilos nativos |
| React Native Animated | Animações leves |
| DateTimePicker | Seleção de datas |

Princípios

- Clean Code
- SOLID quando aplicável
- DRY
- Single Responsibility
- Componentização
- Tipagem forte
- Zero any
- Sem @ts-ignore
- Services centralizados
- Erros normalizados
- Nenhum endpoint inventado

📁 Estrutura

TaskFlow-App/
├── app/
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── +not-found.tsx
│   │
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   └── register.tsx
│   │
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── tasks.tsx
│   │   └── profile.tsx
│   │
│   ├── tasks/
│   │   ├── create.tsx
│   │   ├── [id].tsx
│   │   └── edit/
│   │   └── [id].tsx
│   │
│   └── profile/
│       └── edit.tsx
│
├── src/
│   ├── components/
│   ├── constants/
│   ├── hooks/
│   ├── services/
│   ├── stores/
│   ├── types/
│   └── utils/
│
├── assets/
├── .env.example
├── app.json
├── package.json
└── tsconfig.json

🏗️ Arquitetura

Expo Router
↓
Screens / Tabs
↓
Reusable Components
↓
Zustand Stores
↓
API Services
↓
Axios Instance
↓
TaskFlow REST API

Responsabilidades

- Screens — composição de telas, interação e navegação.
- Components — UI reutilizável.
- Stores — estado global e coordenação das operações.
- Services — comunicação HTTP.
- Types — contratos da aplicação e da API.
- Utils — validação, datas, formatação e regras puras.

🔐 Autenticação

Fluxo de login:

Login
↓
POST /api/v1/auth/login
↓
Token
↓
SecureStore
↓
Zustand
↓
Protected Routes

As requisições autenticadas usam:

Authorization: Bearer TOKEN

Tokens e senhas não são logados nem hardcoded.

Sessão expirada

Ao receber 401 Unauthorized:

401
↓
remove token
↓
clear user state
↓
clear task state
↓
isAuthenticated = false
↓
Login

🌐 API

Base URL

https://task-api-9vu0.onrender.com

Configurável com:

EXPO_PUBLIC_API_URL=https://task-api-9vu0.onrender.com

Auth

- POST /api/v1/auth/register
- POST /api/v1/auth/login

User

- GET /api/v1/users/profile
- PUT /api/v1/users/profile

Tasks

- POST /api/v1/tasks
- GET /api/v1/tasks
- GET /api/v1/tasks/{id}
- PUT /api/v1/tasks/{id}
- DELETE /api/v1/tasks/{id}
- PATCH /api/v1/tasks/{id}/complete

Filters

- GET /api/v1/tasks/status/{status}
- GET /api/v1/tasks/priority/{priority}

Subtasks

- POST /api/v1/tasks/{id}/subtasks
- PATCH /api/v1/tasks/{taskId}/subtasks/{subtaskId}/toggle
- DELETE /api/v1/tasks/{taskId}/subtasks/{subtaskId}

O aplicativo utiliza exclusivamente os endpoints documentados.

📊 Modelo de Task

export type TaskStatus =
| 'PENDING'
| 'IN_PROGRESS'
| 'COMPLETED'
| 'CANCELLED';

export type TaskPriority =
| 'LOW'
| 'MEDIUM'
| 'HIGH'
| 'URGENT';

export interface Subtask {
id: string;
title: string;
completed: boolean;
}

export interface Task {
id: string;
title: string;
description: string;
status: TaskStatus;
priority: TaskPriority;
dueDate: string;
createdAt: string;
updatedAt: string;
subtasks: Subtask[];
}

⚙️ Instalação

Requisitos

- Node.js
- npm
- Expo
- Android Studio (para Android)
- Xcode (para iOS/macOS)

1. Clonar

git clone https://github.com/SEU_USUARIO/taskflow-app.git
cd taskflow-app

2. Instalar dependências

npm install

3. Configurar ambiente

Crie um arquivo .env com base no .env.example:

EXPO_PUBLIC_API_URL=https://task-api-9vu0.onrender.com

Ou copie o exemplo:

cp .env.example .env

4. Validar Expo

npx expo-doctor

5. Validar TypeScript

npx tsc --noEmit

O objetivo é zero erros.

6. Executar

npx expo start

📱 Android

npx expo start

Depois pressione a.

Para projeto nativo:

npx expo run:android

🍎 iOS

No macOS com Xcode:

npx expo start

Depois pressione i.

Ou:

npx expo run:ios

🌐 Web

npx expo start --web

🧪 Quality Checks

Antes de abrir um Pull Request:

npx tsc --noEmit
npx expo-doctor

Fluxo recomendado:

Implementação
↓
TypeScript
↓
Expo Doctor
↓
Teste no dispositivo/emulador
↓
Teste da API
↓
Pull Request

🧮 Cálculo de progresso

A API não fornece um percentual de progresso diretamente.

O TaskFlow deriva o progresso a partir dos dados disponíveis:

- COMPLETED → 100%
- PENDING → 0%
- CANCELLED → 0%
- IN_PROGRESS + subtasks → completed / total × 100
- IN_PROGRESS sem subtasks → 0%

Assim, o dashboard não depende de números mockados.

🛡️ Tratamento de erros

Erros técnicos são convertidos em mensagens amigáveis por:

src/utils/api-error.ts

A interface evita mostrar mensagens como:

- AxiosError
- Request failed with status code 400
- Network Error

♿ Acessibilidade

Os principais controles utilizam:

- accessibilityRole
- accessibilityLabel
- accessibilityState
- estados de loading/busy
- estado de checkbox
- anúncios de erro
- áreas de toque adequadas

⚡ Performance

- FlatList para listas
- Zustand selectors
- Estado derivado em selectors/utils
- Componentes pequenos e especializados
- Requests centralizados
- Prevenção de múltiplos submits
- Animações leves
- Skeleton loading
- Evita useMemo/useCallback sem benefício real

🔒 Segurança

O projeto não utiliza:

- Tokens hardcoded
- Senhas hardcoded
- Logs de credenciais
- Secrets no código
- Endpoints inventados

O token é armazenado através do expo-secure-store.

🖼️ Identidade do app

O ícone está em:

assets/icon.png

Após alterar o ícone, limpe o cache:

npx expo start -c

🛣️ Roadmap

Possíveis evoluções:

- Busca de tarefas
- Calendário
- Notificações
- Tarefas recorrentes
- Categorias e tags
- Ordenação drag-and-drop
- Dark mode
- Cache offline
- Analytics
- Colaboração em equipe
- Push notifications
- Builds de produção com EAS

Essas funcionalidades dependem de suporte adicional do backend quando necessário.

🤝 Contribuindo

1. Crie um fork
2. Crie uma branch

git checkout -b feature/minha-feature

3. Implemente a mudança
4. Rode:

npx tsc --noEmit
npx expo-doctor

5. Faça commit:

git commit -m "feat: minha feature"

6. Faça push:

git push origin feature/minha-feature

7. Abra um Pull Request.

<p align="center">
  Built with React Native, Expo and TypeScript.
</p>
