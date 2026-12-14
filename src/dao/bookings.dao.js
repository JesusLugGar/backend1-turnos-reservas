import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DEFAULT_PATH = path.join(
    import.meta.dirname,
    '..',
    'data',
    'bookings.json',
);

export default class BookingsDAO {
    constructor(databasePath = DEFAULT_PATH) {
        this.databasePath = databasePath;
    }

    async #save(bookingData) {
        await writeFile(
            this.databasePath,
            JSON.stringify(bookingData, null, 2),
        );
    }

    async getAll() {
        try {
            const data = await readFile(this.databasePath, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            if (error.code === 'ENOENT') return [];
            throw new Error(`Error al leer reservas: ${error.message}`, {
                cause: error,
            });
        }
    }

    async getById(idBooking) {
        const bookings = await this.getAll();

        const booking = bookings.find(
            (booking) => booking.id === Number(idBooking),
        );
        return booking ?? null;
    }

    async create(bookingData) {
        const bookings = await this.getAll();

        const id =
            bookings.length > 0
                ? Math.max(...bookings.map((booking) => booking.id)) + 1
                : 1;

        const newBooking = { id, ...bookingData };

        bookings.push(newBooking);
        await this.#save(bookings);

        return newBooking;
    }

    async update(idBooking, bookingData) {
        const bookings = await this.getAll();

        const position = bookings.findIndex(
            (booking) => booking.id === Number(idBooking),
        );

        if (position === -1) return null;

        bookings[position] = {
            ...bookings[position],
            ...bookingData,
            id: bookings[position].id,
        };

        await this.#save(bookings);

        return bookings[position];
    }
}
