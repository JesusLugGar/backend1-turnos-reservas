import BookingsDAO from '../dao/bookings.dao.js';

export default class BookingsRepository {
    constructor(dao = new BookingsDAO()) {
        this.dao = dao;
    }

    async getAll() {
        return this.dao.getAll();
    }

    async getById(idBooking) {
        return this.dao.getById(idBooking);
    }

    async create(bookingData) {
        return this.dao.create(bookingData);
    }

    async update(idBooking, bookingData) {
        return this.dao.update(idBooking, bookingData);
    }
}
