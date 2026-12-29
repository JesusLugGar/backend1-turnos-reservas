# backend1-turnos-reservas

**Pre-entrega 6: migración de la persistencia a MongoDB Atlas con Mongoose.**

Proyecto backend en Node.js (ESM) para un sistema de turnos y reservas. Expone una API REST con Express para gestionar dos recursos, servicios (`services`) y reservas (`bookings`), con persistencia en MongoDB Atlas mediante Mongoose. El código está organizado en una arquitectura por capas (ver [Arquitectura](#arquitectura)).

## Qué cambió en esta entrega

| Antes (Pre-entrega 5) | Ahora (Pre-entrega 6) |
|---|---|
| Datos guardados en archivos JSON | Datos guardados en MongoDB Atlas |
| Los DAO leían y escribían archivos (FileSystem) | Los DAO usan los modelos de Mongoose |
| `id` numérico generado por el DAO | `_id` de tipo ObjectId generado por MongoDB |
| Sin modelos | Modelos `service.model.js` y `booking.model.js`, con validaciones y `timestamps` |
| `date` guardada como texto | `date` guardada como fecha (`Date`) |
| El servidor iniciaba directamente | El servidor inicia solo después de conectarse a MongoDB |
| Un id con formato incorrecto respondía 404 | Un id con formato incorrecto responde 400 |

También se agregaron validaciones de email, fecha, hora y filtros (ver [Validaciones](#validaciones)).

Los archivos de `src/data/` se conservan solo como referencia: la aplicación ya no los lee ni los modifica.

## Requisitos

- Node.js 20.19, 22.13 o 24 en adelante
- npm
- Una base de datos en [MongoDB Atlas](https://www.mongodb.com/atlas)

## Instalación

```bash
git clone https://github.com/JesusLugGar/backend1-turnos-reservas.git
cd backend1-turnos-reservas
npm install
```

## Configuración

Crea el archivo `.env` a partir del ejemplo y completa los valores:

```bash
cp .env.example .env
```

| Variable      | Descripción                    | Ejemplo |
|---------------|--------------------------------|---------|
| `PORT`        | Puerto donde escucha el server | `8080` |
| `NODE_ENV`    | Entorno de ejecución           | `development` |
| `MONGO_URI` | URI de conexión a MongoDB Atlas | `mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/booking_system` |

Para obtener la URI en MongoDB Atlas:

1. Crea un clúster y un usuario de base de datos.
2. En **Network Access**, permite tu dirección IP.
3. En **Connect → Drivers**, copia la URI y reemplaza el usuario, la contraseña y el nombre de la base.

`src/config/env.config.js` valida que las tres variables existan al iniciar. Si falta alguna, la aplicación se detiene con un mensaje indicando cuál falta. El archivo `.env` está en `.gitignore` y no se debe subir al repositorio.

## Cómo ejecutar

```bash
npm start      # modo normal
npm run dev    # modo desarrollo (se reinicia al guardar cambios)
```

El servidor se conecta primero a MongoDB y después empieza a recibir peticiones en `http://localhost:8080`. Si la conexión falla, muestra el error en consola y se detiene.

## Lint

```bash
npm run lint       # muestra errores de código y de formato
npm run lint:fix   # corrige automáticamente lo que se puede
```

## Arquitectura

Cada request recorre estas capas, y cada capa solo conoce a la siguiente:

```
Router → Controller → Service → Repository → DAO → Model de Mongoose → MongoDB
```

| Capa | Responsabilidad | Qué **no** hace |
|------|-----------------|-----------------|
| **Router** | Define las rutas y aplica los middlewares de validación | No tiene lógica |
| **Controller** | Lee `req` (params, body, query), llama al Service y elige el código HTTP | No tiene reglas de negocio ni accede a datos |
| **Service** | Aplica las reglas de negocio (filtros, estado inicial `pending`, sumar `quantity`, verificar que el servicio exista y esté disponible, no borrar servicios en uso) y arma la respuesta | No conoce HTTP ni cómo se guardan los datos |
| **Repository** | Intermediario entre el Service y el DAO | No tiene reglas de negocio ni sabe dónde se guardan los datos |
| **DAO** | Es la única capa que usa los modelos de Mongoose. Devuelve los datos o `null` | No toma decisiones de negocio |
| **Model** | Define los campos, tipos y validaciones de cada documento | No conoce a las demás capas |

### Métodos de los DAO

| Método | Mongoose | `services` | `bookings` |
|--------|----------|:---:|:---:|
| `getAll()` | `find()` | ✓ | ✓ |
| `getById(id)` | `findById()` | ✓ | ✓ |
| `create(data)` | `create()` | ✓ | ✓ |
| `update(id, data)` | `findByIdAndUpdate()` | ✓ | ✓ |
| `delete(id)` | `findByIdAndDelete()` | ✓ | |

`update` usa `runValidators: true` para aplicar las validaciones del modelo y `new: true` para devolver el documento actualizado.

## Estructura

```
src/
  config/env.config.js                        # carga y valida las variables de entorno
  config/database.config.js                   # conexión a MongoDB con Mongoose
  routes/services.router.js                   # rutas /api/services
  routes/bookings.router.js                   # rutas /api/bookings
  controllers/services.controller.js          # request y response de /api/services
  controllers/bookings.controller.js          # request y response de /api/bookings
  services/services.service.js                # reglas de negocio de servicios
  services/bookings.service.js                # reglas de negocio de reservas
  repositories/services.repository.js         # acceso a datos de servicios
  repositories/bookings.repository.js         # acceso a datos de reservas
  dao/models/service.model.js                 # schema y model de servicios
  dao/models/booking.model.js                 # schema y model de reservas
  dao/services.dao.js                         # operaciones de servicios con Mongoose
  dao/bookings.dao.js                         # operaciones de reservas con Mongoose
  middlewares/validateService.middleware.js   # valida servicios, filtros e ids de la URL
  middlewares/validateBooking.middleware.js   # valida los datos de una reserva
  middlewares/routingDetector.middleware.js   # loguea método y URL de cada request
  data/                                       # JSON antiguos, solo como referencia
  app.js                                      # configura Express y monta las rutas
  server.js                                   # conecta a MongoDB y levanta el servidor
package.json
.env.example
.gitignore
eslint.config.js
README.md
```

## Modelos

Ambos modelos usan `timestamps: true`, que agrega `createdAt` y `updatedAt`. El `_id` lo genera MongoDB.

### Servicio

| Campo         | Tipo    | Reglas |
|---------------|---------|--------|
| `name`        | String  | Obligatorio |
| `description` | String  | Obligatorio |
| `duration`    | Number  | Obligatorio, en minutos, mínimo 1 |
| `price`       | Number  | Obligatorio, en pesos chilenos, mínimo 1 |
| `category`    | String  | Obligatorio (peluqueria, spa, salud, etc.) |
| `available`   | Boolean | `true` por defecto en el modelo; la API pide enviarlo al crear |

### Reserva

| Campo         | Tipo   | Reglas |
|---------------|--------|--------|
| `clientName`  | String | Obligatorio |
| `clientEmail` | String | Obligatorio |
| `date`        | Date   | Obligatorio |
| `time`        | String | Obligatorio |
| `status`      | String | `pending`, `confirmed` o `cancelled`. Siempre se crea como `pending` |
| `services`    | Array  | Lista de `{ service, quantity }`. Se crea vacía |

Dentro de `services`, `service` es un ObjectId que referencia (`ref`) al modelo de servicios y `quantity` es un número con mínimo 1:

```json
{
  "_id": "507f1f77bcf86cd799439012",
  "clientName": "Dayana Quintero",
  "clientEmail": "dayanaqh@pruebas.com",
  "date": "2027-11-23T00:00:00.000Z",
  "time": "10:00 AM",
  "status": "pending",
  "services": [
    { "service": "507f1f77bcf86cd799439011", "quantity": 2 }
  ]
}
```

## Endpoints

### Servicios

| Método | Ruta                 | Descripción | Respuestas |
|--------|----------------------|-------------|------------|
| GET    | `/api/services`      | Lista los servicios. Acepta los filtros `category` y `available` | 200, 400 |
| GET    | `/api/services/:sid` | Obtiene un servicio | 200, 400, 404 |
| POST   | `/api/services`      | Crea un servicio | 201, 400 |
| PUT    | `/api/services/:sid` | Actualiza solo los campos enviados | 200, 400, 404 |
| DELETE | `/api/services/:sid` | Elimina un servicio. 409 si está en alguna reserva | 200, 400, 404, 409 |

Los filtros se pueden usar por separado o combinados. `category` no distingue mayúsculas:

```
GET /api/services?category=salud
GET /api/services?category=spa&available=true
```

### Reservas

| Método | Ruta                               | Descripción | Respuestas |
|--------|------------------------------------|-------------|------------|
| GET    | `/api/bookings`                    | Lista todas las reservas | 200 |
| GET    | `/api/bookings/:bid`               | Obtiene una reserva | 200, 400, 404 |
| POST   | `/api/bookings`                    | Crea una reserva | 201, 400 |
| POST   | `/api/bookings/:bid/services/:sid` | Agrega un servicio a la reserva. 409 si no está disponible | 200, 400, 404, 409 |

Si el servicio ya está en la reserva, se incrementa su `quantity` sin duplicar la referencia.

## Validaciones

- **Ids de la URL:** deben ser un ObjectId válido (24 caracteres hexadecimales).
- **`clientEmail`:** formato `nombre@correo.com`.
- **`date`:** formato `DD-MM-YYYY`. Debe existir y no puede ser anterior a hoy.
- **`time`:** formato de 24 horas (`16:30`) o de 12 horas (`04:30 PM`).
- **`duration` y `price`:** números desde 1.
- **Filtro `category`:** solo se puede enviar una vez.
- **Filtro `available`:** solo `true` o `false`.
- **PUT:** debe incluir al menos un campo del servicio.

## Respuestas y errores

Las respuestas correctas tienen la forma `{ status: 'success', payload }`. Las de error incluyen siempre `{ status: 'error', message }` y, según el caso, más detalle:

```json
{
  "status": "error",
  "message": "La fecha no es válida. Usa el formato DD-MM-YYYY, por ejemplo 30-12-2026",
  "field": "date",
  "received": "30/12/2026"
}
```

| Código | Situación |
|--------|-----------|
| 200 | Operación correcta |
| 201 | Documento creado |
| 400 | Id inválido, datos incorrectos o JSON mal formado |
| 404 | Documento o ruta inexistente |
| 409 | El servicio no está disponible o está en uso en una reserva |
| 500 | Error inesperado. El detalle se registra en consola y no se envía al cliente |

## Cómo probar

Con el servidor en ejecución, usa Postman o `curl`. Reemplaza `<sid>` y `<bid>` por los `_id` que devuelve la API.

```bash
# 1. Crear un servicio (copia el _id de la respuesta: es <sid>)
curl -X POST http://localhost:8080/api/services \
  -H "Content-Type: application/json" \
  -d '{"name":"Limpieza facial","description":"Limpieza profunda","duration":60,"price":30000,"category":"estetica","available":true}'

# 2. Listar y obtener servicios
curl "http://localhost:8080/api/services?category=estetica&available=true"
curl http://localhost:8080/api/services/<sid>

# 3. Actualizar el servicio
curl -X PUT http://localhost:8080/api/services/<sid> \
  -H "Content-Type: application/json" \
  -d '{"price":35000}'

# 4. Crear una reserva con una fecha futura (copia el _id: es <bid>)
curl -X POST http://localhost:8080/api/bookings \
  -H "Content-Type: application/json" \
  -d '{"clientName":"Dayana Quintero","clientEmail":"dayanaqh@pruebas.com","date":"23-11-2027","time":"10:00 AM"}'

# 5. Agregar el servicio dos veces: la segunda deja quantity en 2
curl -X POST http://localhost:8080/api/bookings/<bid>/services/<sid>
curl -X POST http://localhost:8080/api/bookings/<bid>/services/<sid>

# 6. Obtener la reserva
curl http://localhost:8080/api/bookings/<bid>

# 7. Eliminar el servicio: responde 409 porque está en una reserva
curl -X DELETE http://localhost:8080/api/services/<sid>
```

Casos de error:

```bash
# Id inválido: 400
curl http://localhost:8080/api/services/1

# Id válido que no existe: 404
curl http://localhost:8080/api/services/507f1f77bcf86cd799439011
```

Para comprobar la persistencia, reinicia el servidor y vuelve a consultar la reserva: los datos deben seguir ahí.
