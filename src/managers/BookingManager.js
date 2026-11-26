import { readFile, writeFile } from 'node:fs/promises';
import ServiceManager from './ServiceManager.js';

export default class BookingManager {
    constructor(databasePath, serviceDatabasePath) {
        this.databasePath = databasePath;
        this.serviceManager = new ServiceManager(serviceDatabasePath);
    }

    async #save(bookingData) {
        await writeFile(
            this.databasePath,
            JSON.stringify(bookingData, null, 2),
        );
    }

    async getAllBookings() {
        const data = await readFile(this.databasePath, 'utf-8');

        return JSON.parse(data);
    }

    async createBooking(bookingData) {
        const bookings = await this.getAllBookings();

        const id =
            bookings.length > 0
                ? Math.max(...bookings.map((booking) => booking.id)) + 1
                : 1;

        const newBooking = {
            id,
            clientName: bookingData.clientName.trim(),
            clientEmail: bookingData.clientEmail.trim(),
            date: bookingData.date.trim(),
            time: bookingData.time.trim(),
            status: 'pending',
            services: [],
        };

        bookings.push(newBooking);
        await this.#save(bookings);
        return {
            payload: newBooking,
            status: 'success',
        };
    }

    async getBookingById(idByBooking) {
        const bookings = await this.getAllBookings();

        return bookings.find((booking) => booking.id === Number(idByBooking));
    }

    async addServiceToBooking(idByBooking, idService) {
        const bookings = await this.getAllBookings();

        const findBooking = bookings.find(
            (booking) => booking.id === Number(idByBooking),
        );

        if (!findBooking) {
            return {
                payload: null,
                status: 'error',
                message: 'Booking not found',
            };
        }

        const service = await this.serviceManager.getServiceById(idService);
        if (!service) {
            return {
                payload: null,
                status: 'error',
                message: 'Service not found',
            };
        }

        const serviceExists = findBooking.services.find(
            (item) => item.service === Number(idService),
        );
        if (serviceExists) {
            serviceExists.quantity += 1;
        } else {
            findBooking.services.push({
                service: Number(idService),
                quantity: 1,
            });
        }
        await this.#save(bookings);
        return {
            payload: findBooking,
            status: 'success',
        };
    }
}
