import BookingsService from '../services/bookings.service.js';

const bookingsService = new BookingsService();

export const getAllBookings = async (req, res) => {
    try {
        const result = await bookingsService.getAllBookings();
        res.status(200).json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error al obtener las reservas',
        });
    }
};

export const getBookingById = async (req, res) => {
    try {
        const result = await bookingsService.getBookingById(req.params.bid);
        if (result.status === 'error') {
            return res.status(404).json(result);
        }
        res.status(200).json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error al obtener la reserva',
        });
    }
};

export const createBooking = async (req, res) => {
    try {
        const result = await bookingsService.createBooking(req.body);
        res.status(201).json(result);
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                status: 'error',
                message: error.message,
            });
        }

        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error al crear la reserva',
        });
    }
};

export const addServiceToBooking = async (req, res) => {
    try {
        const { bid, sid } = req.params;
        const result = await bookingsService.addServiceToBooking(bid, sid);
        if (result.status === 'error') {
            const code = result.type === 'CONFLICT' ? 409 : 404;
            return res.status(code).json(result);
        }
        res.status(200).json(result);
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                status: 'error',
                message: error.message,
            });
        }

        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error al agregar el servicio a la reserva',
        });
    }
};
