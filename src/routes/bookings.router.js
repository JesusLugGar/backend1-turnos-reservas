import { Router } from 'express';
import { validateBooking } from '../middlewares/validateBooking.middleware.js';
import { validateObjectId } from '../middlewares/validateService.middleware.js';
import {
    getAllBookings,
    createBooking,
    getBookingById,
    addServiceToBooking,
} from '../controllers/bookings.controller.js';

const router = Router();

router.param('bid', validateObjectId);
router.param('sid', validateObjectId);

router.get('/', getAllBookings);

router.post('/', validateBooking, createBooking);

router.get('/:bid', getBookingById);

router.post('/:bid/services/:sid', addServiceToBooking);

export default router;
