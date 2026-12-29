import BookingsRepository from '../repositories/bookings.repository.js';
import ServicesRepository from '../repositories/services.repository.js';

const NOT_FOUND_MESSAGE = 'Reserva no encontrada';

const error = (type, message) => ({ status: 'error', type, message });

export default class BookingsService {
    constructor(
        bookingsRepository = new BookingsRepository(),
        servicesRepository = new ServicesRepository(),
    ) {
        this.bookingsRepository = bookingsRepository;
        this.servicesRepository = servicesRepository;
    }

    async getAllBookings() {
        const bookings = await this.bookingsRepository.getAll();

        return { status: 'success', payload: bookings };
    }

    async getBookingById(idBooking) {
        const booking = await this.bookingsRepository.getById(idBooking);

        if (!booking) return error('NOT_FOUND', NOT_FOUND_MESSAGE);

        return { status: 'success', payload: booking };
    }

    async createBooking(bookingData) {
        const newBooking = await this.bookingsRepository.create({
            clientName: bookingData.clientName.trim(),
            clientEmail: bookingData.clientEmail.trim(),
            date: bookingData.date.trim(),
            time: bookingData.time.trim(),
            status: 'pending',
            services: [],
        });

        return { status: 'success', payload: newBooking };
    }

    async addServiceToBooking(idBooking, idService) {
        const booking = await this.bookingsRepository.getById(idBooking);
        if (!booking) return error('NOT_FOUND', NOT_FOUND_MESSAGE);

        const service = await this.servicesRepository.getById(idService);
        if (!service) return error('NOT_FOUND', 'Servicio no encontrado');

        if (!service.available) {
            return error('CONFLICT', 'El servicio no está disponible');
        }

        // Regla de negocio: si el servicio ya está en la reserva, se suma quantity
        const services = this.#addServiceItem(
            booking.services ?? [],
            service._id,
        );

        const updatedBooking = await this.bookingsRepository.update(idBooking, {
            services,
        });

        return { status: 'success', payload: updatedBooking };
    }

    #addServiceItem(services, idService) {
        // Los ObjectId son objetos: se comparan como texto
        const isSameService = (item) =>
            String(item.service) === String(idService);

        const exists = services.some(isSameService);

        if (!exists) {
            return [...services, { service: idService, quantity: 1 }];
        }

        return services.map((item) =>
            isSameService(item)
                ? { ...item, quantity: item.quantity + 1 }
                : item,
        );
    }
}
