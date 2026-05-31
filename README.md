# fr-ticket-admin - Panel de Administracion de Boletas

Panel administrativo del ecosistema **Ticket Blockchain Portal**. Construido con Next.js y Refine, permite a los administradores gestionar eventos, usuarios, y el catalogo completo del sistema de venta de boletas.

## Stack Tecnologico

| Tecnologia | Version | Uso |
|------------|---------|-----|
| Next.js | 15.x | Framework React con App Router |
| React | 19.x | Libreria de UI |
| Refine | 4.x | Framework de administracion |
| TypeScript | 5.x | Tipado estatico |
| Tailwind CSS | 4.x | Estilos utility-first |
| shadcn/ui | latest | Componentes de UI (Radix UI) |
| React Hook Form | 7.x | Gestion de formularios |
| Zod | 3.x | Validacion de schemas |
| Axios | 1.x | HTTP client |

## Arquitectura

```
src/
├── app/                    # Next.js App Router (paginas)
│   ├── page.tsx            # Dashboard principal
│   ├── login/              # Login administrativo
│   ├── events/             # CRUD de eventos
│   │   ├── create/         # Crear evento
│   │   ├── edit/[id]/      # Editar evento
│   │   └── show/[id]/      # Ver detalle
│   └── users/              # CRUD de usuarios
│       ├── create/
│       ├── edit/[id]/
│       └── show/[id]/
├── components/
│   ├── refine-ui/          # Componentes Refine personalizados
│   │   ├── buttons/        # Botones CRUD
│   │   ├── data-table/     # Tabla de datos con paginacion
│   │   ├── form/           # Formularios de autenticacion
│   │   ├── layout/         # Layout, sidebar, header
│   │   ├── notification/   # Sistema de notificaciones
│   │   ├── theme/          # Tema claro/oscuro
│   │   └── views/          # Vistas CRUD genericas
│   └── ui/                 # shadcn/ui components
├── providers/
│   ├── auth-provider/      # Autenticacion (client + server)
│   ├── data-provider/      # Data provider para Refine
│   └── devtools/           # Herramientas de desarrollo
├── hooks/                  # Hooks personalizados
├── lib/                    # Utilidades y configuraciones
└── styles/                 # Estilos globales
```

## Requisitos

- Node.js >= 20
- pnpm (recomendado) o npm
- Acceso al API Gateway (`gateway-ticket`)

## Variables de Entorno

Crear un archivo `.env` en la raiz del proyecto:

```env
# URL base del API Gateway
NEXT_PUBLIC_API_URL=http://localhost:8180

# URL del frontend (para CORS)
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

## Instalacion y Ejecucion

```bash
# Instalar dependencias
pnpm install

# Iniciar en modo desarrollo
pnpm dev

# Construir para produccion
pnpm build

# Iniciar en produccion
pnpm start
```

## Scripts Disponibles

| Comando | Descripcion |
|---------|-------------|
| `pnpm dev` | Inicia servidor de desarrollo (puerto 3001) |
| `pnpm build` | Construye para produccion |
| `pnpm start` | Inicia servidor de produccion |
| `pnpm lint` | Ejecuta ESLint |
| `pnpm refine` | CLI de Refine |

## Documentacion

- [OpenAPI del Gateway](https://github.com/cristiansrc/gateway-ticket)
- [Especificaciones del proyecto](docs/specs/)
