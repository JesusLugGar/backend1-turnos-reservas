# backend1-turnos-reservas

Proyecto backend en Node.js (ESM) para un sistema de turnos y reservas. Expone una API REST con Express para gestionar dos recursos, servicios (`services`) y reservas (`bookings`), con persistencia en archivos JSON. El código está separado en tres capas: las rutas definen los endpoints, los controllers manejan la request y la response, y los managers (`ServiceManager` y `BookingManager`) manejan los datos.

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

## Estructura

```
src/
  config/env.config.js                        # carga y valida las variables de entorno
  controllers/services.controller.js          # request y response de /api/services
  controllers/bookings.controller.js          # request y response de /api/bookings
  managers/ServiceManager.js                  # lógica de gestión de servicios
  managers/BookingManager.js                  # lógica de gestión de reservas
  middlewares/validateService.middleware.js   # valida campos y tipos en el POST y PUT de servicios
  middlewares/validateBooking.middleware.js   # valida campos y tipos en el POST de reservas
  middlewares/routingDetector.middleware.js   # loguea método y URL de cada request
  routes/services.router.js                   # rutas /api/services (express.Router)
  routes/bookings.router.js                   # rutas /api/bookings (express.Router)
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

## Uso de `ServiceManager`

```js
import ServiceManager from './managers/ServiceManager.js';

const manager = new ServiceManager('./src/data/services.json');
```

### `getServices(filters)`

Devuelve todos los servicios. Opcionalmente recibe filtros por `category` (no distingue mayúsculas) y `available` (`"true"` o `"false"`, como llegan desde la URL).

```js
const services = await manager.getServices();
// [ { id: 1, name: 'Corte de cabello', ... }, ... ]

await manager.getServices({ category: 'salud' });
// [ { id: 3, name: 'Consulta nutricional', category: 'salud', ... } ]

await manager.getServices({ available: 'true' });
// solo los servicios con available: true
```

### `getServiceById(id)`

Devuelve el servicio o `null` si no existe.

```js
await manager.getServiceById(1);   // { id: 1, name: 'Corte de cabello', ... }
await manager.getServiceById(999); // null
```

### `addService(serviceData)`

Agrega un servicio. El `id` se genera automáticamente; si se envía uno, se reemplaza por el generado. La validación de los campos obligatorios (`name`, `description`, `duration`, `price`, `category`, `available`) y de sus tipos la hace el middleware `validateService` antes de llegar al método, en la ruta `POST /api/services`: `name`, `description` y `category` deben ser texto no vacío, `duration` y `price` números mayores que 0, y `available` booleano.

```js
await manager.addService({
  name: 'Limpieza facial',
  description: 'Limpieza profunda con extracción',
  duration: 60,
  price: 30000,
  category: 'estetica',
  available: true,
});
// { payload: { id: 6, name: 'Limpieza facial', ... }, status: 'success' }
```

### `updateService(id, updatedData)`

Actualiza solo los campos enviados. El `id` no se puede modificar. En la ruta `PUT /api/services/:sid`, el middleware `validateServiceUpdate` valida antes el tipo de cada campo enviado, con las mismas reglas del POST.

```js
await manager.updateService(1, { price: 15000, id: 99 });
// { payload: { id: 1, name: 'Corte de cabello', price: 15000, ... }, status: 'success' }

await manager.updateService(999, { price: 15000 });
// { payload: null, status: 'error', message: 'Servicio no encontrado' }
```

### `deleteService(id)`

Elimina el servicio y lo devuelve, o devuelve `null` si no existe.

```js
await manager.deleteService(5);   // { id: 5, name: 'Clase de yoga personalizada', ... }
await manager.deleteService(999); // null
```

## Endpoints de la API

| Método | Ruta                | Descripción                | Respuestas    |
|--------|---------------------|----------------------------|---------------|
| GET    | `/api/services`     | Lista todos los servicios. Acepta filtros `?category=` y `?available=true\|false` | 200 |
| GET    | `/api/services/:sid`| Obtiene un servicio por id | 200, 404      |
| POST   | `/api/services`     | Crea un servicio           | 201, 400      |
| PUT    | `/api/services/:sid`| Actualiza un servicio      | 200, 400, 404 |
| DELETE | `/api/services/:sid`| Elimina un servicio        | 200, 404      |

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

## Uso de `BookingManager`

El constructor recibe la ruta de `bookings.json`.

```js
import BookingManager from './managers/BookingManager.js';

const manager = new BookingManager('./src/data/bookings.json');
```

- `getAllBookings()`: devuelve todas las reservas.
- `createBooking(bookingData)`: crea una reserva con `status: "pending"` y `services` vacío. El `id` se genera automáticamente.
- `getBookingById(id)`: devuelve la reserva o `undefined` si no existe.
- `addServiceToBooking(bookingId, serviceId)`: agrega un servicio a la reserva. Si ya estaba, incrementa su `quantity`. Si la reserva no existe, devuelve `{ status: "error", message }`. La existencia del servicio la valida antes el controller por medio de `ServiceManager`.

## Endpoints de bookings

| Método | Ruta                                | Descripción                                         | Respuestas         |
|--------|-------------------------------------|-----------------------------------------------------|--------------------|
| GET    | `/api/bookings`                     | Lista todas las reservas                            | 200                |
| GET    | `/api/bookings/:bid`                | Obtiene una reserva por id                          | 200, 404           |
| POST   | `/api/bookings`                     | Crea una reserva (`services` inicia vacío)          | 201, 400           |
| POST   | `/api/bookings/:bid/services/:sid`  | Agrega un servicio a la reserva (suma `quantity`)   | 200, 404           |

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
