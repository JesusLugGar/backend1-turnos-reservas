import { Router } from 'express';
import path from 'path';
import BookingManager from '../managers/BookingManager.js';
import { validateBooking } from '../middlewares/validateBooking.middleware.js';

const router = Router();
const databasePath = path.join(import.meta.dirname, '..', 'data', 'bookings.json');
const serviceDatabasePath = path.join(import.meta.dirname, '..', 'data', 'services.json');

const bookingManager = new BookingManager(databasePath, serviceDatabasePath);

router.get('/', async (req, res) => {
    try {
        const bookings = await bookingManager.getAllBookings();
        res.status(200).json({ status: "success", payload: bookings });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: "error", message: "Error fetching bookings" });
    }
});

router.post('/', validateBooking, async (req, res) => {
  try {
    const result = await bookingManager.createBooking(req.body);
    res.status(201).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Error creating booking" });
  }
});

router.get('/:bid', async (req, res) => {
    try {
        const booking = await bookingManager.getBookingById(req.params.bid);

        if (!booking) {
            return res.status(404).json({ status: "error", message: "Booking not found" });
        }
        res.status(200).json({ status: "success", payload: booking });

    } catch (error) {
        console.error(error);
        res.status(500).json({ status: "error", message: "Error fetching booking" });
    }
});

router.post('/:bid/services/:sid', async (req, res) => {
    const { bid, sid } = req.params;

    try {
        const result = await bookingManager.addServiceToBooking(bid, sid);
        if (result.status === "error") {
            return res.status(404).json(result);
        }
        res.status(200).json({ status: "success", payload: result });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: "error", message: "Error adding service to booking" });
    }
});

export default router;