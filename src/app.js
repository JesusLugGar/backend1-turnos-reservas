import express from 'express';
import servicesRouter from './routes/services.router.js';
import bookingsRouter from './routes/bookings.router.js';
import RoutingDetector from './middlewares/routingDetector.middleware.js';

const app = express();

//middlewares
app.use(express.json());
app.use(RoutingDetector);

//Router
app.use('/api/services', servicesRouter);
app.use('/api/bookings', bookingsRouter);

//Ruta inexistente: 404 en JSON
app.use((req, res) => {
    res.status(404).json({
        status: 'error',
        message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    });
});

//Manejador de errores global: siempre JSON y sin stack trace
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            status: 'error',
            message: 'El body no es un JSON válido',
        });
    }

    console.error(err);
    res.status(err.status ?? 500).json({
        status: 'error',
        message: 'Error interno del servidor',
    });
});

export default app;
