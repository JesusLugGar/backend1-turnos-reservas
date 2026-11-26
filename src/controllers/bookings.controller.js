import path from 'path';
import BookingManager from '../managers/BookingManager.js';
import ServiceManager from '../managers/ServiceManager.js';

const bookingManager = new BookingManager(
    path.join(import.meta.dirname, '..', 'data', 'bookings.json'),
);
const serviceManager = new ServiceManager(
    path.join(import.meta.dirname, '..', 'data', 'services.json'),
);

export const getAllBookings = async (req, res) => {
    try {
        const bookings = await bookingManager.getAllBookings();
        res.status(200).json({ status: 'success', payload: bookings });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error fetching bookings',
        });
    }
};

export const createBooking = async (req, res) => {
    try {
        const result = await bookingManager.createBooking(req.body);
        res.status(201).json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error creating booking',
        });
    }
};

export const getBookingById = async (req, res) => {
    try {
        const booking = await bookingManager.getBookingById(req.params.bid);

        if (!booking) {
            return res
                .status(404)
                .json({ status: 'error', message: 'Booking not found' });
        }
        res.status(200).json({ status: 'success', payload: booking });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error fetching booking',
        });
    }
};

export const addServiceToBooking = async (req, res) => {
    const { bid, sid } = req.params;

    try {
        const booking = await bookingManager.getBookingById(bid);
        if (!booking) {
            return res.status(404).json({
                payload: null,
                status: 'error',
                message: 'Booking not found',
            });
        }

        const service = await serviceManager.getServiceById(sid);
        if (!service) {
            return res.status(404).json({
                payload: null,
                status: 'error',
                message: 'Service not found',
            });
        }

        const result = await bookingManager.addServiceToBooking(bid, sid);
        if (result.status === 'error') {
            return res.status(404).json(result);
        }
        res.status(200).json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error adding service to booking',
        });
    }
};
