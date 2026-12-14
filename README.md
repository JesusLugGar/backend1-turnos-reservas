# backend1-turnos-reservas

Proyecto backend en Node.js (ESM) para un sistema de turnos y reservas. Expone una API REST con Express para gestionar dos recursos, servicios (`services`) y reservas (`bookings`), con persistencia en archivos JSON. El código está organizado en una arquitectura por capas (ver [Arquitectura](#arquitectura)).

## Requisitos

- Node.js 20.11 o superior (se usa `import.meta.dirname`)
- npm

## Instalación

```bash
git clone <url-del-repositorio>
cd backend1-turnos-reservas
npm install
```

Crea el archivo `.env` a partir del ejemplo y completa los valores:

```bash
cp .env.example .env
```

## Variables de entorno

| Variable   | Descripción                    | Ejemplo       |
|------------|--------------------------------|---------------|
| `PORT`     | Puerto donde escucha el server | `8080`        |
| `NODE_ENV` | Entorno de ejecución           | `development` |

`src/config/env.config.js` valida que ambas variables existan al iniciar. Si falta alguna, la aplicación se detiene con un mensaje indicando cuál falta.

## Cómo ejecutar

```bash
npm start      # modo normal
npm run dev    # modo desarrollo (se reinicia al guardar cambios)
```

El servidor queda disponible en `http://localhost:8080`.

## Lint

El proyecto usa ESLint 10 con Prettier integrado. La configuración está en `eslint.config.js` y requiere Node.js 20.19, 22.13 o 24 en adelante.

```bash
npm run lint       # muestra errores de código y de formato
npm run lint:fix   # corrige automáticamente lo que se puede
```

Los problemas que `lint:fix` no puede resolver (por ejemplo, variables sin usar) se corrigen a mano.

## Arquitectura

Cada request recorre estas capas, y cada capa solo conoce a la siguiente:

```
Router → Controller → Service → Repository → DAO → archivo JSON
```

| Capa | Responsabilidad | Qué **no** hace |
|------|-----------------|-----------------|
| **Router** | Define las rutas y aplica los middlewares de validación | No tiene lógica |
| **Controller** | Lee `req` (params, body, query), llama al Service y elige el código HTTP | No tiene reglas de negocio ni accede a datos |
| **Service** | Aplica las reglas de negocio (filtros, estado inicial `pending`, sumar `quantity`, verificar que el servicio exista y esté disponible, no borrar servicios en uso) y arma la respuesta `{ status, payload }` o `{ status: 'error', type, message }` | No conoce HTTP ni cómo se guardan los datos |
| **Repository** | Intermediario entre el Service y el DAO. Expone `getAll`, `getById`, `create`, `update` (y `delete` en servicios) | No tiene reglas de negocio ni sabe dónde se guardan los datos |
| **DAO** | Es la única capa que conoce el archivo JSON (su ruta incluida): lo lee y lo escribe. Devuelve datos crudos o `null` | No toma decisiones de negocio |

Gracias a esta separación, cambiar la persistencia (por ejemplo, de archivos JSON a una base de datos) solo requiere un DAO nuevo, sin tocar Services ni Controllers.

### Funciones de cada capa

| Recurso | Controller y Service | Repository y DAO |
|---------|----------------------|------------------|
| `services` | `getServices`, `getServiceById`, `createService`, `updateService`, `deleteService` | `getAll`, `getById`, `create`, `update`, `delete` |
| `bookings` | `createBooking`, `getBookingById`, `addServiceToBooking` (y `getAllBookings`) | `create`, `getById`, `update` (y `getAll`) |

### Manejo de errores

Todas las respuestas de error son JSON con la forma `{ status: 'error', message }`:

- **Ruta inexistente** → `404` `{ status: 'error', message: 'Ruta no encontrada: GET /api/xyz' }`.
- **Body con JSON mal formado** → `400` `{ status: 'error', message: 'El body no es un JSON válido' }`.
- **Error inesperado** → `500` `{ status: 'error', message: 'Error interno del servidor' }`. El detalle se registra en consola y nunca se envía el stack trace al cliente.

Ambos manejadores están definidos al final de `src/app.js`, después de los routers.

## Estructura

```
src/
  config/env.config.js                        # carga y valida las variables de entorno
  routes/services.router.js                   # rutas /api/services (express.Router)
  routes/bookings.router.js                   # rutas /api/bookings (express.Router)
  controllers/services.controller.js          # request y response de /api/services
  controllers/bookings.controller.js          # request y response de /api/bookings
  services/services.service.js                # reglas de negocio de servicios (filtros, no borrar en uso)
  services/bookings.service.js                # reglas de negocio de reservas (sumar quantity)
  repositories/services.repository.js         # acceso a datos de servicios
  repositories/bookings.repository.js         # acceso a datos de reservas
  dao/services.dao.js                         # lee y escribe services.json
  dao/bookings.dao.js                         # lee y escribe bookings.json
  middlewares/validateService.middleware.js   # valida campos y tipos en el POST y PUT de servicios
  middlewares/validateBooking.middleware.js   # valida campos y tipos en el POST de reservas
  middlewares/routingDetector.middleware.js   # loguea método y URL de cada request
  data/services.json                          # "base de datos" de servicios en JSON
  data/bookings.json                          # "base de datos" de reservas en JSON
  app.js                                      # configura Express y monta las rutas
  server.js                                   # levanta el servidor en el puerto del .env
package.json
.env.example
.gitignore
eslint.config.js
README.md
```

## Recurso `services`

Cada servicio tiene esta forma:

| Campo         | Tipo    | Descripción                                   |
|---------------|---------|-----------------------------------------------|
| `id`          | number  | Identificador único, se genera automáticamente |
| `name`        | string  | Nombre del servicio                           |
| `description` | string  | Descripción del servicio                      |
| `duration`    | number  | Duración en minutos                           |
| `price`       | number  | Precio en pesos chilenos                      |
| `category`    | string  | Categoría (peluqueria, spa, salud, etc.)      |
| `available`   | boolean | Si el servicio está disponible para reservar  |

```json
{
  "id": 1,
  "name": "Corte de cabello",
  "description": "Corte clásico o moderno con lavado incluido",
  "duration": 30,
  "price": 12000,
  "category": "peluqueria",
  "available": true
}
```

## Capa de servicio: `ServicesService`

`src/services/services.service.js` es la que usa el controller. Todos sus métodos devuelven `{ status: 'success', payload }` o, si algo falla, `{ status: 'error', type, message }`. El `type` indica el motivo sin hablar de HTTP: `NOT_FOUND` (el controller responde 404) o `CONFLICT` (el controller responde 409).

Solo se guardan los campos conocidos de un servicio (`name`, `description`, `duration`, `price`, `category`, `available`); cualquier otro campo que venga en el body se ignora.

```js
import ServicesService from './services/services.service.js';

const servicesService = new ServicesService();
```

### `getServices(filters)`

Devuelve todos los servicios. Opcionalmente filtra por `category` (no distingue mayúsculas) y por `available` (`"true"` o `"false"`, como llegan desde la URL). Los filtros se aplican en esta capa; el DAO solo lee el archivo.

```js
await servicesService.getServices();
// { status: 'success', payload: [ { id: 1, name: 'Corte de cabello', ... }, ... ] }

await servicesService.getServices({ category: 'salud' });
// { status: 'success', payload: [ { id: 3, name: 'Consulta nutricional', ... } ] }

await servicesService.getServices({ available: 'true' });
// solo los servicios con available: true
```

### `getServiceById(id)`

```js
await servicesService.getServiceById(1);
// { status: 'success', payload: { id: 1, name: 'Corte de cabello', ... } }

await servicesService.getServiceById(999);
// { status: 'error', type: 'NOT_FOUND', message: 'Servicio no encontrado' }
```

### `createService(serviceData)`

Crea un servicio. El `id` lo genera el DAO; si se envía uno, se reemplaza por el generado. La validación de los campos obligatorios (`name`, `description`, `duration`, `price`, `category`, `available`) y de sus tipos la hace el middleware `validateService` en la ruta `POST /api/services`: `name`, `description` y `category` deben ser texto no vacío, `duration` y `price` números mayores que 0, y `available` booleano.

```js
await servicesService.createService({
  name: 'Limpieza facial',
  description: 'Limpieza profunda con extracción',
  duration: 60,
  price: 30000,
  category: 'estetica',
  available: true,
});
// { status: 'success', payload: { id: 9, name: 'Limpieza facial', ... } }
```

### `updateService(id, updatedData)`

Actualiza solo los campos enviados. El `id` no se puede modificar. En la ruta `PUT /api/services/:sid`, el middleware `validateServiceUpdate` valida antes el tipo de cada campo enviado, con las mismas reglas del POST.

```js
await servicesService.updateService(1, { price: 15000, id: 99 });
// { status: 'success', payload: { id: 1, name: 'Corte de cabello', price: 15000, ... } }

await servicesService.updateService(999, { price: 15000 });
// { status: 'error', type: 'NOT_FOUND', message: 'Servicio no encontrado' }
```

### `deleteService(id)`

Elimina el servicio. No se puede eliminar un servicio que está incluido en alguna reserva, para no dejar reservas apuntando a un servicio inexistente.

```js
await servicesService.deleteService(5);
// { status: 'success', payload: { id: 5, name: 'Clase de yoga personalizada', ... } }

await servicesService.deleteService(7); // el servicio 7 está en una reserva
// { status: 'error', type: 'CONFLICT', message: 'No se puede eliminar: el servicio está incluido en una o más reservas' }

await servicesService.deleteService(999);
// { status: 'error', type: 'NOT_FOUND', message: 'Servicio no encontrado' }
```

## Endpoints de la API

| Método | Ruta                | Descripción                | Respuestas    |
|--------|---------------------|----------------------------|---------------|
| GET    | `/api/services`     | Lista todos los servicios. Acepta filtros `?category=` y `?available=true\|false` | 200 |
| GET    | `/api/services/:sid`| Obtiene un servicio por id | 200, 404      |
| POST   | `/api/services`     | Crea un servicio           | 201, 400      |
| PUT    | `/api/services/:sid`| Actualiza un servicio      | 200, 400, 404 |
| DELETE | `/api/services/:sid`| Elimina un servicio (409 si está en alguna reserva) | 200, 404, 409 |

### Filtros (query params)

`GET /api/services` lee los filtros desde `req.query`. Se pueden usar por separado o combinados:

```
GET /api/services?category=salud
GET /api/services?available=true
GET /api/services?category=spa&available=true
```

### Ejemplo de creación

El `id` no se envía en el body: lo genera el servidor.

```bash
curl -X POST http://localhost:8080/api/services \
  -H "Content-Type: application/json" \
  -d '{"name":"Limpieza facial","description":"Limpieza profunda","duration":60,"price":30000,"category":"estetica","available":true}'
```

## Recurso `bookings`

Cada reserva tiene esta forma:

| Campo         | Tipo   | Descripción                                                     |
|---------------|--------|-----------------------------------------------------------------|
| `id`          | number | Identificador único, se genera automáticamente                  |
| `clientName`  | string | Nombre del cliente                                              |
| `clientEmail` | string | Correo del cliente                                              |
| `date`        | string | Fecha de la reserva                                             |
| `time`        | string | Hora de la reserva                                              |
| `status`      | string | Estado de la reserva, se crea como `pending`                    |
| `services`    | array  | Servicios agregados, con la forma `{ service: id, quantity: n }` |

```json
{
  "id": 1,
  "clientName": "Dayana Quintero",
  "clientEmail": "dayanaqh@pruebas.com",
  "date": "23-11-2026",
  "time": "10:00 AM",
  "status": "pending",
  "services": [
    { "service": 1, "quantity": 2 }
  ]
}
```

## Capa de servicio: `BookingsService`

`src/services/bookings.service.js` concentra las reglas de negocio de las reservas. Igual que `ServicesService`, devuelve `{ status: 'success', payload }` o `{ status: 'error', type, message }`.

```js
import BookingsService from './services/bookings.service.js';

const bookingsService = new BookingsService();
```

- `getAllBookings()`: devuelve todas las reservas.
- `getBookingById(id)`: devuelve la reserva, o `{ status: 'error', type: 'NOT_FOUND', message: 'Reserva no encontrada' }` si no existe.
- `createBooking(bookingData)`: limpia los espacios de `clientName`, `clientEmail`, `date` y `time`, y crea la reserva con `status: "pending"` y `services` vacío. El `id` lo genera el DAO.
- `addServiceToBooking(bookingId, serviceId)`: verifica que la reserva exista y que el servicio exista y esté disponible (consultando `ServicesRepository`). Si el servicio ya estaba en la reserva, incrementa su `quantity`; si no, lo agrega con `quantity: 1`. Si falta la reserva o el servicio devuelve un error `NOT_FOUND`; si el servicio tiene `available: false`, un error `CONFLICT`.

## Endpoints de bookings

| Método | Ruta                                | Descripción                                         | Respuestas         |
|--------|-------------------------------------|-----------------------------------------------------|--------------------|
| GET    | `/api/bookings`                     | Lista todas las reservas                            | 200                |
| GET    | `/api/bookings/:bid`                | Obtiene una reserva por id                          | 200, 404           |
| POST   | `/api/bookings`                     | Crea una reserva (`services` inicia vacío)          | 201, 400           |
| POST   | `/api/bookings/:bid/services/:sid`  | Agrega un servicio a la reserva (suma `quantity`). 409 si el servicio no está disponible | 200, 404, 409 |

`clientName`, `clientEmail`, `date` y `time` son obligatorios y deben ser texto no vacío. El `id`, el `status` y `services` los define el servidor.

### Ejemplos

```bash
# Crear una reserva
curl -X POST http://localhost:8080/api/bookings \
  -H "Content-Type: application/json" \
  -d '{"clientName":"Dayana Quintero","clientEmail":"dayanaqh@pruebas.com","date":"23-11-2026","time":"10:00 AM"}'

# Agregar el servicio 1 a la reserva 1
curl -X POST http://localhost:8080/api/bookings/1/services/1
```
