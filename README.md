# Sistema de Nóminas - Frontend

Frontend del Sistema de Gestión de Nóminas desarrollado con **Vue 3** y **Vite**. Permite administrar empleados, proyectos, contratos y el ciclo completo de nóminas.

---

## Tecnologías

| Tecnología | Versión | Uso |
|---|---|---|
| Vue 3 | 3.5.30 | Framework principal |
| Vite | 8.0.1 | Build tool y dev server |
| Pinia | 3.0.4 | Manejo de estado |
| Vue Router | 4.6.4 | Enrutamiento |
| PrimeVue | 3.50.0 | Componentes UI |
| PrimeFlex | 4.0.0 | CSS utilities |
| PrimeIcons | 7.0.0 | Iconografía |
| Axios | 1.13.6 | Cliente HTTP |
| Chart.js | 4.5.1 | Gráficas y reportes |
| Day.js | 1.11.20 | Manejo de fechas |
| @vueuse/core | 14.2.1 | Composition utilities |

---

## Requisitos

- Node.js >= 18
- npm >= 9
- Backend corriendo en `http://localhost:8080` (ver sección API)
- Revisar proyecto Backend: https://github.com/reneMX/backend_nominas

---

## Instalación y ejecución

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo (http://localhost:5173)
npm run dev

# Compilar para producción
npm run build

# Previsualizar build de producción
npm run preview
```

---

## Estructura del proyecto

```
frontend_nominas/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   │   ├── styles/main.css        # Variables CSS globales y layouts
│   │   └── hero.png
│   ├── components/
│   │   └── layout/
│   │       ├── Navbar.vue          # Barra de navegación superior
│   │       └── Sidebar.vue         # Menú lateral
│   ├── router/
│   │   └── index.js                # Configuración de rutas
│   ├── services/
│   │   ├── api.js                  # Instancia base de Axios
│   │   ├── empleadoService.js      # Llamadas API de empleados
│   │   ├── periodoService.js       # Llamadas API de períodos de nómina
│   │   ├── proyectoService.js      # Llamadas API de proyectos
│   │   └── contratoService.js      # Llamadas API de contratos
│   ├── stores/
│   │   ├── empleadoStore.js        # Estado global de empleados (Pinia)
│   │   ├── periodoStore.js         # Estado global de períodos (Pinia)
│   │   ├── proyectoStore.js        # Estado global de proyectos (Pinia)
│   │   └── contratoStore.js        # Estado global de contratos (Pinia)
│   ├── views/
│   │   ├── Dashboard.vue           # Pantalla principal / diagnóstico
│   │   ├── admin/
│   │   │   ├── AdminEmpleados.vue  # Panel de administración
│   │   │   └── tabs/
│   │   │       ├── EmpleadosTab.vue
│   │   │       ├── ProyectosTab.vue
│   │   │       └── AsignacionesTab.vue
│   │   └── nominas/
│   │       ├── GestionNominas.vue  # Gestión del ciclo de nóminas
│   │       └── tabs/
│   │           ├── PeriodosTab.vue
│   │           ├── IncidenciasTab.vue
│   │           ├── CalcularTab.vue
│   │           └── ReportesTab.vue
│   ├── App.vue                     # Componente raíz con layout
│   └── main.js                     # Punto de entrada
├── index.html
├── vite.config.js
└── package.json
```

---

## Módulos principales

### Dashboard
Pantalla de bienvenida que verifica la conectividad con el backend.

### Administración (`/admin/empleados`)
Panel con tres pestañas:
- **Empleados** — CRUD completo de empleados
- **Proyectos** — CRUD completo de proyectos
- **Asignaciones** — Asignación de empleados a proyectos mediante contratos

### Gestión de Nóminas (`/nominas`)
Panel con cuatro pestañas:
- **Períodos** — Crear, abrir y cerrar períodos de nómina
- **Incidencias** — Registrar excepciones e incidencias
- **Calcular** — Ejecutar el cálculo de nómina del período activo
- **Reportes** — Consultar y exportar reportes de nómina

---

## Conexión con el backend

La aplicación consume una API REST en `http://localhost:8080/api`. El proxy de Vite redirige `/api` al backend durante el desarrollo.

### Endpoints utilizados

```
# Empleados
GET    /api/empleados
GET    /api/empleados/activos
GET    /api/empleados/rfc/{rfc}
GET    /api/empleados/{id}
POST   /api/empleados
PUT    /api/empleados/{id}
DELETE /api/empleados/{id}

# Períodos de nómina
GET    /api/periodos
GET    /api/periodos/activo
GET    /api/periodos/{id}
POST   /api/periodos
PUT    /api/periodos/{id}/abrir
PUT    /api/periodos/{id}/cerrar

# Proyectos
GET    /api/proyectos
GET    /api/proyectos/activos
GET    /api/proyectos/{id}
POST   /api/proyectos
PUT    /api/proyectos/{id}
DELETE /api/proyectos/{id}

# Contratos de proyecto
GET    /api/contratos-proyecto
GET    /api/contratos-proyecto/{id}
GET    /api/contratos-proyecto/empleado/{empleadoId}
GET    /api/contratos-proyecto/proyecto/{proyectoId}
POST   /api/contratos-proyecto
PUT    /api/contratos-proyecto/{id}
DELETE /api/contratos-proyecto/{id}
```

---

## Arquitectura

```
Vista (View)
  └── Store (Pinia) ←→ Service (Axios) ←→ Backend API
```

- **Views** consumen stores para leer y mutar estado
- **Stores** delegan las operaciones HTTP a los servicios
- **Services** encapsulan todas las llamadas a la API REST
- **api.js** centraliza la configuración de Axios (base URL, timeout, interceptors)