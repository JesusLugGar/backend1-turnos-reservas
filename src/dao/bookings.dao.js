import { BookingModel } from './models/booking.model.js';

export default class BookingsDAO {
    async getAll() {
        return await BookingModel.find().lean();
    }

    async getById(idBooking) {
        const booking = await BookingModel.findById(idBooking).lean();
        return booking ?? null;
    }

    async create(bookingData) {
        const newBooking = await BookingModel.create(bookingData);
        return newBooking.toObject();
    }

    async update(idBooking, bookingData) {
        const updatedBooking = await BookingModel.findByIdAndUpdate(
            idBooking,
            bookingData,
            { new: true, runValidators: true },
        ).lean();

        return updatedBooking ?? null;
    }
}
